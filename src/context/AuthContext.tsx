import React, { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import auth0Client from '../auth/auth0Config';
import type { User } from '@/types';

interface AuthContextType {
  authMode: 'guest' | 'authenticated';
  user: User | null;
  isLoading: boolean;
  login: () => Promise<void>;
  logout: () => Promise<void>;
  switchToGuest: () => void;
  getAccessToken: () => Promise<string | undefined>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [authMode, setAuthMode] = useState<'guest' | 'authenticated'>('guest');
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      try {
        // Check if user is authenticated
        const isAuthenticated = await auth0Client.isAuthenticated();
        
        if (isAuthenticated) {
          const userInfo = await auth0Client.getUser();
          if (userInfo) {
            setUser({
              id: userInfo.sub!,
              oktaId: userInfo.sub!,
              email: userInfo.email!,
              name: userInfo.name!,
              picture: userInfo.picture,
              authProvider: 'okta',
            });
            setAuthMode('authenticated');
          }
        } else {
          // Check if user explicitly chose guest mode
          const guestModePreference = localStorage.getItem('oni-guest-mode-preference');
          if (guestModePreference === 'true') {
            setAuthMode('guest');
          }
        }
      } catch (error) {
        console.error('Auth initialization error:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();
  }, []);

  const login = async () => {
    try {
      await auth0Client.loginWithRedirect({
        authorizationParams: {
          redirect_uri: import.meta.env.VITE_AUTH0_REDIRECT_URI || window.location.origin + '/callback',
        },
      });
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await auth0Client.logout({
        logoutParams: {
          returnTo: window.location.origin,
        },
      });
      setUser(null);
      setAuthMode('guest');
      localStorage.setItem('oni-guest-mode-preference', 'true');
    } catch (error) {
      console.error('Logout error:', error);
      throw error;
    }
  };

  const switchToGuest = () => {
    setAuthMode('guest');
    localStorage.setItem('oni-guest-mode-preference', 'true');
  };

  const getAccessToken = async () => {
    try {
      const token = await auth0Client.getTokenSilently();
      return token;
    } catch (error) {
      console.error('Error getting access token:', error);
      return undefined;
    }
  };

  const value: AuthContextType = {
    authMode,
    user,
    isLoading,
    login,
    logout,
    switchToGuest,
    getAccessToken,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

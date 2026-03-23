import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import auth0Client from '../auth/auth0Config';

export default function Callback() {
  const navigate = useNavigate();

  useEffect(() => {
    const handleCallback = async () => {
      try {
        await auth0Client.handleRedirectCallback();
        navigate('/');
      } catch (error) {
        console.error('Error handling login redirect:', error);
        navigate('/');
      }
    };

    handleCallback();
  }, [navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
      <div className="text-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mb-4"></div>
        <p className="text-gray-600 dark:text-gray-400">Completing login...</p>
      </div>
    </div>
  );
}

import { Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

export default function Home() {
  const { authMode, user } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-6xl font-bold text-gray-900 dark:text-white mb-6">
            Welcome to Oni
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-12">
            A modern web application with authentication and cloud sync
          </p>

          {authMode === 'guest' ? (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 mb-12">
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
                You're in Guest Mode
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Click the "Login" button in the navbar to sign in and sync your data across devices.
              </p>
            </div>
          ) : (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 mb-12">
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
                Welcome back, {user?.name}!
              </h2>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Your data is synced across all your devices.
              </p>
            </div>
          )}
          
          <div className="grid md:grid-cols-1 gap-6 mt-12 max-w-md mx-auto">
            <Link
              to="/settings"
              className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg hover:shadow-xl transition-shadow"
            >
              <div className="text-4xl mb-4">⚙️</div>
              <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">
                Settings
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                Manage your preferences and account
              </p>
            </Link>
          </div>

          <div className="mt-16 p-6 bg-blue-50 dark:bg-gray-800 rounded-lg">
            <h3 className="text-2xl font-semibold text-gray-900 dark:text-white mb-4">
              Tech Stack
            </h3>
            <div className="flex flex-wrap justify-center gap-3">
              <span className="px-4 py-2 bg-white dark:bg-gray-700 rounded-full text-sm font-medium text-gray-700 dark:text-gray-300">
                React 19
              </span>
              <span className="px-4 py-2 bg-white dark:bg-gray-700 rounded-full text-sm font-medium text-gray-700 dark:text-gray-300">
                TypeScript
              </span>
              <span className="px-4 py-2 bg-white dark:bg-gray-700 rounded-full text-sm font-medium text-gray-700 dark:text-gray-300">
                Vite
              </span>
              <span className="px-4 py-2 bg-white dark:bg-gray-700 rounded-full text-sm font-medium text-gray-700 dark:text-gray-300">
                Tailwind CSS
              </span>
              <span className="px-4 py-2 bg-white dark:bg-gray-700 rounded-full text-sm font-medium text-gray-700 dark:text-gray-300">
                Auth0
              </span>
              <span className="px-4 py-2 bg-white dark:bg-gray-700 rounded-full text-sm font-medium text-gray-700 dark:text-gray-300">
                Vercel
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import UserMenu from './components/UserMenu';
import Home from './pages/Home';
import Settings from './pages/Settings';
import Food from './pages/Food';
import Callback from './pages/Callback';

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-white dark:bg-gray-900">
          <nav className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
            <div className="container mx-auto px-4">
              <div className="flex items-center justify-between h-16">
                <Link to="/" className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                  Oni
                </Link>
                <div className="flex items-center space-x-6">
                  <Link
                    to="/"
                    className="text-gray-700 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 transition-colors"
                  >
                    Home
                  </Link>
                  <Link
                    to="/food"
                    className="text-gray-700 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 transition-colors"
                  >
                    Food
                  </Link>
                  <Link
                    to="/settings"
                    className="text-gray-700 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 transition-colors"
                  >
                    Settings
                  </Link>
                  <UserMenu />
                </div>
              </div>
            </div>
          </nav>

          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/food" element={<Food />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/callback" element={<Callback />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;

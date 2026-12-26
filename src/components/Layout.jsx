import { Link, useLocation } from 'react-router-dom';

export default function Layout({ children }) {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100">
      <header className="border-b border-gray-200 dark:border-gray-800 bg-white/80 dark:bg-gray-950/80 backdrop-blur sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link to="/" className="font-bold text-lg">
            ISSB Mock
          </Link>
          <nav className="flex items-center gap-4 text-sm">
            <Link
              to="/settings"
              className={
                location.pathname === '/settings'
                  ? 'text-blue-600 dark:text-blue-400 font-medium'
                  : 'hover:text-blue-600 dark:hover:text-blue-400'
              }
            >
              Settings
            </Link>
            <Link
              to="/profile"
              className="px-3 py-1 rounded-full bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700"
            >
              👤 Profile
            </Link>
          </nav>
        </div>
      </header>
      <main>{children}</main>
    </div>
  );
}

import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { signOut } from 'firebase/auth';
import { auth } from '../../services/firebaseConfig';
import { ICONS } from '../../constants';
import { useToast } from '../../hooks/useToast';
import { useTheme } from '../../hooks/useTheme';

const Header: React.FC = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const { theme, toggleTheme } = useTheme();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/');
    } catch (error) {
      console.error("Error signing out: ", error);
      addToast("Failed to log out.", "error");
    }
  };

  const buttonClasses = "px-4 py-2 text-sm font-medium border border-slate-300 dark:border-slate-700 rounded-md text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 hover:border-slate-400 dark:hover:border-slate-600 hover:text-slate-900 dark:hover:text-white transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 focus:ring-offset-slate-100 dark:focus:ring-offset-slate-900";
  const iconButtonClasses = "p-2 rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200 transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 focus:ring-offset-slate-100 dark:focus:ring-offset-slate-900";

  return (
    <header className="bg-white/80 dark:bg-slate-950/60 backdrop-blur-xl sticky top-0 z-50 border-b border-slate-200 dark:border-slate-800/50">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center py-4">
          <Link to="/" className="flex items-center gap-2 text-xl font-bold text-slate-800 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-white transition-colors">
            {ICONS.LOGO}
            <span>Starter App</span>
          </Link>
          <nav className="flex items-center gap-2">
             <button onClick={toggleTheme} className={iconButtonClasses} aria-label="Toggle theme">
                {theme === 'light' ? ICONS.MOON : ICONS.SUN}
            </button>
            {currentUser ? (
              <>
                <Link to="/dashboard" className="px-3 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                  Dashboard
                </Link>
                <button
                  onClick={handleLogout}
                  className={buttonClasses}
                >
                  Logout
                </button>
              </>
            ) : (
              <Link
                to="/auth"
                className={buttonClasses}
              >
                Login / Sign Up
              </Link>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
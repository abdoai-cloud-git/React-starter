import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const HomePage: React.FC = () => {
  const { currentUser } = useAuth();
  
  const buttonClasses = "px-8 py-3 text-sm font-bold text-white bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg shadow-lg hover:shadow-xl hover:scale-[1.02] transform transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-cyan-500 focus:ring-offset-slate-100 dark:focus:ring-offset-slate-900";

  return (
    <div className="text-center py-16">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-5xl font-black tracking-tight text-slate-800 dark:text-slate-100 sm:text-7xl">
          Welcome to the 
          <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-cyan-400 text-transparent bg-clip-text bg-[length:200%_auto] animate-background-pan"> Future</span>
        </h1>
        <p className="mt-6 text-lg leading-8 text-slate-600 dark:text-slate-400">
          This is a feature-rich starter template built with React, TypeScript, and Tailwind CSS, integrated with Firebase for authentication and database services.
        </p>
        <div className="mt-12 flex items-center justify-center gap-x-6">
          {currentUser ? (
            <Link
              to="/dashboard"
              className={buttonClasses}
            >
              Go to Dashboard
            </Link>
          ) : (
            <Link
              to="/auth"
              className={buttonClasses}
            >
               Get started
            </Link>
          )}
          <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="text-sm font-semibold leading-6 text-slate-700 dark:text-slate-300 hover:text-cyan-500 dark:hover:text-cyan-400 transition-colors">
            Learn more <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    </div>
  );
};

export default HomePage;

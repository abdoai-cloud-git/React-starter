import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  sendPasswordResetEmail,
  sendEmailVerification,
  AuthError 
} from 'firebase/auth';
import { auth } from '../services/firebaseConfig';
import { ICONS } from '../constants';
import { useToast } from '../hooks/useToast';

type AuthMode = 'login' | 'signup' | 'reset';

const AuthPage: React.FC = () => {
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [resetEmailSent, setResetEmailSent] = useState(false);
  const navigate = useNavigate();
  const { addToast } = useToast();

  const buttonClasses = "flex w-full justify-center rounded-md border border-transparent bg-gradient-to-r from-indigo-600 to-purple-600 py-2 px-4 text-sm font-medium text-white shadow-sm hover:brightness-110 transition-transform transform hover:scale-[1.01] duration-300 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 focus:ring-offset-slate-100 dark:focus:ring-offset-slate-900 disabled:opacity-50 disabled:cursor-not-allowed";
  const inputClasses = "block w-full appearance-none rounded-none border-b-2 border-slate-300 dark:border-slate-700 bg-transparent px-1 py-2 placeholder-slate-500 focus:border-cyan-400 focus:outline-none sm:text-sm text-slate-800 dark:text-slate-100 transition duration-300";

  const handleAuthAction = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (authMode === 'login') {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await sendEmailVerification(userCredential.user);
        addToast('A verification email has been sent. Please check your inbox.', 'success');
      }
      navigate('/dashboard');
    } catch (err) {
      const authError = err as AuthError;
      addToast(authError.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
        await sendPasswordResetEmail(auth, email);
        setResetEmailSent(true);
    } catch (err) {
        const authError = err as AuthError;
        addToast(authError.message, 'error');
    } finally {
        setLoading(false);
    }
  };

  const renderContent = () => {
    if (resetEmailSent) {
      return (
        <div className="text-center">
            <h2 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-slate-100">Check your email</h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                We’ve sent a password reset link to <span className="text-cyan-500 dark:text-cyan-400">{email}</span>.
            </p>
            <button 
                onClick={() => {
                    setResetEmailSent(false);
                    setAuthMode('login');
                    setEmail('');
                }} 
                className="mt-6 font-medium text-indigo-600 dark:text-indigo-400 hover:text-cyan-500 dark:hover:text-cyan-300 transition-colors"
            >
                Back to Login
            </button>
        </div>
      );
    }

    if (authMode === 'reset') {
      return (
        <div>
          <h2 className="text-center text-3xl font-bold tracking-tight text-slate-800 dark:text-slate-100">
            Reset password
          </h2>
          <p className="mt-2 text-center text-sm text-slate-600 dark:text-slate-400">
            Enter your email to get a reset link.
          </p>
          <form className="mt-8 space-y-6" onSubmit={handlePasswordReset}>
            <div>
              <label htmlFor="email" className="sr-only">
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClasses}
              />
            </div>
            <div>
              <button type="submit" disabled={loading} className={buttonClasses}>
                {loading ? ICONS.SPINNER : 'Send Reset Link'}
              </button>
            </div>
             <p className="mt-4 text-center text-sm text-slate-600 dark:text-slate-400">
                Remembered it?{' '}
                <button type="button" onClick={() => setAuthMode('login')} className="font-medium text-indigo-600 dark:text-indigo-400 hover:text-cyan-500 dark:hover:text-cyan-300 transition-colors">
                    Sign in
                </button>
            </p>
          </form>
        </div>
      );
    }

    return (
      <div>
        <h2 className="text-center text-3xl font-bold tracking-tight text-slate-800 dark:text-slate-100">
          {authMode === 'login' ? 'Sign in to your account' : 'Create a new account'}
        </h2>
        <p className="mt-2 text-center text-sm text-slate-600 dark:text-slate-400">
          Or{' '}
          <button onClick={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')} className="font-medium text-indigo-600 dark:text-indigo-400 hover:text-cyan-500 dark:hover:text-cyan-300 transition-colors">
            {authMode === 'login' ? 'create an account' : 'sign in instead'}
          </button>
        </p>
        <form className="mt-8 space-y-6" onSubmit={handleAuthAction}>
            <div>
              <label htmlFor="email" className="sr-only">
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={inputClasses}
              />
            </div>

            <div>
              <label htmlFor="password" className="sr-only">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={inputClasses}
              />
            </div>

            {authMode === 'login' && (
                <div className="flex items-center justify-end">
                    <div className="text-sm">
                        <button type="button" onClick={() => setAuthMode('reset')} className="font-medium text-indigo-600 dark:text-indigo-400 hover:text-cyan-500 dark:hover:text-cyan-300 transition-colors">
                            Forgot your password?
                        </button>
                    </div>
                </div>
            )}

            <div>
              <button type="submit" disabled={loading} className={buttonClasses}>
                {loading ? ICONS.SPINNER : (authMode === 'login' ? 'Sign in' : 'Sign up')}
              </button>
            </div>
          </form>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center py-12">
      <div className="mx-auto w-full max-w-md">
        <div className="bg-white/60 dark:bg-slate-800/60 backdrop-blur-xl py-10 px-4 shadow-2xl shadow-indigo-500/10 sm:rounded-xl sm:px-10 border border-slate-200 dark:border-slate-700/50">
          {renderContent()}
        </div>
      </div>
    </div>
  );
};

export default AuthPage;

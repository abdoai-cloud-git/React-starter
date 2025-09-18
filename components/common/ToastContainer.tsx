import React, { useState, useEffect } from 'react';
import { useToast } from '../../hooks/useToast';
import { ICONS } from '../../constants';
import type { ToastMessage } from '../../types';

const toastConfig = {
    success: { icon: ICONS.SUCCESS, barClass: 'bg-green-500' },
    error: { icon: ICONS.ERROR, barClass: 'bg-red-500' },
    info: { icon: ICONS.INFO, barClass: 'bg-cyan-500' },
};

const Toast: React.FC<{ toast: ToastMessage; onDismiss: (id: string) => void }> = ({ toast, onDismiss }) => {
    const { icon, barClass } = toastConfig[toast.type];
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        // Animate in
        setIsVisible(true);
        // Animate out before removing from DOM
        const timer = setTimeout(() => {
            setIsVisible(false);
        }, 4500); // Start fade out before auto-dismiss
        
        return () => clearTimeout(timer);
    }, []);

    const handleDismiss = () => {
        setIsVisible(false);
        // Allow time for fade-out animation before removing from state
        setTimeout(() => onDismiss(toast.id), 500);
    };

    return (
        <div
            role="alert"
            className={`
                flex w-full max-w-sm overflow-hidden rounded-lg shadow-lg bg-white dark:bg-slate-800 ring-1 ring-black/5
                transition-all duration-500 ease-in-out
                ${isVisible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'}
            `}
        >
            <div className={`w-2 ${barClass}`}></div>
            <div className="flex items-center px-4 py-2 flex-grow">
                <span className="text-2xl">{icon}</span>
                <p className="mx-3 text-sm font-medium text-slate-800 dark:text-slate-100">{toast.message}</p>
            </div>
             <button
                onClick={handleDismiss}
                aria-label="Dismiss"
                className="p-2 text-slate-500 dark:text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700/50 transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-500"
            >
                {ICONS.CLOSE}
            </button>
        </div>
    );
}

const ToastContainer: React.FC = () => {
    const { toasts, removeToast } = useToast();
    
    if (!toasts.length) return null;
    
    return (
        <div aria-live="assertive" className="fixed inset-0 flex items-end px-4 py-6 pointer-events-none sm:items-start sm:p-6 z-[100]">
            <div className="flex w-full flex-col items-center space-y-4 sm:items-end">
                {toasts.map((toast) => (
                    <Toast key={toast.id} toast={toast} onDismiss={removeToast} />
                ))}
            </div>
        </div>
    );
};

export default ToastContainer;

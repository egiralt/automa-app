import React, { useEffect } from 'react';

export interface ToastProps {
  id: string;
  message: string;
  onDismiss: (id: string) => void;
  duration?: number;
}

const Toast: React.FC<ToastProps> = ({ id, message, onDismiss, duration = 10000 }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss(id);
    }, duration);

    return () => {
      clearTimeout(timer);
    };
  }, [id, duration, onDismiss]);

  return (
    <div className="bg-slate-800 text-white p-2.5 rounded-lg shadow-lg flex items-start space-x-1.5 border border-slate-700 animate-fade-in-up" role="alert" aria-live="assertive">
      <div className="flex-shrink-0 pt-0.5">
        <svg className="h-5 w-5 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </div>
      <div className="flex-1">
        <p className="text-sm font-medium">Nueva Notificación</p>
        <p className="mt-1 text-sm text-slate-300">{message}</p>
      </div>
      <div className="flex-shrink-0">
        <button onClick={() => onDismiss(id)} className="p-1 rounded-full hover:bg-slate-700" aria-label="Cerrar">
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default Toast;
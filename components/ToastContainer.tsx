import React from 'react';
import Toast from './Toast';

interface ToastData {
  id: string;
  message: string;
}

interface ToastContainerProps {
  toasts: ToastData[];
  onDismiss: (id: string) => void;
}

const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onDismiss }) => {
  return (
    <div className="fixed top-20 right-4 z-[100] w-full max-w-sm space-y-1">
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          id={toast.id}
          message={toast.message}
          onDismiss={onDismiss}
        />
      ))}
    </div>
  );
};

export default ToastContainer;
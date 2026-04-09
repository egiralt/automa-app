
import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import LandingPage from './components/LandingPage';
import LoginPage from './components/LoginPage';
import { authService } from './services/authService';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

type ViewState = 'LANDING' | 'LOGIN' | 'APP';

const MainRouter: React.FC = () => {
  const [view, setView] = useState<ViewState>('LANDING');
  
  // Check Auth on Mount
  useEffect(() => {
    if (authService.isAuthenticated()) {
      setView('APP');
    }
  }, []);

  const handleLoginSuccess = () => {
    setView('APP');
  };

  const handleLogout = () => {
    authService.logout();
    setView('LANDING');
  };

  const renderView = () => {
    switch(view) {
      case 'APP':
        return <App onLogout={handleLogout} />;
      case 'LOGIN':
        return <LoginPage onLoginSuccess={handleLoginSuccess} onCancel={() => setView('LANDING')} />;
      case 'LANDING':
      default:
        return <LandingPage onLoginClick={() => setView('LOGIN')} />;
    }
  };

  return (
    <>
      {renderView()}
    </>
  );
};

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <MainRouter />
  </React.StrictMode>
);

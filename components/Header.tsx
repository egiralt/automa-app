
import React, { useState, useEffect, useRef } from 'react';
import { User, Notification } from '../types';
import Notifications from './Notifications';
import CompanySwitcher from './CompanySwitcher';
import { useTheme } from '../context/ThemeContext';
import { Sun, Moon } from 'lucide-react';

interface HeaderProps {
  user: User | null;
  onLoginClick: () => void;
  onLogoutClick: () => void;
  onLogoClick: () => void;
  onServicesClick: () => void;
  onNavClick: (sectionId: string) => void;
  onNavigateToMyProfile: () => void;
  onNavigateToRequestService: () => void;
  notifications: Notification[];
  unreadCount: number;
  hasMoreNotifications: boolean;
  onLoadMoreNotifications: () => void;
  onMarkAsRead: (notificationDocumentId: string) => void;
  onArchiveNotification: (notificationDocumentId: string) => void;
  onMarkAllNewAsRead: () => void;
  onArchiveAllRead: () => void;
  onSwitchCompany: (companyDocumentId: string) => void;
  onCreateCompany: () => void;
}

const TokenDisplay: React.FC<{ balance: number }> = ({ balance }) => (
  <div className="flex items-center space-x-2 mr-4 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-3 py-1.5 rounded-lg shadow-sm transition-colors">
    <svg className="h-4 w-4 text-emerald-600 dark:text-emerald-400" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
      <path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.5 2.5 0 00-1.162-.218c.155.196.223.42.223.654 0 .18-.028.357-.084.514A2.5 2.5 0 0010 11.25c1.138 0 2.095-.78 2.428-1.819.056-.157.084-.334.084-.514 0-.234.068-.458.223-.654a2.5 2.5 0 00-1.162.218V7.15c.22.07.412.164.567.267C13.253 8.083 14 9.43 14 11.25a4 4 0 11-8 0c0-1.82.747-3.167 1.567-3.832z"></path>
      <path d="M10 2a8 8 0 100 16 8 8 0 000-16zM4 10a6 6 0 1112 0 6 6 0 01-12 0z"></path>
    </svg>
    <span className="font-bold text-slate-800 dark:text-emerald-400 font-mono text-sm">{balance}</span>
    <span className="text-[9px] text-slate-500 uppercase tracking-wider font-bold">Tokens</span>
  </div>
);

const UserMenu: React.FC<{ user: User; onLogout: () => void; onProfile: () => void }> = ({ user, onLogout, onProfile }) => {
    const [isOpen, setIsOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleProfileClick = () => {
        onProfile();
        setIsOpen(false);
    }

    const handleLogoutClick = () => {
        onLogout();
        setIsOpen(false);
    }

    return (
        <div className="relative" ref={menuRef}>
            <button onClick={() => setIsOpen(!isOpen)} className="flex items-center justify-center h-9 w-9 rounded-full bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:border-emerald-500 text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-white transition-colors focus:outline-none shadow-sm">
                <span className="text-sm font-bold font-mono">{user.name.charAt(0).toUpperCase()}</span>
            </button>
            {isOpen && (
                <div className="origin-top-right absolute right-0 mt-2 w-48 rounded-lg shadow-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 focus:outline-none z-50">
                    <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800">
                        <p className="text-sm text-slate-800 dark:text-white font-mono truncate" role="none">
                            {user.name}
                        </p>
                        <p className="text-[10px] text-slate-500 truncate font-mono" role="none">
                            {user.email}
                        </p>
                    </div>
                    <button onClick={handleProfileClick} className="w-full text-left block px-4 py-2 text-xs font-mono uppercase text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors">Mi Perfil</button>
                    <button onClick={handleLogoutClick} className="w-full text-left block px-4 py-2 text-xs font-mono uppercase text-slate-600 dark:text-slate-300 hover:bg-red-50 dark:hover:bg-red-900/10 hover:text-red-500 dark:hover:text-red-400 transition-colors">Cerrar Sesión</button>
                </div>
            )}
        </div>
    );
};


const Header: React.FC<HeaderProps> = ({ 
    user, 
    onLoginClick, 
    onLogoutClick, 
    onLogoClick, 
    onServicesClick, 
    onNavClick, 
    onNavigateToMyProfile,
    onNavigateToRequestService,
    notifications,
    unreadCount,
    hasMoreNotifications,
    onLoadMoreNotifications,
    onMarkAsRead,
    onArchiveNotification,
    onMarkAllNewAsRead,
    onArchiveAllRead,
    onSwitchCompany,
    onCreateCompany
}) => {
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const notificationsRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<number | null>(null);
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
        if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
            setIsNotificationsOpen(false);
        }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
  
  useEffect(() => {
    if (isNotificationsOpen && unreadCount > 0) {
      const timerId = window.setTimeout(() => {
        onMarkAllNewAsRead();
      }, 3000);

      timeoutRef.current = timerId;

      return () => {
        clearTimeout(timerId);
        timeoutRef.current = null;
      };
    }
  }, [isNotificationsOpen, unreadCount, onMarkAllNewAsRead]);

  return (
    <header className="sticky top-0 z-50 w-full bg-white/80 dark:bg-slate-950/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 transition-colors duration-300">
      <div className="w-full px-6">
        <div className="grid grid-cols-3 items-center h-16">
          <div className="flex items-center justify-start">
            <button onClick={onLogoClick} className="flex items-center transition-opacity hover:opacity-80 group">
              <img 
                src="https://res.cloudinary.com/dwku96esr/image/upload/v1764718788/Automa_logo_-_x512_wzdhq5.png" 
                alt="Automa" 
                className="h-10 w-auto object-contain drop-shadow-md dark:drop-shadow-[0_0_8px_rgba(16,185,129,0.3)]" 
              />
            </button>
          </div>
          
          <div className="flex items-center justify-center">
            {user?.isLoggedIn ? (
                <div className="w-72">
                    <CompanySwitcher
                        companies={user.companies}
                        activeCompanyDocumentId={user.activeCompanyDocumentId}
                        onSwitchCompany={onSwitchCompany}
                        onCreateCompany={onCreateCompany}
                    />
                </div>
            ) : (
                 <div className="hidden md:flex md:space-x-8">
                    <button onClick={onServicesClick} className="text-xs font-mono uppercase tracking-widest text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors duration-200">Servicios</button>
                    <button onClick={() => onNavClick('pricing')} className="text-xs font-mono uppercase tracking-widest text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors duration-200">Precios</button>
                    <button onClick={() => onNavClick('contact')} className="text-xs font-mono uppercase tracking-widest text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors duration-200">Contacto</button>
                </div>
            )}
          </div>
          
          <div className="flex items-center justify-end">
            {/* Theme Toggle */}
            <button 
                onClick={toggleTheme}
                className="p-2 mr-4 rounded-full text-slate-500 hover:text-emerald-600 dark:text-slate-400 dark:hover:text-emerald-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
                title={theme === 'dark' ? "Modo Claro" : "Modo Oscuro"}
            >
                {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            {user?.isLoggedIn ? (
              <>
                <button
                  onClick={onNavigateToRequestService}
                  className="hidden md:flex items-center space-x-2 group relative px-5 py-2 bg-emerald-600 text-white font-display font-bold text-[10px] uppercase tracking-widest rounded-lg shadow-md hover:bg-emerald-500 transition-all duration-200 mr-6"
                >
                    <svg className="h-3 w-3 relative z-10" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
                    <span className="relative z-10">Solicitar</span>
                </button>
                <TokenDisplay balance={user.tokenBalance} />
                <div className="relative" ref={notificationsRef}>
                   <button onClick={() => setIsNotificationsOpen(prev => !prev)} className="relative mr-4 p-2 rounded-full text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800">
                       <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
                        {unreadCount > 0 && (
                            <span className="absolute top-1 right-1 flex h-2.5 w-2.5">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500 border border-white dark:border-slate-900"></span>
                            </span>
                        )}
                   </button>
                    {isNotificationsOpen && (
                        <Notifications 
                            notifications={notifications}
                            onClose={() => setIsNotificationsOpen(false)}
                            onLoadMore={onLoadMoreNotifications}
                            onMarkAsRead={onMarkAsRead}
                            onArchive={onArchiveNotification}
                            hasMore={hasMoreNotifications}
                            onArchiveAllRead={onArchiveAllRead}
                        />
                    )}
                </div>
                <UserMenu user={user} onLogout={onLogoutClick} onProfile={onNavigateToMyProfile} />
              </>
            ) : (
              <button
                onClick={onLoginClick}
                className="bg-transparent border border-emerald-500 text-emerald-600 dark:text-emerald-500 hover:bg-emerald-500 hover:text-white font-mono font-bold py-2 px-6 rounded-lg transition-all duration-300 shadow-sm text-xs uppercase tracking-widest"
              >
                Login
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;

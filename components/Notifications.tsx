
import React from 'react';
import { Notification, NotificationStatus } from '../types';

interface NotificationsProps {
    notifications: Notification[];
    onClose: () => void;
    onLoadMore: () => void;
    onMarkAsRead: (notificationDocumentId: string) => void;
    onArchive: (notificationDocumentId: string) => void;
    hasMore: boolean;
    onArchiveAllRead: () => void;
}

const NotificationItem: React.FC<{
    notification: Notification;
    onMarkAsRead: (notificationDocumentId: string) => void;
    onArchive: (notificationDocumentId: string) => void;
}> = ({ notification, onMarkAsRead, onArchive }) => {
    
    const timeAgo = (dateString: string) => {
        const date = new Date(dateString);
        const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
        let interval = seconds / 31536000;
        if (interval > 1) return Math.floor(interval) + "a";
        interval = seconds / 2592000;
        if (interval > 1) return Math.floor(interval) + "m";
        interval = seconds / 86400;
        if (interval > 1) return Math.floor(interval) + "d";
        interval = seconds / 3600;
        if (interval > 1) return Math.floor(interval) + "h";
        interval = seconds / 60;
        if (interval > 1) return Math.floor(interval) + " min";
        return Math.floor(seconds) + "s";
    };

    return (
        <li
            className="p-3 hover:bg-white/5 transition-colors cursor-pointer border-l-2 border-transparent hover:border-emerald-500 group"
            onClick={() => onMarkAsRead(notification.documentId)}
        >
            <div className="flex items-start">
                <div className="flex-shrink-0 pt-1.5">
                     {notification.status === NotificationStatus.NEW ? (
                        <span className="block h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#10b981] animate-pulse" aria-hidden="true"></span>
                     ) : (
                        <span className="block h-2 w-2 rounded-full bg-slate-700" aria-hidden="true"></span>
                     )}
                </div>
                <div className="ml-3 flex-1">
                    <p className={`text-xs font-mono leading-relaxed ${notification.status === NotificationStatus.NEW ? 'text-white font-bold' : 'text-slate-400'}`}>
                        {notification.text}
                    </p>
                    <div className="mt-2 flex justify-between items-center">
                        <span className="text-[9px] text-slate-600 uppercase tracking-wider font-mono">{timeAgo(notification.createdAt)} AGO</span>
                         <button
                            onClick={(e) => {
                                e.stopPropagation();
                                onArchive(notification.documentId);
                            }}
                            className="text-[9px] uppercase text-slate-600 group-hover:text-red-400 font-bold tracking-wider transition-colors opacity-0 group-hover:opacity-100"
                            aria-label="Archivar notificación"
                        >
                           [ ARCHIVAR ]
                        </button>
                    </div>
                </div>
            </div>
        </li>
    );
};

const Notifications: React.FC<NotificationsProps> = ({
    notifications,
    onClose,
    onLoadMore,
    onMarkAsRead,
    onArchive,
    hasMore,
    onArchiveAllRead,
}) => {
    const hasReadNotifications = notifications.some(n => n.status === NotificationStatus.READ);
    
    return (
        <div className="origin-top-right absolute right-0 mt-4 w-96 rounded-lg cyber-panel z-50 overflow-hidden shadow-[0_0_50px_-10px_rgba(0,0,0,0.9)]">
            <div className="p-4 border-b border-white/10 flex justify-between items-center bg-white/5">
                <h3 className="text-xs font-display font-bold text-white uppercase tracking-widest flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-sm shadow-[0_0_5px_#10b981]"></span>
                    Centro de Alertas
                </h3>
                <div className="flex items-center space-x-3">
                    <button
                        onClick={onArchiveAllRead}
                        disabled={!hasReadNotifications}
                        className="text-[9px] text-slate-500 hover:text-emerald-400 disabled:text-slate-800 disabled:cursor-not-allowed transition-colors font-mono uppercase tracking-wider"
                        title="Archivar leídas"
                    >
                         [ Limpiar Leídas ]
                    </button>
                    <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors">
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>
            </div>
            <ul className="divide-y divide-white/5 max-h-96 overflow-y-auto custom-scrollbar bg-[#050505]/50">
                {notifications.length > 0 ? (
                    notifications.map(n => (
                        <NotificationItem
                            key={n.documentId}
                            notification={n}
                            onMarkAsRead={onMarkAsRead}
                            onArchive={onArchive}
                        />
                    ))
                ) : (
                    <li className="p-12 text-center flex flex-col items-center justify-center">
                        <svg className="w-8 h-8 text-slate-700 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
                        <span className="text-xs text-slate-500 font-mono uppercase tracking-widest">Sin nuevas alertas</span>
                    </li>
                )}
            </ul>
            {hasMore && notifications.length > 0 && (
                <div className="p-3 border-t border-white/10 text-center bg-white/5">
                    <button onClick={onLoadMore} className="w-full text-[10px] font-bold uppercase tracking-widest text-emerald-500 hover:text-emerald-300 py-1 transition-colors font-mono">
                        // Cargar Historial //
                    </button>
                </div>
            )}
        </div>
    );
};

export default Notifications;

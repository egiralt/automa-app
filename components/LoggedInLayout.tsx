
import React from 'react';
import { User, View } from '../types';
import { Activity } from 'lucide-react';

interface LoggedInLayoutProps {
    children: React.ReactNode;
    user: User;
    currentView: View;
    onNavigateToDashboard: () => void;
    onNavigateToCampaignsList: () => void;
    onNavigateToTasks: () => void;
    onNavigateToMyCompany: () => void;
    onNavigateToMyProfile: () => void;
    onNavigateToMediaResources: () => void;
    onNavigateToSeoDashboard: () => void;
    onNavigateToWorkflows: () => void;
    onNavigateToMonteCarlo: () => void;
}

const NavLink: React.FC<{
    icon: React.ReactNode,
    label: string,
    isActive: boolean,
    onClick: () => void
}> = ({ icon, label, isActive, onClick }) => {
    const activeClasses = 'bg-emerald-50 dark:bg-emerald-900/10 text-emerald-600 dark:text-emerald-400 border-r-2 border-emerald-500';
    const inactiveClasses = 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/5 border-r-2 border-transparent';
    
    return (
        <button
            onClick={onClick}
            className={`flex items-center w-full px-4 py-3 text-sm font-medium transition-all duration-200 group ${isActive ? activeClasses : inactiveClasses}`}
        >
            <span className={`transition-colors duration-200 ${isActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300'}`}>
                {icon}
            </span>
            <span className="ml-3 tracking-wide font-mono">{label}</span>
        </button>
    );
};

const LoggedInLayout: React.FC<LoggedInLayoutProps> = ({
    children,
    user,
    currentView,
    onNavigateToDashboard,
    onNavigateToCampaignsList,
    onNavigateToTasks,
    onNavigateToMyCompany,
    onNavigateToMyProfile,
    onNavigateToMediaResources,
    onNavigateToSeoDashboard,
    onNavigateToWorkflows,
    onNavigateToMonteCarlo,
}) => {
    const activeCompanyProfile = user.companyProfile;

    return (
        <div className="flex-grow flex flex-col md:flex-row h-[calc(100vh-5rem)] overflow-hidden bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
            {/* Sidebar */}
            <aside className="w-full md:w-64 flex-shrink-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col z-50 transition-colors duration-300 shadow-sm dark:shadow-none">
                
                {/* Company Profile Snippet */}
                <div className="p-6 border-b border-slate-100 dark:border-slate-800">
                    {activeCompanyProfile && (
                        <div className="flex items-center space-x-3">
                            {activeCompanyProfile.logoUrl ? (
                                <img src={activeCompanyProfile.logoUrl} alt={`${activeCompanyProfile.name} logo`} className="w-10 h-10 rounded-lg object-cover shadow-sm" />
                            ) : (
                                <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center border border-slate-200 dark:border-slate-700">
                                    <span className="text-lg font-bold text-slate-700 dark:text-white font-display">{activeCompanyProfile.name.charAt(0)}</span>
                                </div>
                            )}
                            <div className="min-w-0">
                                <h2 className="text-sm font-bold text-slate-800 dark:text-white truncate font-display tracking-wider">{activeCompanyProfile.name}</h2>
                                <p className="text-xs text-slate-500 truncate font-mono">{activeCompanyProfile.industry}</p>
                            </div>
                        </div>
                    )}
                </div>

                {/* Navigation */}
                <nav className="flex-1 overflow-y-auto py-4 space-y-1 custom-scrollbar">
                    <div className="px-4 mb-2">
                        <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">Principal</p>
                    </div>
                    <NavLink
                        icon={<svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>}
                        label="Dashboard"
                        isActive={currentView === 'dashboard'}
                        onClick={onNavigateToDashboard}
                    />
                    <NavLink
                        icon={<svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" /></svg>}
                        label="Campañas"
                        isActive={currentView === 'campaignsList' || currentView === 'campaignDetail'}
                        onClick={onNavigateToCampaignsList}
                    />
                    <NavLink
                        icon={<svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>}
                        label="Tareas"
                        isActive={currentView === 'tasks'}
                        onClick={onNavigateToTasks}
                    />
                    
                    <div className="px-4 mb-2 mt-6">
                        <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">Recursos</p>
                    </div>
                     <NavLink
                        icon={<Activity size={20} />}
                        label="Simulador"
                        isActive={currentView === 'monteCarlo'}
                        onClick={onNavigateToMonteCarlo}
                    />
                     <NavLink
                        icon={<svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>}
                        label="Workflows"
                        isActive={currentView === 'workflows'}
                        onClick={onNavigateToWorkflows}
                    />
                    <NavLink
                        icon={<svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>}
                        label="Multimedia"
                        isActive={currentView === 'mediaResources'}
                        onClick={onNavigateToMediaResources}
                    />
                    <NavLink
                        icon={<svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>}
                        label="SEO & Contenido"
                        isActive={currentView === 'seoDashboard'}
                        onClick={onNavigateToSeoDashboard}
                    />

                     <div className="px-4 mb-2 mt-6">
                        <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">Configuración</p>
                    </div>
                     <NavLink
                        icon={<svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>}
                        label="Empresa"
                        isActive={currentView === 'myCompany'}
                        onClick={onNavigateToMyCompany}
                    />
                     <NavLink
                        icon={<svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>}
                        label="Mi Perfil"
                        isActive={currentView === 'myProfile'}
                        onClick={onNavigateToMyProfile}
                    />
                </nav>
                
                {/* Plan Info */}
                <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 transition-colors">
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1 font-mono">
                        <span>Plan Actual</span>
                        <span className="text-emerald-600 dark:text-emerald-400 font-semibold">{user.plan}</span>
                    </div>
                    <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-1 mt-2">
                        <div className="bg-emerald-500 h-1 rounded-full shadow-[0_0_5px_rgba(16,185,129,0.5)]" style={{ width: '75%' }}></div>
                    </div>
                    <p className="text-[9px] text-slate-400 dark:text-slate-500 mt-1 text-right uppercase tracking-wide">Renovación en 5 días</p>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 min-w-0 overflow-hidden relative bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
                {currentView === 'workflows' || currentView === 'monteCarlo' ? (
                    /* Full screen tools have their own layout management */
                     children 
                ) : (
                    /* Standard views */
                    <div className="relative z-10 p-6 md:p-8 h-full overflow-auto custom-scrollbar">
                        {children}
                    </div>
                )}
            </main>
        </div>
    );
};

export default LoggedInLayout;

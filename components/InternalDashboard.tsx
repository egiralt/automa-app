
import React from 'react';
import { User, Campaign, CampaignStatus, ServiceId } from '../types';
import { PRICING_PLANS } from '../constants';

interface InternalDashboardProps {
    user: User;
    campaigns: Campaign[];
    onNavigateToRequestService: () => void;
    onNavigateToCampaignsList: () => void;
    onNavigateToMyCompany: () => void;
}

const StatCard: React.FC<{ title: string; value: string | number; icon: React.ReactNode; description?: string, trend?: string }> = ({ title, value, icon, description, trend }) => (
    <div className="cyber-panel cyber-panel-hover p-6 relative overflow-hidden group">
        {/* Decorative Corner */}
        <div className="absolute top-0 right-0 w-4 h-4 border-t border-r border-emerald-500/30 opacity-50 group-hover:opacity-100 transition-opacity"></div>
        
        <div className="flex items-start justify-between mb-4">
            <div className="p-2 bg-emerald-900/20 border border-emerald-500/30 text-emerald-400">
                {icon}
            </div>
            {trend && (
                <span className="text-[10px] font-mono bg-emerald-500/10 text-emerald-400 px-2 py-1 border border-emerald-500/20">
                    {trend}
                </span>
            )}
        </div>
        <div>
            <h3 className="text-slate-500 text-[10px] uppercase tracking-widest font-mono mb-1">{title}</h3>
            <p className="text-3xl font-display font-bold text-white tracking-wider glow-text">{value}</p>
        </div>
        {description && <div className="mt-4 pt-3 border-t border-white/5">
            <p className="text-[10px] font-mono text-slate-400">{description}</p>
        </div>}
    </div>
);

const ActionCard: React.FC<{ title: string; description: string; buttonText: string; onClick: () => void, icon: React.ReactNode }> = ({ title, description, buttonText, onClick, icon }) => (
    <div className="cyber-panel cyber-panel-hover p-6 relative h-full flex flex-col items-start group">
        <div className="flex items-center space-x-3 mb-4">
             <div className="p-2 bg-white/5 border border-white/10 text-emerald-400 group-hover:text-white transition-colors">{icon}</div>
             <h3 className="text-lg font-display font-bold text-white group-hover:text-emerald-400 transition-colors">{title}</h3>
        </div>
        
        <p className="text-slate-400 text-sm font-mono leading-relaxed flex-grow mb-6 border-l-2 border-white/5 pl-3">{description}</p>
        
        <button
            onClick={onClick}
            className="cyber-button px-6 py-3 text-xs w-full sm:w-auto flex items-center justify-center gap-2"
        >
            {buttonText}
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
        </button>
    </div>
);

const statusColors: { [key in CampaignStatus]: string } = {
  [CampaignStatus.CREATED]: 'text-blue-400 border-blue-500/30 bg-blue-500/10',
  [CampaignStatus.REQUEST_CHANGES]: 'text-pink-400 border-pink-500/30 bg-pink-500/10',
  [CampaignStatus.APPROVED]: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10',
  [CampaignStatus.IN_PROGRESS]: 'text-yellow-400 border-yellow-500/30 bg-yellow-500/10',
  [CampaignStatus.FINISHED]: 'text-slate-400 border-slate-500/30 bg-slate-500/10',
  [CampaignStatus.CANCELED]: 'text-red-400 border-red-500/30 bg-red-500/10',
};

const InternalDashboard: React.FC<InternalDashboardProps> = ({ user, campaigns, onNavigateToRequestService, onNavigateToCampaignsList, onNavigateToMyCompany }) => {
    const activeCampaigns = campaigns.filter(c => c.status === CampaignStatus.IN_PROGRESS).length;
    const plan = PRICING_PLANS.find(p => p.name === user.plan);
    const campaignUsage = user.serviceUsage[ServiceId.NEW_CAMPAIGN] || 0;
    const campaignLimit = plan?.limits[ServiceId.NEW_CAMPAIGN] || 0;

    const recentCampaigns = [...campaigns].reverse().slice(0, 3);

    return (
        <div className="space-y-8 animate-fade-in-up pb-10">
            {/* Hero Welcome */}
            <div className="relative border-b border-white/10 pb-6">
                 <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight mb-2">
                    <span className="text-slate-600 text-2xl align-middle mr-2">HELLO_</span>
                    {user.name.split(' ')[0]}
                </h1>
                <p className="text-slate-400 font-mono text-sm max-w-2xl border-l-2 border-emerald-500/50 pl-4">
                    Sistema Operativo: <span className="text-emerald-400">ONLINE</span>. Tienes <span className="text-white font-bold">{activeCampaigns} campañas activas</span> en proceso.
                </p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                <StatCard 
                    title="Bolsa de Tokens" 
                    value={user.tokenBalance.toLocaleString()} 
                    icon={<svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>}
                    description={`Nivel Acceso: ${user.plan}`}
                    trend="ACTIVO"
                />
                 <StatCard 
                    title="Campañas Activas" 
                    value={activeCampaigns} 
                    icon={<svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>}
                    description="Rendimiento en tiempo real"
                    trend="+2 SEM"
                />
                <StatCard 
                    title="Uso de Créditos" 
                    value={`${Math.round((campaignUsage/campaignLimit)*100)}%`} 
                    icon={<svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" /></svg>}
                    description={`${campaignUsage} / ${campaignLimit} slots ocupados`}
                />
            </div>

            {/* Action Cards Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                 <ActionCard 
                    title="Iniciar Nuevo Protocolo"
                    description="Lanza una nueva campaña o solicita generación de contenido. Los agentes de IA comenzarán el procesamiento inmediatamente."
                    buttonText="Solicitar Servicio"
                    onClick={onNavigateToRequestService}
                    icon={<svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>}
                />
                <ActionCard 
                    title="Configuración de Entidad"
                    description="Actualiza los parámetros de tu empresa. Asegura que los agentes tengan la información más reciente sobre tono y audiencia."
                    buttonText="Editar Perfil"
                    onClick={onNavigateToMyCompany}
                    icon={<svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>}
                />
            </div>

            {/* Recent Campaigns */}
            <div className="cyber-panel">
                 <div className="p-5 flex justify-between items-center border-b border-white/5 bg-white/[0.02]">
                    <div>
                        <h2 className="text-lg font-bold text-white">Log de Actividad Reciente</h2>
                    </div>
                    <button onClick={onNavigateToCampaignsList} className="text-[10px] font-mono text-emerald-400 hover:text-emerald-300 uppercase tracking-wider flex items-center gap-1">
                        Ver matriz completa <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
                    </button>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full text-left">
                        <thead className="bg-emerald-900/10 text-[10px] uppercase tracking-widest text-slate-400 font-mono">
                            <tr>
                                <th className="px-6 py-3 font-medium">Campaña</th>
                                <th className="px-6 py-3 font-medium">Timeline</th>
                                <th className="px-6 py-3 font-medium">Estado</th>
                                <th className="px-6 py-3 text-right font-medium">Acción</th>
                            </tr>
                        </thead>
                         <tbody className="divide-y divide-white/5 text-sm font-mono">
                             {recentCampaigns.length > 0 ? recentCampaigns.map(campaign => (
                                <tr key={campaign.id} className="hover:bg-white/5 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="font-bold text-white">{campaign.name}</div>
                                        <div className="text-xs text-slate-500 mt-1">{campaign.targetAudience}</div>
                                    </td>
                                    <td className="px-6 py-4 text-slate-400">
                                        {new Date(campaign.startDate).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center px-2 py-1 text-[10px] font-bold uppercase tracking-wider border ${statusColors[campaign.status]}`}>
                                            {campaign.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button onClick={() => { onNavigateToCampaignsList(); }} className="text-slate-400 hover:text-emerald-400 transition-colors text-xs uppercase tracking-widest">
                                            [ Acceder ]
                                        </button>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan={4} className="text-center py-8 text-slate-500 font-mono text-xs">No data stream found.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default InternalDashboard;

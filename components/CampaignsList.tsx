
import React, { useState, useMemo } from 'react';
import { Campaign, CampaignStatus, User, Notification } from '../types';
import ChannelIcon from './icons/ChannelIcons';
import CalendarView from './CalendarView';
import StarRating from './StarRating';

interface CampaignsListProps {
  user: User;
  campaigns: Campaign[];
  notifications: Notification[];
  onViewCampaign: (campaignDocumentId: string) => void;
  onArchiveCampaign: (campaignDocumentId: string) => void;
  onUpdateStatus: (campaignDocumentId: string, status: CampaignStatus, modificationNote?: string) => void;
}

const statusColors: { [key in CampaignStatus]: string } = {
  [CampaignStatus.CREATED]: 'text-blue-400 border-blue-500/30 bg-blue-500/10',
  [CampaignStatus.REQUEST_CHANGES]: 'text-pink-400 border-pink-500/30 bg-pink-500/10',
  [CampaignStatus.APPROVED]: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10',
  [CampaignStatus.IN_PROGRESS]: 'text-yellow-400 border-yellow-500/30 bg-yellow-500/10',
  [CampaignStatus.FINISHED]: 'text-slate-400 border-slate-500/30 bg-slate-500/10',
  [CampaignStatus.CANCELED]: 'text-red-400 border-red-500/30 bg-red-500/10',
};

const KpiCard: React.FC<{ title: string; value: string | number; icon: React.ReactNode; }> = ({ title, value, icon }) => (
    <div className="cyber-panel p-4 flex flex-col justify-between h-full">
        <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-mono uppercase tracking-widest text-slate-500">{title}</span>
             <div className="text-emerald-500/50">
                {icon}
            </div>
        </div>
        <p className="text-2xl font-display font-bold text-white glow-text">{value}</p>
    </div>
);

const CampaignsList: React.FC<CampaignsListProps> = ({ user, campaigns, notifications, onViewCampaign, onArchiveCampaign, onUpdateStatus }) => {
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<CampaignStatus | 'all'>('all');

  const filteredCampaigns = useMemo(() => {
    return campaigns
      .filter(campaign => statusFilter === 'all' || campaign.status === statusFilter)
      .filter(campaign => campaign.name.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [campaigns, statusFilter, searchTerm]);

  // KPI Calculations
  const totalEngagement = filteredCampaigns.reduce((sum, camp) => sum + camp.totalEngagement, 0);
  const averageRating = filteredCampaigns.length > 0 ? (filteredCampaigns.reduce((sum, camp) => sum + camp.rating, 0) / filteredCampaigns.length).toFixed(1) : 'N/A';
  const activeCampaigns = filteredCampaigns.filter(c => c.status === CampaignStatus.IN_PROGRESS).length;

    const timeAgo = (dateString: string) => {
        const date = new Date(dateString);
        const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
        let interval = seconds / 86400;
        if (interval > 1) return Math.floor(interval) + "d";
        interval = seconds / 3600;
        if (interval > 1) return Math.floor(interval) + "h";
        interval = seconds / 60;
        if (interval > 1) return Math.floor(interval) + "m";
        return Math.floor(seconds) + "s";
    };

  return (
    <div className="animate-fade-in-up space-y-6 pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-end gap-4 border-b border-white/10 pb-4">
        <div>
          <h1 className="text-3xl font-bold text-white">Centro de Campañas</h1>
          <p className="text-slate-400 font-mono text-xs mt-1">Matriz de control de estrategias activas.</p>
        </div>
      </div>
      
      {/* KPIs & Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <div className="lg:col-span-3 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <KpiCard title="Interacción Total" value={totalEngagement.toLocaleString('es-ES')} icon={<svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>}/>
            <KpiCard title="Rating Promedio" value={averageRating} icon={<svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.783-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" /></svg>} />
            <KpiCard title="Campañas Activas" value={activeCampaigns} icon={<svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>} />
        </div>
        <div className="lg:col-span-1 cyber-panel p-4 flex flex-col">
            <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span> System Alerts
            </h3>
            <div className="flex-grow space-y-2 overflow-y-auto max-h-32 pr-2 custom-scrollbar">
                {notifications.length > 0 ? notifications.map(n => (
                    <div key={n.documentId} className="text-xs text-slate-300 border-l-2 border-slate-700 pl-2 hover:border-emerald-500 transition-colors cursor-pointer py-1">
                        <div className="flex justify-between items-center mb-0.5">
                            <span className="font-bold text-emerald-400">{n.entity}</span>
                            <span className="text-[9px] text-slate-500">{timeAgo(n.createdAt)}</span>
                        </div>
                        <p className="line-clamp-1 opacity-80">{n.text}</p>
                    </div>
                )) : <p className="text-xs text-slate-500 text-center pt-8 font-mono">System Nominal. No alerts.</p>}
            </div>
        </div>
      </div>

      {/* Controls */}
       <div className="cyber-panel p-2 flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-grow w-full">
                <input 
                    type="text" 
                    placeholder="BUSCAR CAMPAÑA_ID..." 
                    value={searchTerm} 
                    onChange={e => setSearchTerm(e.target.value)} 
                    className="w-full bg-black/30 border border-white/10 text-white rounded-sm pl-10 pr-4 py-2 focus:border-emerald-500 focus:outline-none placeholder-slate-600 text-xs font-mono uppercase tracking-wider"
                />
                <svg className="h-4 w-4 text-slate-600 absolute top-1/2 left-3 transform -translate-y-1/2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            </div>
            <select 
                value={statusFilter} 
                onChange={e => setStatusFilter(e.target.value as any)} 
                className="w-full sm:w-auto bg-black/30 border border-white/10 text-white rounded-sm px-4 py-2 focus:border-emerald-500 focus:outline-none text-xs font-mono uppercase cursor-pointer"
            >
                <option value="all">TODOS LOS ESTADOS</option>
                {Object.values(CampaignStatus).map(s => <option key={s} value={s}>{s.toUpperCase()}</option>)}
            </select>
            <div className="flex items-center bg-black/30 p-1 rounded-sm border border-white/10">
                {(['list', 'calendar'] as const).map(mode => (
                    <button 
                        key={mode} 
                        onClick={() => setViewMode(mode)} 
                        className={`px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest rounded-sm transition-all ${viewMode === mode ? 'bg-emerald-600 text-black' : 'text-slate-500 hover:text-white'}`}
                    >
                        {mode}
                    </button>
                ))}
            </div>
       </div>

      {/* Content */}
      <div>
        {viewMode === 'list' && (
            <div className="cyber-panel overflow-hidden">
                <table className="min-w-full text-left">
                    <thead className="bg-emerald-900/10 text-[10px] uppercase tracking-widest text-slate-400 font-mono">
                        <tr>
                            <th className="px-6 py-4 font-medium">ID / Nombre</th>
                            <th className="px-6 py-4 font-medium">Estado</th>
                            <th className="px-6 py-4 font-medium">Progreso</th>
                            <th className="px-6 py-4 font-medium">Canales</th>
                            <th className="px-6 py-4 font-medium">Impacto</th>
                            <th className="px-6 py-4 font-medium">Score</th>
                        </tr>
                    </thead>
                     <tbody className="divide-y divide-white/5 font-mono text-sm">
                        {filteredCampaigns.map(c => {
                           const start = new Date(c.startDate).getTime();
                           const end = new Date(c.endDate).getTime();
                           const now = new Date().getTime();
                           const progress = end > start ? Math.max(0, Math.min(100, (now - start) / (end - start) * 100)) : (now > start ? 100 : 0);
                           return (
                            <tr key={c.documentId} onClick={() => onViewCampaign(c.documentId)} className="hover:bg-white/5 transition-colors cursor-pointer group">
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-white font-bold group-hover:text-emerald-400 transition-colors">{c.name}</div>
                                    <div className="text-[10px] text-slate-500 mt-1 uppercase tracking-wider">{c.targetAudience}</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`inline-flex items-center px-2 py-1 text-[10px] font-bold uppercase tracking-wider border ${statusColors[c.status]}`}>
                                        {c.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap max-w-[140px]">
                                    <div className="w-full bg-slate-800 h-1 mb-2">
                                        <div className="bg-emerald-500 h-1" style={{width: `${progress}%`}}></div>
                                    </div>
                                    <span className="text-[10px] text-slate-500">{Math.round(progress)}% COMPLETED</span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap"><div className="flex space-x-2 text-slate-400">{c.channels.map(ch => <ChannelIcon key={ch} channel={ch}/>)}</div></td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-white font-bold">{c.totalEngagement.toLocaleString('es-ES')}</div>
                                    <div className="text-[10px] text-slate-500">INTERACTIONS</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap"><StarRating rating={c.rating} readOnly /></td>
                            </tr>
                           )
                        })}
                    </tbody>
                </table>
                 {filteredCampaigns.length === 0 && <div className="p-12 text-center text-slate-500 font-mono text-xs">NO DATA FOUND matching criteria.</div>}
            </div>
        )}
        {viewMode === 'calendar' && <CalendarView campaigns={filteredCampaigns} />}
      </div>
    </div>
  );
};

export default CampaignsList;

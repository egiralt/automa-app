import React from 'react';
import { CampaignAnalytics } from '../types';
import StatCard from './StatCard';
import LineChart from './charts/LineChart';
import BarChart from './charts/BarChart';

const UsersIcon = () => <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.653-.084-1.284-.24-1.88M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.653.084-1.284.24-1.88" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 12a3 3 0 100-6 3 3 0 000 6zM2 12a10 10 0 0110-10h0a10 10 0 0110 10v2a3 3 0 01-3 3H5a3 3 0 01-3-3v-2z" /></svg>;
const SessionsIcon = () => <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>;
const EngagementIcon = () => <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>;
const ConversionsIcon = () => <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const CostIcon = () => <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v.01" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18.5A6.5 6.5 0 1012 5.5a6.5 6.5 0 000 13z" /></svg>;

const AnalyticsDashboard: React.FC<{ analyticsData: CampaignAnalytics }> = ({ analyticsData }) => {
    const { totalUsers, sessions, engagementRate, conversions, costPerConversion, sessionsBySourceMedium, dailySessions, lastUpdated } = analyticsData;

    const formattedDate = new Date(lastUpdated).toLocaleString('es-ES', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });

    return (
        <div className="space-y-6">
            <div className="text-right text-xs text-slate-400">
                Última actualización: {formattedDate}
            </div>
            {/* KPIs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
                <StatCard title="Usuarios Totales" value={totalUsers} icon={<UsersIcon />} />
                <StatCard title="Sesiones" value={sessions} icon={<SessionsIcon />} />
                <StatCard title="Tasa de Interacción" value={engagementRate} format="percent" icon={<EngagementIcon />} />
                <StatCard title="Conversiones" value={conversions} icon={<ConversionsIcon />} description="Evento: purchase" />
                <StatCard title="Coste / Conversión" value={costPerConversion} format="currency" icon={<CostIcon />} />
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                <div className="lg:col-span-3 bg-slate-800/50 p-4 rounded-xl border border-slate-700/50">
                    <h3 className="text-lg font-semibold text-white mb-4">Evolución de Sesiones Diarias</h3>
                    <div style={{ height: '300px' }}>
                        <LineChart data={dailySessions.map(d => ({ x: d.date, y: d.sessions }))} />
                    </div>
                </div>
                 <div className="lg:col-span-2 bg-slate-800/50 p-4 rounded-xl border border-slate-700/50">
                     <h3 className="text-lg font-semibold text-white mb-4">Sesiones por Fuente / Medio</h3>
                     <div style={{ height: '300px' }}>
                        <BarChart data={sessionsBySourceMedium.map(d => ({ label: d.sourceMedium, value: d.sessions }))} />
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AnalyticsDashboard;

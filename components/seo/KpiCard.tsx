
import React from 'react';
import { KpiMetric } from '../../types';
import Sparkline from '../charts/Sparkline';

interface KpiCardProps {
    title: string;
    metric: KpiMetric;
    format?: 'percent' | 'string' | 'number';
}

const KpiCard: React.FC<KpiCardProps> = ({ title, metric, format = 'number' }) => {
    const { value, delta, sparkline, miniInsight } = metric;
    
    const formattedValue = () => {
        if (format === 'string') return value;
        if (typeof value !== 'number') return value;

        if (format === 'percent') {
            return `${(value * 100).toFixed(1)}%`;
        }
        return value.toLocaleString('es-ES');
    };

    const isPositive = delta >= 0;
    const deltaColor = isPositive ? 'text-emerald-400' : 'text-red-400';
    const deltaBg = isPositive ? 'bg-emerald-900/30' : 'bg-red-900/30';
    const sparklineColor = isPositive ? '#10b981' : '#f87171';

    return (
        <div className="cyber-panel cyber-panel-hover p-5 flex flex-col h-full justify-between group relative overflow-hidden">
            {/* Top Row: Title and Delta */}
            <div className="flex justify-between items-start mb-4 relative z-10">
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest font-mono">{title}</p>
                <div className={`flex items-center text-[10px] font-bold px-2 py-0.5 rounded-sm font-mono ${deltaColor} ${deltaBg}`}>
                    {isPositive ? (
                        <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M5.293 9.707a1 1 0 010-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 01-1.414 1.414L11 7.414V15a1 1 0 11-2 0V7.414L6.707 9.707a1 1 0 01-1.414 0z" clipRule="evenodd" /></svg>
                    ) : (
                        <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M14.707 10.293a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 111.414-1.414L9 12.586V5a1 1 0 012 0v7.586l2.293-2.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                    )}
                    <span>{Math.abs(delta).toFixed(1)}%</span>
                </div>
            </div>

            {/* Main Value */}
            <div className="text-center py-2 relative z-10">
                <p className="text-2xl md:text-3xl font-display font-bold text-white tracking-tight glow-text">{formattedValue()}</p>
                <p className="text-[10px] text-slate-500 mt-1 font-mono truncate">{miniInsight}</p>
            </div>

            {/* Sparkline at the bottom */}
            <div className="h-12 -mx-5 -mb-5 opacity-50 group-hover:opacity-100 transition-opacity relative z-0">
                 <Sparkline data={sparkline} color={sparklineColor} height={40} />
            </div>
        </div>
    );
};

export default KpiCard;


import React from 'react';

interface StatCardProps {
    title: string;
    value: string | number;
    icon: React.ReactNode;
    description?: string;
    format?: 'currency' | 'percent' | 'number';
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon, description, format = 'number' }) => {
    
    const formatValue = () => {
        if (typeof value !== 'number') return value;

        switch(format) {
            case 'currency':
                return value.toLocaleString('es-ES', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 });
            case 'percent':
                return `${(value * 100).toFixed(1)}%`;
            case 'number':
                return value.toLocaleString('es-ES');
            default:
                return value;
        }
    };

    return (
        <div className="bg-slate-900/60 backdrop-blur-md p-5 rounded-2xl border border-white/5 hover:border-brand-primary/30 transition-all duration-300 group h-full flex flex-col justify-between">
            <div>
                <div className="flex items-start justify-between mb-4">
                     <div className="p-2.5 rounded-xl bg-white/5 border border-white/5 text-slate-300 group-hover:text-brand-primary group-hover:scale-110 transition-all duration-300">
                        {icon}
                    </div>
                </div>
                <div>
                    <p className="text-sm font-medium text-slate-400 truncate">{title}</p>
                    <p className="mt-1 text-3xl font-bold text-white tracking-tight">{formatValue()}</p>
                </div>
            </div>
            {description && <p className="text-xs text-slate-500 mt-3 pt-3 border-t border-white/5">{description}</p>}
        </div>
    );
};

export default StatCard;

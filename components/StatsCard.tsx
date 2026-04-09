import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  color?: string;
  subValue?: string;
}

const StatsCard: React.FC<StatsCardProps> = ({ title, value, icon: Icon, color = "text-blue-400", subValue }) => {
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-lg p-4 flex items-center space-x-4 shadow-sm hover:shadow-md transition-shadow">
      <div className={`p-3 rounded-full bg-slate-700/50 ${color}`}>
        <Icon size={24} />
      </div>
      <div>
        <p className="text-slate-400 text-xs uppercase tracking-wider font-semibold">{title}</p>
        <h3 className="text-2xl font-bold text-white tabular-nums">{value}</h3>
        {subValue && <p className="text-xs text-slate-500 mt-1">{subValue}</p>}
      </div>
    </div>
  );
};

export default StatsCard;
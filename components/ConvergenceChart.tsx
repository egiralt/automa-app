import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';

interface ConvergenceChartProps {
  aggregatedData: { [posts: number]: { sum: number; count: number; avg: number } };
  bestPostCount: number;
  accentColor: string;
}

const ConvergenceChart: React.FC<ConvergenceChartProps> = ({ aggregatedData, bestPostCount, accentColor }) => {
  const chartData = Object.keys(aggregatedData)
    .map(key => ({
      posts: parseInt(key),
      avgRevenue: aggregatedData[parseInt(key)].avg
    }))
    .sort((a, b) => a.posts - b.posts);

  return (
    <div className="w-full h-64 bg-black/40 backdrop-blur-xl border border-white/10 rounded-xl p-4 shadow-2xl" style={{boxShadow: `0 0 20px -10px ${accentColor}33`}}>
      <div className="flex justify-between items-center mb-4 border-b border-white/5 pb-2">
        <h4 className="text-xs font-display uppercase tracking-widest text-slate-400 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full animate-pulse" style={{background: accentColor}}></span>
          Curva de Retorno (ROI)
        </h4>
        {bestPostCount > 0 && (
          <span className="text-[10px] font-mono px-2 py-0.5 rounded border" style={{borderColor: `${accentColor}40`, color: accentColor, backgroundColor: `${accentColor}10`}}>
            OPTM: {bestPostCount}/SEM
          </span>
        )}
      </div>
      
      <div className="h-48 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={accentColor} stopOpacity={0.4}/>
                <stop offset="95%" stopColor={accentColor} stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="2 4" stroke="#ffffff10" vertical={false} />
            <XAxis 
              dataKey="posts" 
              stroke="#475569"
              tick={{fontSize: 10, fontFamily: 'JetBrains Mono'}}
              tickLine={false}
              axisLine={false}
            />
            <YAxis 
              stroke="#475569" 
              tick={{fontSize: 10, fontFamily: 'JetBrains Mono'}}
              width={35}
              tickFormatter={(value) => `${value/1000}k`}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip 
              contentStyle={{ backgroundColor: '#000000cc', borderColor: '#333', color: '#fff', backdropFilter: 'blur(4px)', borderRadius: '4px' }}
              itemStyle={{ color: accentColor, fontFamily: 'JetBrains Mono', fontSize: '12px' }}
              labelStyle={{ color: '#94a3b8', fontFamily: 'JetBrains Mono', fontSize: '10px', marginBottom: '4px' }}
              formatter={(value: number) => [`$${value.toFixed(0)}`, 'Retorno']}
              labelFormatter={(label) => `Frecuencia: ${label}`}
              cursor={{stroke: accentColor, strokeWidth: 1, strokeDasharray: '4 4'}}
            />
            {bestPostCount > 0 && (
               <ReferenceLine x={bestPostCount} stroke={accentColor} strokeDasharray="3 3" opacity={0.8} />
            )}
            <Area 
              type="monotone" 
              dataKey="avgRevenue" 
              stroke={accentColor} 
              strokeWidth={2}
              fillOpacity={1} 
              fill="url(#colorRev)" 
              animationDuration={300}
              isAnimationActive={true}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default ConvergenceChart;
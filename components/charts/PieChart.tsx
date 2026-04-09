import React from 'react';

interface PieChartData {
  label: string;
  value: number;
}

interface PieChartProps {
  data: PieChartData[];
  colors?: string[];
}

const defaultColors = ['#6366f1', '#ec4899', '#22d3ee', '#facc15', '#a78bfa'];

const PieChart: React.FC<PieChartProps> = ({ data, colors = defaultColors }) => {
  if (!data || data.length === 0) {
    return <div className="flex items-center justify-center h-full text-slate-500">No hay datos para mostrar</div>;
  }

  const total = data.reduce((sum, item) => sum + item.value, 0);

  let cumulative = 0;
  const segments = data.map((item, index) => {
    const percentage = item.value / total;
    const startAngle = (cumulative / total) * 360;
    cumulative += item.value;
    const endAngle = (cumulative / total) * 360;
    const largeArcFlag = percentage > 0.5 ? 1 : 0;

    const startX = 50 + 50 * Math.cos((startAngle - 90) * Math.PI / 180);
    const startY = 50 + 50 * Math.sin((startAngle - 90) * Math.PI / 180);
    const endX = 50 + 50 * Math.cos((endAngle - 90) * Math.PI / 180);
    const endY = 50 + 50 * Math.sin((endAngle - 90) * Math.PI / 180);

    return {
      path: `M 50,50 L ${startX},${startY} A 50,50 0 ${largeArcFlag},1 ${endX},${endY} Z`,
      color: colors[index % colors.length],
      label: item.label,
      value: item.value,
      percentage: (percentage * 100).toFixed(1)
    };
  });

  return (
    <div className="flex flex-col md:flex-row items-center justify-center gap-4 h-full">
      <svg viewBox="0 0 100 100" className="w-40 h-40 transform -rotate-90">
        {segments.map((segment, index) => (
          <path key={index} d={segment.path} fill={segment.color} />
        ))}
      </svg>
      <div className="text-xs space-y-2">
        {segments.map((segment, index) => (
          <div key={index} className="flex items-center">
            <span className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: segment.color }}></span>
            <div className="flex justify-between w-full gap-2">
              <span className="text-slate-300 truncate max-w-[120px]" title={segment.label}>{segment.label}</span>
              <span className="font-semibold text-white">{segment.percentage}%</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PieChart;

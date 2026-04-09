import React from 'react';

interface LineChartData {
    x: string; // date string
    y: number;
}

interface LineChartProps {
    data: LineChartData[];
}

const LineChart: React.FC<LineChartProps> = ({ data }) => {
    if (!data || data.length < 2) {
        return <div className="flex items-center justify-center h-full text-slate-500">No hay suficientes datos para mostrar el gráfico</div>;
    }
    
    const width = 500;
    const height = 300;
    const padding = 30;

    const maxY = Math.max(...data.map(d => d.y), 0);
    
    const getX = (index: number) => padding + (index / (data.length - 1)) * (width - padding * 2);
    const getY = (value: number) => {
        if (maxY === 0) return height - padding;
        return height - padding - (value / maxY) * (height - padding * 2);
    };

    const path = data.map((point, i) => `${i === 0 ? 'M' : 'L'} ${getX(i)} ${getY(point.y)}`).join(' ');

    return (
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full" preserveAspectRatio="xMidYMid meet">
            {/* Y-axis Lines and Labels */}
            {[0, 0.25, 0.5, 0.75, 1].map(tick => (
                <g key={tick}>
                    <line x1={padding} y1={getY(maxY * tick)} x2={width - padding} y2={getY(maxY * tick)} stroke="#475569" strokeWidth="0.5" />
                    <text x={padding - 5} y={getY(maxY * tick) + 3} textAnchor="end" fontSize="10" fill="#94a3b8">
                        {Math.round(maxY * tick)}
                    </text>
                </g>
            ))}
            
            {/* X-axis */}
            <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="#475569" strokeWidth="1" />

            {/* Gradient for fill */}
            <defs>
                <linearGradient id="lineGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
                </linearGradient>
            </defs>
            
            {/* Fill under the line */}
            <path d={`${path} L ${getX(data.length - 1)} ${height - padding} L ${getX(0)} ${height - padding} Z`} fill="url(#lineGradient)" />

            {/* Line path */}
            <path d={path} fill="none" stroke="#6366f1" strokeWidth="2" />
            
            {/* Points on the line */}
            {data.map((point, i) => (
                <circle key={i} cx={getX(i)} cy={getY(point.y)} r="3" fill="#6366f1" className="transition-transform duration-150 hover:scale-150" />
            ))}
        </svg>
    );
};

export default LineChart;

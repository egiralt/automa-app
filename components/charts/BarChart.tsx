import React from 'react';

interface BarChartData {
    label: string;
    value: number;
}

interface BarChartProps {
    data: BarChartData[];
}

const BarChart: React.FC<BarChartProps> = ({ data }) => {
    if (!data || data.length === 0) {
        return <div className="flex items-center justify-center h-full text-slate-500">No hay datos para mostrar</div>;
    }

    const width = 400;
    const height = 300;
    const padding = 20;
    const barPadding = 15;
    
    const sortedData = [...data].sort((a, b) => b.value - a.value).slice(0, 5); // Show top 5
    const maxValue = Math.max(...sortedData.map(d => d.value), 0);
    const barWidth = (width - padding * 2) / sortedData.length - barPadding;

    const getY = (value: number) => {
        if (maxValue === 0) return height - padding;
        return height - padding - (value / maxValue) * (height - padding * 2);
    }
    
    return (
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full" preserveAspectRatio="xMidYMid meet">
            {/* X-axis */}
            <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="#475569" strokeWidth="1" />
            
            {sortedData.map((d, i) => {
                const x = padding + i * (barWidth + barPadding) + barPadding / 2;
                const y = getY(d.value);
                const barHeight = height - padding - y;
                return (
                    <g key={d.label} className="group">
                        <rect 
                            x={x}
                            y={y}
                            width={barWidth}
                            height={barHeight}
                            fill="#6366f1"
                            rx="2"
                            className="transition-opacity duration-150 group-hover:opacity-80"
                        />
                        <text
                            x={x + barWidth / 2}
                            y={y - 5}
                            textAnchor="middle"
                            fontSize="10"
                            fill="#f1f5f9"
                            className="opacity-0 transition-opacity duration-150 group-hover:opacity-100"
                        >
                            {d.value.toLocaleString('es-ES')}
                        </text>
                        <text
                            x={x + barWidth / 2}
                            y={height - 5}
                            textAnchor="middle"
                            fontSize="10"
                            fill="#94a3b8"
                        >
                            <title>{d.label}</title>
                            {d.label.split('/')[0].trim()}
                        </text>
                    </g>
                );
            })}
        </svg>
    );
};

export default BarChart;

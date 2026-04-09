import React from 'react';

interface SparklineProps {
  data: number[];
  color?: string;
  width?: number;
  height?: number;
}

const Sparkline: React.FC<SparklineProps> = ({ data, color = '#6366f1', width = 100, height = 30 }) => {
    if (!data || data.length < 2) {
        return null;
    }

    const max = Math.max(...data);
    const min = Math.min(...data);
    const range = max - min;

    const points = data
        .map((d, i) => {
            const x = (i / (data.length - 1)) * width;
            const y = height - (range === 0 ? height / 2 : ((d - min) / range) * height);
            return `${x},${y}`;
        })
        .join(' ');
    
    return (
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full" preserveAspectRatio="none">
            <polyline
                fill="none"
                stroke={color}
                strokeWidth="2"
                points={points}
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
};

export default Sparkline;

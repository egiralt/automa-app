
import React, { useMemo } from 'react';
import { SimulationDataPoint } from '../../types';

interface SimulationCanvasProps {
  dataPoints: SimulationDataPoint[];
  width?: number;
  height?: number;
  maxPosts?: number;
  accentColor: string; // Hex color for glow
}

const SimulationCanvas: React.FC<SimulationCanvasProps> = ({ 
  dataPoints, 
  width = window.innerWidth,
  height = window.innerHeight,
  maxPosts = 25, 
  accentColor 
}) => {
  const dimensions = { w: width, h: height };

  const PADDING_X = 100;
  const PADDING_Y = 100;
  const DRAW_W = dimensions.w - PADDING_X * 2;
  const DRAW_H = dimensions.h - PADDING_Y * 2;

  // Calcular máximo revenue dinámicamente
  const maxVal = useMemo(() => {
    if (dataPoints.length === 0) return 1000;
    const max = Math.max(...dataPoints.map(p => p.projectedRevenue));
    return max * 1.2; 
  }, [dataPoints]);

  const visiblePoints = useMemo(() => {
    const MAX_VISIBLE = 800; 
    if (dataPoints.length > MAX_VISIBLE) {
        return dataPoints.slice(dataPoints.length - MAX_VISIBLE);
    }
    return dataPoints;
  }, [dataPoints]);

  const scaleX = (posts: number) => PADDING_X + (posts / maxPosts) * DRAW_W;
  const scaleY = (val: number) => (dimensions.h - PADDING_Y) - (val / maxVal) * DRAW_H;

  return (
    <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
      <svg width={dimensions.w} height={dimensions.h} className="absolute inset-0">
        <defs>
          <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="2.5" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
          <linearGradient id="grid-fade" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor={accentColor} stopOpacity="0.2" />
            <stop offset="100%" stopColor={accentColor} stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Eje X Base Line */}
        <line 
          x1={PADDING_X} 
          y1={dimensions.h - PADDING_Y} 
          x2={dimensions.w - PADDING_X} 
          y2={dimensions.h - PADDING_Y} 
          stroke={accentColor} 
          strokeWidth="1" 
          strokeOpacity="0.5"
        />

        {/* Grid Vertical Lines (Radar style) */}
        {[0.25, 0.5, 0.75, 1].map((ratio) => {
          const x = PADDING_X + DRAW_W * ratio;
          return (
            <g key={ratio}>
              <line 
                x1={x} y1={dimensions.h - PADDING_Y} 
                x2={x} y2={PADDING_Y} 
                stroke={accentColor} 
                strokeWidth="1" 
                strokeOpacity="0.1" 
                strokeDasharray="4 4"
              />
              <text 
                x={x} 
                y={dimensions.h - PADDING_Y + 20} 
                fill={accentColor} 
                opacity="0.7" 
                textAnchor="middle" 
                fontSize="10"
                fontFamily="JetBrains Mono"
              >
                {Math.round(maxPosts * ratio)}
              </text>
            </g>
          );
        })}

        {/* Puntos de Simulación */}
        {visiblePoints.map((p) => {
            const isHighValue = p.projectedRevenue > maxVal * 0.7;
            return (
              <circle
                key={p.id}
                cx={scaleX(p.postsPerWeek)}
                cy={scaleY(p.projectedRevenue)}
                r={isHighValue ? 3 : 1.5}
                fill={isHighValue ? "#ffffff" : accentColor}
                fillOpacity={isHighValue ? 1 : 0.6}
                filter="url(#glow)"
                className="transition-all duration-1000 ease-out"
              />
            );
        })}
      </svg>
    </div>
  );
};

export default SimulationCanvas;

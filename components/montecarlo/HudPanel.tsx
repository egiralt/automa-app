
import React, { useState, useEffect, useRef } from 'react';
import { LucideIcon, Terminal, Move, GripHorizontal } from 'lucide-react';
import TypewriterText from './TypewriterText';
import { InfoTrigger } from './TooltipSystem';

interface HudPanelProps {
  title: string;
  icon: LucideIcon;
  children: React.ReactNode;
  accentColor: string;
  initialX: number;
  initialY: number;
  initialW: number;
  initialH: number;
  analysisText?: string;
  loadingAnalysis?: boolean;
  className?: string;
  tooltipId?: string;
}

const HudPanel: React.FC<HudPanelProps> = ({ 
  title, 
  icon: Icon, 
  children, 
  accentColor, 
  initialX, initialY, initialW, initialH,
  analysisText,
  loadingAnalysis,
  className = "",
  tooltipId
}) => {
  const [pos, setPos] = useState({ x: initialX, y: initialY });
  const [size, setSize] = useState({ w: initialW, h: initialH });
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [hasExpandedForText, setHasExpandedForText] = useState(false);

  const panelRef = useRef<HTMLDivElement>(null);
  const dragStartRef = useRef({ x: 0, y: 0 });
  const dimsStartRef = useRef({ w: 0, h: 0, x: 0, y: 0 });

  // Auto-expand height when analysis text arrives
  useEffect(() => {
    if (analysisText && !hasExpandedForText && !loadingAnalysis) {
        setSize(prev => ({ ...prev, h: prev.h + 100 }));
        setHasExpandedForText(true);
    }
  }, [analysisText, hasExpandedForText, loadingAnalysis]);

  // Handle Window Events for Drag/Resize
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging) {
        const dx = e.clientX - dragStartRef.current.x;
        const dy = e.clientY - dragStartRef.current.y;
        setPos({
          x: dimsStartRef.current.x + dx,
          y: dimsStartRef.current.y + dy
        });
      }
      if (isResizing) {
        const dx = e.clientX - dragStartRef.current.x;
        const dy = e.clientY - dragStartRef.current.y;
        setSize({
          w: Math.max(200, dimsStartRef.current.w + dx), // Min width 200
          h: Math.max(150, dimsStartRef.current.h + dy)  // Min height 150
        });
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      setIsResizing(false);
    };

    if (isDragging || isResizing) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, isResizing]);

  const startDrag = (e: React.MouseEvent) => {
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    dimsStartRef.current = { ...size, x: pos.x, y: pos.y };
  };

  const startResize = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsResizing(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    dimsStartRef.current = { ...size, x: pos.x, y: pos.y };
  };

  return (
    <div 
      ref={panelRef}
      // KEY CHANGE: Added cyber-glass here
      className={`absolute z-30 flex flex-col cyber-glass rounded-xl overflow-hidden transition-shadow duration-300 group ${className}`}
      style={{ 
        left: pos.x,
        top: pos.y,
        width: size.w,
        height: size.h,
        borderColor: `${accentColor}40`,
        boxShadow: isDragging ? `0 0 30px -5px ${accentColor}60` : `0 0 20px -5px ${accentColor}30, inset 0 0 20px -10px ${accentColor}20`,
        cursor: isDragging ? 'grabbing' : 'default'
      }}
    >
      {/* Header Line (Draggable Area) */}
      <div 
        onMouseDown={startDrag}
        className="flex items-center justify-between px-4 py-2 border-b border-white/5 bg-white/5 shrink-0 cursor-grab active:cursor-grabbing select-none"
      >
        <div className="flex items-center gap-2">
          <Icon size={12} style={{ color: accentColor }} className="animate-pulse" />
          <span className="text-[10px] font-display uppercase tracking-widest text-slate-300 font-bold shadow-black drop-shadow-md">
            {title}
          </span>
          {tooltipId && <InfoTrigger id={tooltipId} />}
        </div>
        <div className="flex gap-2 items-center group-hover:opacity-100 opacity-50 transition-opacity">
          <Move size={10} className="text-slate-500" />
          <div className="w-1 h-1 rounded-full bg-slate-700"></div>
          <div className="w-1.5 h-1.5 rounded-full" style={{backgroundColor: accentColor}}></div>
        </div>
      </div>

      {/* Chart Content (Takes remaining space, shrinks if text appears) */}
      <div className="flex-1 relative p-4 min-h-0 overflow-hidden flex flex-col">
         <div className="flex-1 w-full h-full relative">
             {children}
         </div>
      </div>
      
      {/* AI Analysis Footer (Does not shrink chart due to container expansion) */}
      {(analysisText || loadingAnalysis) && (
        <div className="border-t border-white/10 bg-black/60 p-3 shrink-0 flex gap-3 items-start animate-in slide-in-from-bottom-2 duration-500">
            <div className="mt-1">
                <Terminal size={10} className="text-slate-500" />
            </div>
            <div className="text-[10px] font-mono leading-relaxed text-slate-300 w-full overflow-y-auto max-h-[80px] custom-scrollbar">
                {loadingAnalysis ? (
                    <span className="animate-pulse text-slate-500">INTERPRETING DATA SIGNAL...</span>
                ) : (
                    <TypewriterText text={analysisText || ""} speed={10} />
                )}
            </div>
        </div>
      )}
      
      {/* Resize Handle */}
      <div 
        onMouseDown={startResize}
        className="absolute bottom-0 right-0 w-4 h-4 cursor-se-resize z-50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
      >
          <div className="w-0 h-0 border-b-[6px] border-r-[6px] border-transparent border-r-white/30 border-b-white/30"></div>
      </div>
      
      {/* Decorative Glow */}
      <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-50 absolute bottom-0 left-0 pointer-events-none"></div>
    </div>
  );
};

export default HudPanel;

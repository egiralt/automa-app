
import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { Info, X, Cpu, Activity } from 'lucide-react';

// --- TIPOS Y DICCIONARIO DE DATOS ---

type TooltipData = {
  title: string;
  technicalDefinition: string;
  algoImpact: string;
};

const TOOLTIP_CONTENT: Record<string, TooltipData> = {
  // --- VARIABLES DE ADQUISICIÓN ---
  activeUsers: {
    title: "Audiencia Potencial (Active Users)",
    technicalDefinition: "Tamaño del segmento de mercado objetivo alcanzable orgánicamente o vía pauta inicial.",
    algoImpact: "Define el 'N' inicial (población base). Es el límite superior teórico de impresiones brutas antes de aplicar viralidad."
  },
  historicalCtr: {
    title: "Click Through Rate (CTR) Histórico",
    technicalDefinition: "Promedio histórico de CTR de la cuenta para usar como línea base.",
    algoImpact: "Punto de partida para el cálculo de tráfico. Se ve afectado por la saturación y la calidad del contenido."
  },
  // --- COMPORTAMIENTO ---
  bounceRate: {
    title: "Tasa de Rebote (Bounce Rate)",
    technicalDefinition: "Porcentaje de tráfico que abandona el sitio/perfil sin realizar ninguna interacción significativa.",
    algoImpact: "Factor de descarte. Reduce el volumen de 'Usuarios Cualificados'."
  },
  contentQuality: { // Generic key for the range
    title: "Rango de Calidad de Contenido",
    technicalDefinition: "Variabilidad esperada en la producción creativa (1-10).",
    algoImpact: "El modelo selecciona un valor aleatorio dentro de este rango para cada post. Una calidad más alta mejora la conversión y reduce la fatiga."
  },
  qualityRange: { // Alias
    title: "Rango de Calidad de Contenido",
    technicalDefinition: "Variabilidad esperada en la producción creativa (1-10).",
    algoImpact: "El modelo selecciona un valor aleatorio dentro de este rango para cada post. Una calidad más alta mejora la conversión y reduce la fatiga."
  },
  retentionRate: {
    title: "Tasa de Retención (LTV)",
    technicalDefinition: "Probabilidad de que un usuario interactúe nuevamente (Fidelización).",
    algoImpact: "Genera un 'Loop de Retorno'. Incrementa el volumen de visitas cualificadas y estabiliza la conversión a largo plazo."
  },
  // --- CONTEXTO ---
  feedCompetition: {
    title: "Nivel de Competencia",
    technicalDefinition: "Densidad de contenido rival en el mismo horario. Métrica de saturación (1-5).",
    algoImpact: "Actúa como fricción. Un nivel alto penaliza el CTR efectivo y reduce el alcance orgánico."
  },
  influencerImpact: {
    title: "Factor Influencer",
    technicalDefinition: "Multiplicador de alcance derivado de colaboraciones o partnerships.",
    algoImpact: "Potencia las impresiones brutas y aumenta la volatilidad (posibilidad de picos virales)."
  },
  seasonalityFactor: {
    title: "Estacionalidad",
    technicalDefinition: "Multiplicador temporal de demanda (e.g., Navidad = 1.5, Enero = 0.8).",
    algoImpact: "Aplica un escalar global a la Tasa de Conversión Final."
  },
  // --- NEGOCIO ---
  conversionRate: {
    title: "Tasa de Conversión (CR)",
    technicalDefinition: "Probabilidad de que una visita cualificada ejecute la acción objetivo.",
    algoImpact: "Variable final del embudo. Es altamente sensible a la calidad del contenido seleccionado."
  },
  averageTicket: {
    title: "Ticket Promedio",
    technicalDefinition: "Valor monetario medio de cada conversión exitosa.",
    algoImpact: "Multiplicador escalar final para calcular el Revenue proyectado."
  }
};

// --- CONTEXTO ---

interface ActiveTooltipState {
  key: string;
  triggerRect: DOMRect;
}

interface TooltipContextType {
  openTooltip: (key: string, rect: DOMRect) => void;
  closeTooltip: () => void;
}

const TooltipContext = createContext<TooltipContextType | undefined>(undefined);

export const useTooltip = () => {
  const context = useContext(TooltipContext);
  if (!context) throw new Error("useTooltip must be used within a TooltipProvider");
  return context;
};

// --- COMPONENTES ---

export const TooltipProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [activeState, setActiveState] = useState<ActiveTooltipState | null>(null);

  const openTooltip = useCallback((key: string, rect: DOMRect) => {
    // Only open if we have content for this key
    if (TOOLTIP_CONTENT[key] || TOOLTIP_CONTENT['default']) {
      setActiveState({ key, triggerRect: rect });
    }
  }, []);

  const closeTooltip = useCallback(() => {
    setActiveState(null);
  }, []);

  // Manejador global para la tecla ESC
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeTooltip();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [closeTooltip]);

  return (
    <TooltipContext.Provider value={{ openTooltip, closeTooltip }}>
      {children}
      {activeState && (
        <>
          {/* Capa invisible para cerrar al hacer click fuera */}
          <div 
            className="fixed inset-0 z-[90] bg-transparent" 
            onClick={closeTooltip} 
          />
          <TooltipPopover 
            data={TOOLTIP_CONTENT[activeState.key] || { title: activeState.key, technicalDefinition: "Descripción no disponible.", algoImpact: "N/A" }} 
            triggerRect={activeState.triggerRect} 
            onClose={closeTooltip} 
          />
        </>
      )}
    </TooltipContext.Provider>
  );
};

export const InfoTrigger: React.FC<{ id: string; className?: string }> = ({ id, className = "" }) => {
  const { openTooltip } = useTooltip();
  
  return (
    <button 
      type="button"
      onClick={(e) => { 
        e.stopPropagation(); 
        e.preventDefault();
        const rect = e.currentTarget.getBoundingClientRect();
        openTooltip(id, rect);
      }}
      className={`group/icon inline-flex items-center justify-center ml-2 p-1 rounded-full hover:bg-white/10 transition-all cursor-help ${className}`}
      aria-label="Ver info"
    >
      <Info size={12} className="text-slate-500 group-hover/icon:text-cyan-400 transition-colors" />
    </button>
  );
};

const TooltipPopover: React.FC<{ data: TooltipData; triggerRect: DOMRect; onClose: () => void }> = ({ data, triggerRect, onClose }) => {
  
  const [style, setStyle] = useState<React.CSSProperties>({ opacity: 0 });

  useEffect(() => {
      const POPUP_WIDTH = 320; 
      const POPUP_HEIGHT_ESTIMATE = 250; 
      const GAP = 10; 
      
      // Horizontal positioning
      const spaceOnRight = window.innerWidth - triggerRect.right;
      const alignsLeft = spaceOnRight > POPUP_WIDTH;

      // Vertical positioning (Flip if near bottom)
      const spaceBelow = window.innerHeight - triggerRect.bottom;
      const rendersAbove = spaceBelow < POPUP_HEIGHT_ESTIMATE;

      const newStyle: React.CSSProperties = {
        position: 'fixed',
        zIndex: 100,
        opacity: 1,
        left: alignsLeft ? triggerRect.left : undefined,
        right: alignsLeft ? undefined : window.innerWidth - triggerRect.right,
      };

      if (rendersAbove) {
          newStyle.bottom = window.innerHeight - triggerRect.top + GAP;
          newStyle.top = undefined;
      } else {
          newStyle.top = triggerRect.bottom + GAP;
          newStyle.bottom = undefined;
      }
      
      setStyle(newStyle);
  }, [triggerRect]);

  return (
    <div 
        style={style}
        className="w-80 bg-[#09090b]/95 border border-white/10 rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 group backdrop-blur-xl"
    >
        
        {/* Header */}
        <div className="flex items-start justify-between p-4 border-b border-white/5 bg-white/5">
            <div className="flex items-center gap-3">
                <div className="p-1.5 rounded bg-cyan-950/30 border border-cyan-500/20 text-cyan-400">
                    <Cpu size={14} />
                </div>
                <div>
                    <h3 className="text-xs font-display font-bold text-white uppercase tracking-wider">
                        Variable Info
                    </h3>
                </div>
            </div>
            <button 
                onClick={(e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    onClose();
                }} 
                className="text-slate-500 hover:text-white transition-colors p-1 rounded hover:bg-white/10"
            >
                <X size={14} />
            </button>
        </div>

        {/* Content */}
        <div className="p-4 space-y-4">
            <div>
                <h4 className="text-sm font-bold text-slate-100 mb-2">{data.title}</h4>
                <p className="text-xs text-slate-300 leading-relaxed font-mono border-l-2 border-slate-700 pl-3">
                    {data.technicalDefinition}
                </p>
            </div>

            <div className="bg-cyan-950/20 border border-cyan-500/10 rounded p-3">
                <h5 className="text-[10px] uppercase tracking-widest text-cyan-400 mb-1 flex items-center gap-2">
                    <Activity size={10} /> Impacto
                </h5>
                <p className="text-[10px] text-slate-400 leading-relaxed">
                    {data.algoImpact}
                </p>
            </div>
        </div>
    </div>
  );
};

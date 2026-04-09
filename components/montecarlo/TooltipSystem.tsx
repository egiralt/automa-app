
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
    algoImpact: "Define el 'N' inicial (población base) de la simulación. Es el límite superior teórico de impresiones brutas antes de aplicar factores de viralidad."
  },
  ctr: {
    title: "Click Through Rate (CTR)",
    technicalDefinition: "Porcentaje de impresiones que resultan en una visita o interacción cualificada.",
    algoImpact: "Actúa como el primer filtro de reducción del embudo. En el algoritmo, este valor decae logarítmicamente si la frecuencia de publicación supera la tolerancia de la audiencia (Fatiga)."
  },
  // --- COMPORTAMIENTO ---
  bounceRate: {
    title: "Tasa de Rebote (Bounce Rate)",
    technicalDefinition: "Porcentaje de tráfico que abandona el sitio/perfil sin realizar ninguna interacción significativa.",
    algoImpact: "Factor de descarte. Reduce el volumen de 'Usuarios Cualificados'. Se incrementa dinámicamente si la calidad del contenido cae por debajo de la media (Penalty)."
  },
  qualityRange: {
    title: "Rango de Calidad Estocástica",
    technicalDefinition: "Variabilidad intrínseca en la producción creativa. Ningún creador mantiene un estándar fijo.",
    algoImpact: "El modelo utiliza una Distribución Normal Truncada. Cada iteración selecciona un valor 'Q' aleatorio dentro de este rango. 'Q' actúa como multiplicador de conversión y buffer contra la fatiga."
  },
  // --- NEGOCIO ---
  conversionRate: {
    title: "Tasa de Conversión (CR)",
    technicalDefinition: "Probabilidad de que una visita cualificada ejecute la acción objetivo (Compra/Lead).",
    algoImpact: "Variable final del embudo. Es altamente sensible a la variable 'Calidad'. En la simulación: CR_Final = CR_Base * (Calidad_Actual / Calidad_Media)."
  },
  avgTicket: {
    title: "Ticket Promedio (AOV)",
    technicalDefinition: "Valor monetario medio de cada conversión exitosa.",
    algoImpact: "Multiplicador escalar final para calcular el 'Projected Revenue'. No afecta la probabilidad de éxito, solo la magnitud del resultado económico."
  },
  // --- CONTEXTO Y MERCADO (NUEVOS) ---
  feedCompetition: {
    title: "Nivel de Competencia (Feed Saturation)",
    technicalDefinition: "Densidad de contenido rival en el mismo horario. Métrica de saturación (1-5).",
    algoImpact: "Actúa como coeficiente de fricción. Un nivel alto (5) penaliza el CTR efectivo y reduce el Reach orgánico, simulando que el usuario 'scrollea' más rápido."
  },
  retentionRate: {
    title: "Tasa de Retención (Post-Engagement)",
    technicalDefinition: "Probabilidad de que un usuario interactúe nuevamente (Lifetime Value Signal).",
    algoImpact: "Genera un 'Loop de Retorno'. Incrementa el volumen de visitas cualificadas y estabiliza la conversión a largo plazo, reduciendo el impacto de la volatilidad."
  },
  seasonality: {
    title: "Variabilidad Estacional",
    technicalDefinition: "Multiplicador temporal de demanda (e.g., Black Friday = 1.5, Enero = 0.8).",
    algoImpact: "Aplica un escalar global a la Tasa de Conversión Final. Modifica la altura de la curva de Revenue sin necesariamente cambiar la Frecuencia Óptima."
  },
  influencerImpact: {
    title: "Amplificación por Influencers",
    technicalDefinition: "Multiplicador de alcance derivado de colaboraciones o partnerships.",
    algoImpact: "Potencia drásticamente las 'Impresiones Brutas' y aumenta la 'Volatilidad Viral' en la simulación, permitiendo picos de rendimiento más altos pero menos predecibles."
  },
  // --- ALGORITMO ---
  tolerance: {
    title: "Tolerancia de Frecuencia",
    technicalDefinition: "Resiliencia de la audiencia ante la exposición repetida. Varía por red (ej. Twitter > LinkedIn).",
    algoImpact: "Denominador en la función de penalización. Un valor alto retrasa la aparición de rendimientos decrecientes (la curva de ingresos se aplana más tarde)."
  },
  volatility: {
    title: "Volatilidad Viral (V)",
    technicalDefinition: "Desviación estándar permitida para eventos aleatorios de alto impacto (viralidad).",
    algoImpact: "Controla la amplitud de la dispersión (ruido) en el Montecarlo. Alto = Mayor probabilidad de 'Cisnes Negros' (posts de 10x rendimiento) pero mayor riesgo de flops."
  },
  decayRate: {
    title: "Tasa de Decaimiento (Decay Rate)",
    technicalDefinition: "Velocidad a la que el interés de la audiencia cae tras la saturación.",
    algoImpact: "Exponente en la función de fatiga. Si se supera la frecuencia óptima, el CTR se reduce aceleradamente según este factor."
  },
  maxPostsRange: {
    title: "Horizonte de Simulación",
    technicalDefinition: "Límite superior del eje X (Frecuencia) para el análisis.",
    algoImpact: "Define el espacio de búsqueda. Ampliarlo permite encontrar máximos locales en estrategias de alto volumen (High Frequency Posting)."
  },
  // --- VENTANAS GRÁFICAS ---
  impactHud: {
    title: "Análisis Vectorial de Impacto",
    technicalDefinition: "Correlación de Pearson entre variables de entrada y el Revenue final.",
    algoImpact: "Mide la fuerza lineal (-1 a 1). Ayuda a decidir si enfocar esfuerzos en producir MÁS (Frecuencia) o MEJOR (Calidad)."
  },
  riskHud: {
    title: "Distribución de Riesgo (Histograma)",
    technicalDefinition: "Frecuencia de resultados monetarios agrupados en buckets.",
    algoImpact: "Visualiza la varianza. Una curva ancha indica alta incertidumbre (dependencia de suerte/viralidad); una curva estrecha indica previsibilidad (modelo robusto)."
  },
  heatmapHud: {
    title: "Matriz de Eficiencia (Heatmap)",
    technicalDefinition: "Visualización 3D proyectada: Eje X (Cantidad), Eje Y (Calidad), Color (Revenue).",
    algoImpact: "Permite identificar 'Sweet Spots'. Revela si es más rentable publicar poco con calidad extrema (zona superior izquierda) o mucho con calidad media (zona media derecha)."
  },
  entropyHud: {
    title: "Entropía y Eficiencia Marginal",
    technicalDefinition: "Derivada del retorno. Muestra cuánto revenue extra genera CADA post adicional.",
    algoImpact: "Detecta el punto de inflexión donde el coste de esfuerzo supera el beneficio marginal (Ley de Rendimientos Decrecientes)."
  },
  roiHud: {
    title: "Convergencia de Retorno (ROI)",
    technicalDefinition: "Curva de tendencia central (Media Móvil) de todas las simulaciones.",
    algoImpact: "Suaviza el ruido estocástico para mostrar la tendencia subyacente. El pico de esta curva dicta la 'Frecuencia Óptima' recomendada."
  },
  marginalHud: {
    title: "Análisis Marginal vs Acumulado",
    technicalDefinition: "Comparativa entre el Revenue Total (Área Verde) y el Revenue por Unidad (Línea Roja).",
    algoImpact: "Clave económica: Se debe dejar de invertir (publicar) cuando el Ingreso Marginal (Línea Roja) iguala al Costo de Producción (que es subjetivo)."
  },
  tacticalHud: {
    title: "Protocolos Tácticos (AI)",
    technicalDefinition: "Generación de lenguaje natural basada en la interpretación de los vectores numéricos.",
    algoImpact: "Traduce la salida matemática abstracta en instrucciones accionables para un equipo de marketing humano."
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
    if (TOOLTIP_CONTENT[key]) {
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
          {/* Capa invisible para cerrar al hacer click fuera (no bloqueante visualmente) */}
          <div 
            className="fixed inset-0 z-[90] bg-transparent" 
            onClick={closeTooltip} 
          />
          <TooltipPopover 
            data={TOOLTIP_CONTENT[activeState.key]} 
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
      onClick={(e) => { 
        e.stopPropagation(); 
        // Capturamos la posición del botón al hacer click
        const rect = e.currentTarget.getBoundingClientRect();
        openTooltip(id, rect);
      }}
      className={`group/icon inline-flex items-center justify-center ml-2 p-1 rounded-full hover:bg-white/10 transition-all cursor-help ${className}`}
      aria-label="Ver explicación técnica"
    >
      <Info size={12} className="text-slate-500 group-hover/icon:text-cyan-400 transition-colors" />
    </button>
  );
};

const TooltipPopover: React.FC<{ data: TooltipData; triggerRect: DOMRect; onClose: () => void }> = ({ data, triggerRect, onClose }) => {
  
  // Lógica de posicionamiento contextual
  const POPUP_WIDTH = 400; // Ancho aproximado
  const GAP = 12; // Espacio entre botón y tooltip
  
  // Determinamos si cabe a la derecha
  const spaceOnRight = window.innerWidth - triggerRect.right;
  const alignsLeft = spaceOnRight > POPUP_WIDTH;

  const style: React.CSSProperties = {
    position: 'fixed',
    top: triggerRect.bottom + GAP,
    // Si cabe a la derecha, alineamos el borde izquierdo del tooltip con el borde izquierdo del botón.
    // Si NO cabe, alineamos el borde derecho del tooltip con el borde derecho del botón.
    left: alignsLeft ? triggerRect.left : undefined,
    right: alignsLeft ? undefined : window.innerWidth - triggerRect.right,
    zIndex: 100,
  };

  // Ajuste vertical por si se sale por abajo
  if (style.top && (style.top as number) + 300 > window.innerHeight) {
      // Si se sale por abajo, lo ponemos encima
      style.top = undefined;
      style.bottom = window.innerHeight - triggerRect.top + GAP;
  }

  return (
    <div 
        style={style}
        className="w-full max-w-md bg-[#09090b]/95 border border-white/10 rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200 group"
    >
        
        {/* Glow Effects */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2/3 h-1 bg-cyan-500/50 blur-md group-hover:bg-cyan-400/70 transition-colors"></div>
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-cyan-500/10 rounded-full blur-3xl"></div>

        {/* Header */}
        <div className="flex items-start justify-between p-5 border-b border-white/5 bg-white/5">
            <div className="flex items-center gap-3">
                <div className="p-2 rounded bg-cyan-950/30 border border-cyan-500/20 text-cyan-400">
                    <Cpu size={18} />
                </div>
                <div>
                    <h3 className="text-sm font-display font-bold text-white uppercase tracking-wider">
                        Database // Info
                    </h3>
                    <p className="text-[10px] text-cyan-500/70 font-mono uppercase">Technical Reference</p>
                </div>
            </div>
            <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors">
                <X size={18} />
            </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
            <div>
                <h4 className="text-lg font-bold text-slate-100 mb-2 font-display">{data.title}</h4>
                <div className="h-px w-10 bg-cyan-500/50 mb-4"></div>
                <p className="text-sm text-slate-300 leading-relaxed font-mono border-l-2 border-slate-700 pl-3">
                    {data.technicalDefinition}
                </p>
            </div>

            <div className="bg-cyan-950/10 border border-cyan-500/10 rounded-lg p-4">
                <h5 className="text-[10px] uppercase tracking-widest text-cyan-400 mb-2 flex items-center gap-2">
                    <Activity size={10} /> Impacto Algorítmico
                </h5>
                <p className="text-xs text-slate-400 leading-relaxed">
                    {data.algoImpact}
                </p>
            </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-black/40 border-t border-white/5 flex justify-end">
            <button 
                onClick={onClose}
                className="text-[10px] uppercase tracking-widest text-slate-500 hover:text-white transition-colors font-bold"
            >
                [ ESC ] Cerrar
            </button>
        </div>
    </div>
  );
};

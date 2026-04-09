
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { InputMetrics, NetworkConfig, Language, SimulationStats, SimulationSnapshot } from '../types';
import { Users, MousePointer2, DollarSign, Settings2, ChevronRight, ChevronDown, SplitSquareVertical, Save, RotateCcw, ArrowRightLeft, Trash2, Globe2 } from 'lucide-react';
import { InfoTrigger } from './TooltipSystem';

interface ControlPanelProps {
  metrics: InputMetrics;
  config: NetworkConfig;
  stats: SimulationStats;
  onMetricChange: (key: keyof InputMetrics, val: number) => void;
  onConfigChange: (key: keyof NetworkConfig, val: number) => void;
  accentColor: string;
  lang: Language;
}

const translations = {
  ES: {
    vars: "Variables",
    algo: "Algoritmo",
    acquisition: "Adquisición",
    audience: "Audiencia Activa",
    ctr: "CTR Histórico",
    behavior: "Comportamiento",
    bounce: "Rebote",
    quality: "Rango Calidad",
    business: "Negocio",
    conv: "Conversión",
    ticket: "Ticket Promedio",
    matrix: "Matriz de Simulación",
    tolerance: "Tolerancia Frecuencia",
    volatility: "Volatilidad",
    decay: "Decaimiento",
    range: "Rango Max Posts",
    abTitle: "MOTOR A/B TESTING",
    saveA: "GUARDAR SLOT A",
    saveB: "GUARDAR SLOT B",
    clear: "REINICIAR",
    empty: "VACÍO",
    rev: "Revenue Proyectado",
    diff: "Diferencial",
    compare: "COMPARATIVA DE VECTORES",
    bestFreq: "Frecuencia Opt.",
    context: "Contexto de Mercado",
    competition: "Competencia Feed",
    retention: "Retención (LTV)",
    season: "Estacionalidad",
    influencer: "Factor Influencer"
  },
  EN: {
    vars: "Variables",
    algo: "Algorithm",
    acquisition: "Acquisition",
    audience: "Active Audience",
    ctr: "Historical CTR",
    behavior: "Behavior",
    bounce: "Bounce Rate",
    quality: "Quality Range",
    business: "Business",
    conv: "Conversion Rate",
    ticket: "Avg Ticket",
    matrix: "Simulation Matrix",
    tolerance: "Freq. Tolerance",
    volatility: "Volatility",
    decay: "Decay Rate",
    range: "Max Posts Range",
    abTitle: "A/B TESTING ENGINE",
    saveA: "SAVE SLOT A",
    saveB: "SAVE SLOT B",
    clear: "RESET ALL",
    empty: "EMPTY",
    rev: "Projected Revenue",
    diff: "Differential",
    compare: "VECTOR COMPARISON",
    bestFreq: "Best Freq.",
    context: "Market Context",
    competition: "Feed Competition",
    retention: "Retention (LTV)",
    season: "Seasonality",
    influencer: "Influencer Factor"
  }
};

const Slider: React.FC<{
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (val: number) => void;
  color: string;
  tooltipId?: string;
  levelLabels?: string[];
}> = ({ label, value, min, max, step = 1, unit = '', onChange, color, tooltipId, levelLabels }) => (
  <div className="group mb-5">
    <div className="flex justify-between text-[10px] uppercase tracking-widest mb-1.5 text-slate-400 group-hover:text-white transition-colors font-mono font-bold">
      <div className="flex items-center">
        <span>{label}</span>
        {tooltipId && <InfoTrigger id={tooltipId} />}
      </div>
      <span style={{color}} className="glow-text">
          {levelLabels ? levelLabels[Math.min(Math.max(0, Math.floor(value) - 1), levelLabels.length-1)] : `${value}${unit}`}
      </span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(parseFloat(e.target.value))}
      className="w-full h-1 rounded-lg appearance-none cursor-pointer bg-white/10 hover:bg-white/20 transition-all"
      style={{ accentColor: color }} 
    />
  </div>
);

const DualRangeSlider: React.FC<{
  label: string;
  minVal: number;
  maxVal: number;
  min: number;
  max: number;
  step?: number;
  onChange: (min: number, max: number) => void;
  color: string;
  tooltipId?: string;
}> = ({ label, minVal, maxVal, min, max, step = 0.5, onChange, color, tooltipId }) => {
  const minRef = useRef<HTMLInputElement>(null);
  const maxRef = useRef<HTMLInputElement>(null);

  const getPercent = (value: number) => Math.round(((value - min) / (max - min)) * 100);

  return (
    <div className="group mb-5">
      <div className="flex justify-between text-[10px] uppercase tracking-widest mb-1.5 text-slate-400 group-hover:text-white transition-colors font-mono font-bold">
        <div className="flex items-center">
            <span>{label}</span>
            {tooltipId && <InfoTrigger id={tooltipId} />}
        </div>
        <span style={{color}} className="glow-text">{minVal.toFixed(1)} - {maxVal.toFixed(1)}</span>
      </div>
      
      <div className="relative w-full h-5 flex items-center">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={minVal}
          ref={minRef}
          onChange={(event) => {
            const value = Math.min(Number(event.target.value), maxVal - step);
            onChange(value, maxVal);
          }}
          className="thumb-pointer-events-auto absolute w-full z-30 opacity-0 cursor-pointer h-0 appearance-none"
          style={{ pointerEvents: 'none' }} 
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={maxVal}
          ref={maxRef}
          onChange={(event) => {
            const value = Math.max(Number(event.target.value), minVal + step);
            onChange(minVal, value);
          }}
          className="thumb-pointer-events-auto absolute w-full z-40 opacity-0 cursor-pointer h-0 appearance-none"
          style={{ pointerEvents: 'none' }}
        />

        <div className="slider relative w-full">
          <div className="slider__track absolute rounded h-1 w-full bg-white/10 z-10" />
          <div 
            className="slider__range absolute rounded h-1 z-20 opacity-80"
            style={{
                backgroundColor: color,
                left: `${getPercent(minVal)}%`,
                width: `${getPercent(maxVal) - getPercent(minVal)}%`
            }}
          />
          
          <div 
             className="absolute w-3 h-3 rounded-full bg-white z-30 -mt-[4px] shadow-[0_0_10px_rgba(255,255,255,0.5)] pointer-events-none transition-transform"
             style={{ left: `calc(${getPercent(minVal)}% - 6px)` }}
          />
          <div 
             className="absolute w-3 h-3 rounded-full bg-white z-30 -mt-[4px] shadow-[0_0_10px_rgba(255,255,255,0.5)] pointer-events-none transition-transform"
             style={{ left: `calc(${getPercent(maxVal)}% - 6px)` }}
          />
        </div>
      </div>
      
      <style>{`
        .thumb-pointer-events-auto::-webkit-slider-thumb {
          pointer-events: auto;
          -webkit-appearance: none;
          width: 20px;
          height: 20px;
          border-radius: 50%;
        }
        .thumb-pointer-events-auto::-moz-range-thumb {
          pointer-events: auto;
          width: 20px;
          height: 20px;
          border-radius: 50%;
          border: none;
        }
      `}</style>
    </div>
  );
};

const ABTestingPanel: React.FC<{
  stats: SimulationStats;
  metrics: InputMetrics;
  config: NetworkConfig;
  lang: Language;
  accentColor: string;
}> = ({ stats, metrics, config, lang, accentColor }) => {
  const [snapshotA, setSnapshotA] = useState<SimulationSnapshot | null>(null);
  const [snapshotB, setSnapshotB] = useState<SimulationSnapshot | null>(null);
  const t = translations[lang];

  const saveSnapshot = (slot: 'A' | 'B') => {
    const snapshot: SimulationSnapshot = {
      id: slot,
      timestamp: Date.now(),
      metrics: { ...metrics },
      config: { ...config },
      stats: { ...stats }
    };
    if (slot === 'A') setSnapshotA(snapshot);
    else setSnapshotB(snapshot);
  };

  const clearSnapshots = () => {
    setSnapshotA(null);
    setSnapshotB(null);
  };

  // Comparison Logic
  const comparisonData = useMemo(() => {
    if (!snapshotA || !snapshotB) return null;

    const metricsToCompare = [
      { key: 'projectedRevenue', label: t.rev, valA: snapshotA.stats.maxRevenue, valB: snapshotB.stats.maxRevenue, isCurrency: true, isMain: true },
      { key: 'bestPostCount', label: t.bestFreq, valA: snapshotA.stats.bestPostCount, valB: snapshotB.stats.bestPostCount, unit: '/wk' },
      { key: 'activeUsers', label: translations[lang].audience, valA: snapshotA.metrics.activeUsers, valB: snapshotB.metrics.activeUsers },
      { key: 'retentionRate', label: 'Retention', valA: snapshotA.metrics.retentionRate, valB: snapshotB.metrics.retentionRate, unit: '%' },
      { key: 'conversionRate', label: translations[lang].conv, valA: snapshotA.metrics.conversionRate, valB: snapshotB.metrics.conversionRate, unit: '%' },
      { key: 'avgQuality', label: translations[lang].quality, valA: (snapshotA.metrics.minQuality + snapshotA.metrics.maxQuality)/2, valB: (snapshotB.metrics.minQuality + snapshotB.metrics.maxQuality)/2 },
    ];

    return metricsToCompare.map(m => {
      const maxVal = Math.max(m.valA, m.valB);
      // Prevent division by zero
      const scale = maxVal === 0 ? 0 : 1; 
      
      return {
        ...m,
        pctA: maxVal > 0 ? (m.valA / maxVal) * 100 : 0,
        pctB: maxVal > 0 ? (m.valB / maxVal) * 100 : 0,
      };
    });

  }, [snapshotA, snapshotB, lang, t]);

  const formatVal = (val: number, isCurrency?: boolean, unit?: string) => {
     if (isCurrency) return `$${Math.round(val).toLocaleString()}`;
     return `${val % 1 === 0 ? val : val.toFixed(1)}${unit || ''}`;
  };

  return (
    <div className="h-full flex flex-col bg-black/20 border-t border-white/10">
        {/* Header */}
        <div className="px-5 py-3 border-b border-white/10 bg-white/5 flex justify-between items-center">
            <div className="flex items-center gap-2">
                 <SplitSquareVertical size={14} className="text-slate-400" />
                 <span className="text-[10px] font-display font-bold tracking-widest text-white">{t.abTitle}</span>
            </div>
            <button onClick={clearSnapshots} className="text-slate-500 hover:text-red-400 transition-colors">
                <Trash2 size={14} />
            </button>
        </div>

        {/* Slots Area */}
        <div className="p-5 grid grid-cols-2 gap-3 shrink-0">
            {/* SLOT A */}
            <div className={`relative rounded-lg border p-3 flex flex-col gap-2 transition-all ${snapshotA ? 'bg-cyan-950/30 border-cyan-500/50' : 'bg-white/5 border-white/10 border-dashed'}`}>
                <div className="flex justify-between items-center">
                    <span className={`text-[10px] font-bold tracking-wider ${snapshotA ? 'text-cyan-400' : 'text-slate-600'}`}>SLOT A</span>
                    {snapshotA && <span className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_8px_cyan]"></span>}
                </div>
                {snapshotA ? (
                    <div className="mt-1">
                        <div className="text-lg font-display font-bold text-white tracking-tight">${Math.round(snapshotA.stats.maxRevenue).toLocaleString()}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{snapshotA.stats.bestPostCount}/sem</div>
                    </div>
                ) : (
                   <div className="h-10 flex items-center justify-center text-[10px] text-slate-600 font-mono tracking-widest">{t.empty}</div>
                )}
                <button 
                    onClick={() => saveSnapshot('A')}
                    className="mt-1 w-full py-1.5 bg-white/5 hover:bg-cyan-500/20 border border-white/10 hover:border-cyan-500/50 text-[9px] text-slate-400 hover:text-cyan-300 uppercase tracking-widest transition-all rounded flex items-center justify-center gap-2"
                >
                    <Save size={10} /> {t.saveA}
                </button>
            </div>

            {/* SLOT B */}
             <div className={`relative rounded-lg border p-3 flex flex-col gap-2 transition-all ${snapshotB ? 'bg-purple-950/30 border-purple-500/50' : 'bg-white/5 border-white/10 border-dashed'}`}>
                <div className="flex justify-between items-center">
                    <span className={`text-[10px] font-bold tracking-wider ${snapshotB ? 'text-purple-400' : 'text-slate-600'}`}>SLOT B</span>
                     {snapshotB && <span className="w-2 h-2 rounded-full bg-purple-400 shadow-[0_0_8px_purple]"></span>}
                </div>
                 {snapshotB ? (
                    <div className="mt-1">
                        <div className="text-lg font-display font-bold text-white tracking-tight">${Math.round(snapshotB.stats.maxRevenue).toLocaleString()}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{snapshotB.stats.bestPostCount}/sem</div>
                    </div>
                ) : (
                   <div className="h-10 flex items-center justify-center text-[10px] text-slate-600 font-mono tracking-widest">{t.empty}</div>
                )}
                <button 
                    onClick={() => saveSnapshot('B')}
                    className="mt-1 w-full py-1.5 bg-white/5 hover:bg-purple-500/20 border border-white/10 hover:border-purple-500/50 text-[9px] text-slate-400 hover:text-purple-300 uppercase tracking-widest transition-all rounded flex items-center justify-center gap-2"
                >
                    <Save size={10} /> {t.saveB}
                </button>
            </div>
        </div>

        {/* Comparison Engine (Scrollable) */}
        <div className="flex-1 overflow-y-auto custom-scrollbar px-5 pb-5">
            {comparisonData ? (
                <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
                     <div className="flex items-center gap-2 justify-center mb-4">
                        <ArrowRightLeft size={12} className="text-slate-500" />
                        <span className="text-[9px] text-slate-500 uppercase tracking-[0.2em]">{t.compare}</span>
                     </div>
                     
                     {comparisonData.map((row, i) => (
                         <div key={row.key} className="group relative">
                             {/* Label Center */}
                             <div className="flex justify-between text-[9px] font-mono text-slate-400 uppercase mb-1 px-1">
                                 <span className={row.valA > row.valB ? 'text-cyan-400 font-bold' : ''}>{formatVal(row.valA, row.isCurrency, row.unit)}</span>
                                 <span className="font-bold text-slate-500">{row.label}</span>
                                 <span className={row.valB > row.valA ? 'text-purple-400 font-bold' : ''}>{formatVal(row.valB, row.isCurrency, row.unit)}</span>
                             </div>

                             {/* Butterfly Chart Bars */}
                             <div className="flex items-center h-2 gap-1">
                                 {/* Bar A (Right to Left) */}
                                 <div className="flex-1 flex justify-end bg-slate-800/50 rounded-l-sm overflow-hidden">
                                     <div 
                                        className={`h-full rounded-l-sm ${row.isMain ? 'bg-cyan-400 shadow-[0_0_10px_cyan]' : 'bg-cyan-600/80'} transition-all duration-700`} 
                                        style={{ width: `${row.pctA}%` }}
                                     />
                                 </div>
                                 
                                 {/* Center Axis */}
                                 <div className="w-0.5 h-full bg-white/10"></div>

                                 {/* Bar B (Left to Right) */}
                                 <div className="flex-1 flex justify-start bg-slate-800/50 rounded-r-sm overflow-hidden">
                                      <div 
                                        className={`h-full rounded-r-sm ${row.isMain ? 'bg-purple-400 shadow-[0_0_10px_purple]' : 'bg-purple-600/80'} transition-all duration-700`} 
                                        style={{ width: `${row.pctB}%` }}
                                     />
                                 </div>
                             </div>
                         </div>
                     ))}
                </div>
            ) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-700 opacity-50">
                    <SplitSquareVertical size={48} strokeWidth={1} className="mb-4" />
                    <p className="text-[10px] uppercase tracking-widest font-mono text-center px-10">Guarda dos simulaciones para activar el motor comparativo</p>
                </div>
            )}
        </div>
    </div>
  );
};


const ControlPanel: React.FC<ControlPanelProps> = ({ metrics, config, stats, onMetricChange, onConfigChange, accentColor, lang }) => {
  const [activeTab, setActiveTab] = useState<'funnel' | 'config'>('funnel');
  const t = translations[lang];

  return (
    <div className="bg-[#080808]/90 backdrop-blur-xl border-l border-white/10 h-full w-full flex flex-col shadow-2xl">
      
      {/* --- TOP HALF: CONTROLS --- */}
      <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
          {/* Tabs Header */}
          <div className="flex border-b border-white/10 bg-black/20 shrink-0">
            <button 
              onClick={() => setActiveTab('funnel')}
              className={`flex-1 py-4 text-[10px] font-display uppercase tracking-widest transition-all ${activeTab === 'funnel' ? 'bg-white/5 text-white' : 'text-slate-500 hover:text-slate-300'}`}
              style={{ borderBottom: activeTab === 'funnel' ? `2px solid ${accentColor}` : '2px solid transparent' }}
            >
              {t.vars}
            </button>
            <button 
               onClick={() => setActiveTab('config')}
               className={`flex-1 py-4 text-[10px] font-display uppercase tracking-widest transition-all ${activeTab === 'config' ? 'bg-white/5 text-white' : 'text-slate-500 hover:text-slate-300'}`}
               style={{ borderBottom: activeTab === 'config' ? `2px solid ${accentColor}` : '2px solid transparent' }}
            >
              {t.algo}
            </button>
          </div>

          {/* Scrollable Inputs */}
          <div className="flex-1 overflow-y-auto p-6 custom-scrollbar space-y-8">
            
            {activeTab === 'funnel' && (
              <>
                <div className="space-y-1">
                  <h3 className="text-[10px] text-slate-500 uppercase mb-4 flex items-center gap-2 font-bold border-b border-white/5 pb-2">
                    <Users size={12} /> {t.acquisition}
                  </h3>
                  <Slider label={t.audience} value={metrics.activeUsers} min={1000} max={100000} step={1000} onChange={(v) => onMetricChange('activeUsers', v)} color={accentColor} tooltipId="activeUsers" />
                  <Slider label={t.ctr} unit="%" value={metrics.ctr} min={0.1} max={10} step={0.1} onChange={(v) => onMetricChange('ctr', v)} color={accentColor} tooltipId="ctr" />
                </div>

                <div className="space-y-1">
                  <h3 className="text-[10px] text-slate-500 uppercase mb-4 flex items-center gap-2 font-bold border-b border-white/5 pb-2">
                    <MousePointer2 size={12} /> {t.behavior}
                  </h3>
                  <Slider label={t.bounce} unit="%" value={metrics.bounceRate} min={10} max={90} onChange={(v) => onMetricChange('bounceRate', v)} color={accentColor} tooltipId="bounceRate" />
                  <Slider label={t.retention} unit="%" value={metrics.retentionRate} min={0} max={100} step={5} onChange={(v) => onMetricChange('retentionRate', v)} color={accentColor} tooltipId="retentionRate" />
                  <DualRangeSlider 
                    label={t.quality}
                    minVal={metrics.minQuality}
                    maxVal={metrics.maxQuality}
                    min={1}
                    max={10}
                    step={0.5}
                    onChange={(min, max) => {
                        onMetricChange('minQuality', min);
                        onMetricChange('maxQuality', max);
                    }}
                    color={accentColor}
                    tooltipId="qualityRange"
                  />
                </div>

                <div className="space-y-1">
                  <h3 className="text-[10px] text-slate-500 uppercase mb-4 flex items-center gap-2 font-bold border-b border-white/5 pb-2">
                    <Globe2 size={12} /> {t.context}
                  </h3>
                  <Slider 
                      label={t.competition} 
                      value={metrics.feedCompetition} 
                      min={1} max={5} step={1} 
                      onChange={(v) => onMetricChange('feedCompetition', v)} 
                      color={accentColor} 
                      tooltipId="feedCompetition" 
                      levelLabels={['Baja', 'Normal', 'Alta', 'Muy Alta', 'Saturada']}
                  />
                  <Slider label={t.influencer} value={metrics.influencerImpact} min={1.0} max={3.0} step={0.1} unit="x" onChange={(v) => onMetricChange('influencerImpact', v)} color={accentColor} tooltipId="influencerImpact" />
                  <Slider label={t.season} value={metrics.seasonality} min={0.8} max={1.5} step={0.1} unit="x" onChange={(v) => onMetricChange('seasonality', v)} color={accentColor} tooltipId="seasonality" />
                </div>

                <div className="space-y-1">
                  <h3 className="text-[10px] text-slate-500 uppercase mb-4 flex items-center gap-2 font-bold border-b border-white/5 pb-2">
                    <DollarSign size={12} /> {t.business}
                  </h3>
                  <Slider label={t.conv} unit="%" value={metrics.conversionRate} min={0.1} max={10} step={0.1} onChange={(v) => onMetricChange('conversionRate', v)} color={accentColor} tooltipId="conversionRate" />
                  <Slider label={t.ticket} unit="$" value={metrics.averageTicket} min={5} max={500} step={5} onChange={(v) => onMetricChange('averageTicket', v)} color={accentColor} tooltipId="avgTicket" />
                </div>
              </>
            )}

            {activeTab === 'config' && (
              <div className="space-y-1">
                 <h3 className="text-[10px] text-slate-500 uppercase mb-4 flex items-center gap-2 font-bold border-b border-white/5 pb-2">
                    <Settings2 size={12} /> {t.matrix}
                  </h3>
                  <Slider label={t.tolerance} value={config.frequencyTolerance} min={0.5} max={5.0} step={0.1} onChange={(v) => onConfigChange('frequencyTolerance', v)} color={accentColor} tooltipId="tolerance" />
                  <Slider label={t.volatility} value={config.viralityVolatility} min={0.1} max={2.0} step={0.1} onChange={(v) => onConfigChange('viralityVolatility', v)} color={accentColor} tooltipId="volatility" />
                  <Slider label={t.decay} value={config.decayRate} min={0.01} max={1.0} step={0.01} onChange={(v) => onConfigChange('decayRate', v)} color={accentColor} tooltipId="decayRate" />
                  <Slider label={t.range} value={config.maxPostsRange} min={10} max={100} step={5} onChange={(v) => onConfigChange('maxPostsRange', v)} color={accentColor} tooltipId="maxPostsRange" />
              </div>
            )}
          </div>
      </div>

      {/* --- BOTTOM HALF: A/B TESTING --- */}
      <div className="h-[42%] shrink-0">
         <ABTestingPanel 
            metrics={metrics} 
            config={config} 
            stats={stats} 
            lang={lang} 
            accentColor={accentColor} 
        />
      </div>
    </div>
  );
};

export default ControlPanel;

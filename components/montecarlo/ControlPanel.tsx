
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { InputMetrics, NetworkConfig, Language, SimulationStats, SimulationSnapshot, Campaign } from '../../types';
import { Users, MousePointer2, DollarSign, Settings2, ChevronRight, ChevronDown, SplitSquareVertical, Save, RotateCcw, ArrowRightLeft, Trash2, Globe2, Briefcase, Maximize2, X } from 'lucide-react';
import { InfoTrigger } from './TooltipSystem';

interface ControlPanelProps {
  metrics: InputMetrics;
  config: NetworkConfig;
  stats: SimulationStats;
  campaigns: Campaign[];
  selectedCampaignId: string | null;
  onSelectCampaign: (campaignId: string) => void;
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
    influencer: "Factor Influencer",
    selectCampaign: "Seleccionar Campaña"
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
    influencer: "Influencer Factor",
    selectCampaign: "Select Campaign"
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
  const [isExpanded, setIsExpanded] = useState(false);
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

  // Reusable content components for consistent UI between sidebar and modal
  const renderSlotCard = (slot: 'A' | 'B', snapshot: SimulationSnapshot | null, expandedMode = false) => {
      const isA = slot === 'A';
      const colorClass = isA ? 'cyan' : 'purple';
      const borderColor = isA ? 'border-cyan-500/50' : 'border-purple-500/50';
      const bgColor = isA ? 'bg-cyan-950/30' : 'bg-purple-950/30';
      const textColor = isA ? 'text-cyan-400' : 'text-purple-400';
      const hoverBg = isA ? 'hover:bg-cyan-500/20' : 'hover:bg-purple-500/20';
      const hoverBorder = isA ? 'hover:border-cyan-500/50' : 'hover:border-purple-500/50';
      const hoverText = isA ? 'hover:text-cyan-300' : 'hover:text-purple-300';

      return (
        <div className={`relative rounded-lg border p-3 flex flex-col gap-2 transition-all h-full ${snapshot ? `${bgColor} ${borderColor}` : 'bg-white/5 border-white/10 border-dashed'}`}>
            <div className="flex justify-between items-center">
                <span className={`font-bold tracking-wider font-mono ${expandedMode ? 'text-sm' : 'text-[10px]'} ${snapshot ? textColor : 'text-slate-600'}`}>SLOT {slot}</span>
                {snapshot && <span className={`w-2 h-2 rounded-full bg-${colorClass}-400 shadow-[0_0_8px_${colorClass}]`}></span>}
            </div>
            {snapshot ? (
                <div className="mt-auto">
                    <div className={`${expandedMode ? 'text-3xl' : 'text-lg'} font-display font-bold text-white tracking-tight`}>
                        ${Math.round(snapshot.stats.maxRevenue).toLocaleString()}
                    </div>
                    <div className={`${expandedMode ? 'text-xs' : 'text-[10px]'} text-slate-400 font-mono`}>
                        {snapshot.stats.bestPostCount}/sem • Qual: {((snapshot.metrics.minQuality + snapshot.metrics.maxQuality)/2).toFixed(1)}
                    </div>
                </div>
            ) : (
                <div className={`flex items-center justify-center text-slate-600 font-mono tracking-widest ${expandedMode ? 'h-32 text-sm' : 'h-10 text-[10px]'}`}>{t.empty}</div>
            )}
            <button 
                onClick={() => saveSnapshot(slot)}
                className={`mt-2 w-full py-1.5 bg-white/5 border border-white/10 text-slate-400 uppercase tracking-widest transition-all rounded flex items-center justify-center gap-2 ${hoverBg} ${hoverBorder} ${hoverText} ${expandedMode ? 'text-xs' : 'text-[9px]'}`}
            >
                <Save size={expandedMode ? 14 : 10} /> {slot === 'A' ? t.saveA : t.saveB}
            </button>
        </div>
      );
  };

  const renderComparison = (expandedMode = false) => {
      if (!comparisonData) {
          return (
            <div className="h-full flex flex-col items-center justify-center text-slate-700 opacity-50">
                <SplitSquareVertical size={expandedMode ? 64 : 48} strokeWidth={1} className="mb-4" />
                <p className={`${expandedMode ? 'text-xs' : 'text-[10px]'} uppercase tracking-widest font-mono text-center px-10`}>Guarda dos simulaciones para activar el motor comparativo</p>
            </div>
          );
      }

      return (
        <div className={`space-y-6 animate-in slide-in-from-bottom-4 duration-500 ${expandedMode ? 'max-w-4xl mx-auto' : ''}`}>
            <div className="flex items-center gap-2 justify-center mb-4">
                <ArrowRightLeft size={12} className="text-slate-500" />
                <span className={`${expandedMode ? 'text-xs' : 'text-[9px]'} text-slate-500 uppercase tracking-[0.2em]`}>{t.compare}</span>
            </div>
            
            {comparisonData.map((row, i) => (
                <div key={row.key} className="group relative">
                    {/* Label Center */}
                    <div className={`flex justify-between font-mono text-slate-400 uppercase mb-1 px-1 ${expandedMode ? 'text-xs' : 'text-[9px]'}`}>
                        <span className={row.valA > row.valB ? 'text-cyan-400 font-bold' : ''}>{formatVal(row.valA, row.isCurrency, row.unit)}</span>
                        <span className="font-bold text-slate-500">{row.label}</span>
                        <span className={row.valB > row.valA ? 'text-purple-400 font-bold' : ''}>{formatVal(row.valB, row.isCurrency, row.unit)}</span>
                    </div>

                    {/* Butterfly Chart Bars */}
                    <div className={`flex items-center gap-1 ${expandedMode ? 'h-4' : 'h-2'}`}>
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
      );
  };

  // Expanded Modal View (PORTAL)
  if (isExpanded) {
      return createPortal(
        <div className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in duration-200 font-mono">
            <div className="w-full max-w-5xl h-[85vh] bg-[#09090b] border border-white/10 rounded-xl shadow-2xl flex flex-col overflow-hidden">
                {/* Expanded Header */}
                <div className="px-6 py-4 border-b border-white/10 bg-white/5 flex justify-between items-center shrink-0">
                    <div className="flex items-center gap-3">
                        <SplitSquareVertical size={20} className="text-emerald-400" />
                        <span className="text-lg font-display font-bold tracking-widest text-white">{t.abTitle}</span>
                    </div>
                    <div className="flex items-center gap-4">
                        <button onClick={clearSnapshots} className="flex items-center gap-2 px-4 py-2 rounded bg-red-900/20 border border-red-500/30 text-red-400 hover:text-white hover:bg-red-500/30 transition-colors text-xs font-bold uppercase tracking-wider">
                            <Trash2 size={14} /> {t.clear}
                        </button>
                        <button onClick={() => setIsExpanded(false)} className="p-2 rounded-full hover:bg-white/10 text-slate-400 hover:text-white transition-colors">
                            <X size={24} />
                        </button>
                    </div>
                </div>

                {/* Expanded Content */}
                <div className="flex-1 p-8 overflow-y-auto custom-scrollbar bg-gradient-to-b from-black to-[#050505]">
                    
                    {/* Top Row: Slots Side by Side */}
                    <div className="grid grid-cols-2 gap-8 shrink-0 mb-8">
                        {/* Slot A */}
                        <div className="h-48">
                            {renderSlotCard('A', snapshotA, true)}
                        </div>

                        {/* Slot B */}
                        <div className="h-48">
                            {renderSlotCard('B', snapshotB, true)}
                        </div>
                    </div>

                    {/* Bottom Row: Comparison Engine */}
                    <div className="bg-slate-900/20 border border-white/5 rounded-xl p-6 min-h-[300px]">
                        {renderComparison(true)}
                    </div>
                </div>
            </div>
        </div>,
        document.body
      );
  }

  // Sidebar View
  // KEY CHANGE: Added cyber-glass here to maintain the specific look requested
  return (
    <div className="h-full flex flex-col bg-black/20 border-t border-white/10 relative">
        {/* Header with Expand Button */}
        <div className="px-5 py-3 border-b border-white/10 bg-white/5 flex justify-between items-center shrink-0">
            <div className="flex items-center gap-2">
                 <SplitSquareVertical size={14} className="text-slate-400" />
                 <span className="text-[10px] font-display font-bold tracking-widest text-white">{t.abTitle}</span>
            </div>
            <div className="flex items-center gap-2">
                <button onClick={() => setIsExpanded(true)} className="text-slate-500 hover:text-emerald-400 transition-colors" title="Expandir">
                    <Maximize2 size={14} />
                </button>
                <button onClick={clearSnapshots} className="text-slate-500 hover:text-red-400 transition-colors">
                    <Trash2 size={14} />
                </button>
            </div>
        </div>

        {/* Slots Area */}
        <div className="p-5 grid grid-cols-2 gap-3 shrink-0">
            <div className="h-32">
                {renderSlotCard('A', snapshotA)}
            </div>
            <div className="h-32">
                {renderSlotCard('B', snapshotB)}
            </div>
        </div>

        {/* Comparison Engine (Scrollable) */}
        <div className="flex-1 overflow-y-auto custom-scrollbar px-5 pb-5">
            {renderComparison()}
        </div>
    </div>
  );
};

const ControlPanel: React.FC<ControlPanelProps> = ({ 
    metrics, 
    config, 
    stats, 
    campaigns, 
    selectedCampaignId, 
    onSelectCampaign, 
    onMetricChange, 
    onConfigChange, 
    accentColor, 
    lang 
}) => {
  const [activeTab, setActiveTab] = useState<'funnel' | 'config'>('funnel');
  const t = translations[lang];

  return (
    <div className="cyber-glass h-full w-full flex flex-col shadow-2xl">
      
      {/* --- CAMPAIGN SELECTOR (Top fixed) --- */}
      <div className="p-4 border-b border-white/10 bg-white/[0.02] shrink-0">
          <div className="flex items-center gap-2 mb-2 text-[10px] text-slate-400 uppercase font-bold tracking-widest font-mono">
              <Briefcase size={12} /> {t.selectCampaign}
          </div>
          <div className="relative">
              <select 
                  value={selectedCampaignId || ''}
                  onChange={(e) => onSelectCampaign(e.target.value)}
                  className="cyber-input w-full appearance-none cursor-pointer hover:border-emerald-500/50 transition-colors py-2.5 pl-3 pr-8 text-xs uppercase tracking-wide text-emerald-400 font-bold shadow-[0_0_15px_rgba(16,185,129,0.1)]"
                  style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
              >
                  <option value="" disabled>-- SELECCIONAR CAMPAÑA ACTIVA --</option>
                  {campaigns.map(campaign => (
                      <option key={campaign.documentId} value={campaign.documentId}>
                          {campaign.name} ({campaign.status})
                      </option>
                  ))}
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-emerald-500 pointer-events-none" />
          </div>
      </div>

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

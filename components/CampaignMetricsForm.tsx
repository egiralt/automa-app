
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { CampaignMetrics } from '../types';
import { Users, MousePointer2, Globe2, DollarSign, Save, Lock, Edit3 } from 'lucide-react';
import { InfoTrigger } from './TooltipSystem';

interface CampaignMetricsFormProps {
    metrics: CampaignMetrics;
    onSave: (updatedMetrics: CampaignMetrics) => void;
    isReadOnly?: boolean;
}

// --- REUSABLE SLIDER COMPONENTS ---

const Slider: React.FC<{
    label: string;
    value: number;
    min: number;
    max: number;
    step?: number;
    unit?: string;
    onChange: (val: number) => void;
    color: string;
    levelLabels?: string[];
    disabled?: boolean;
    tooltipId?: string;
}> = ({ label, value, min, max, step = 1, unit = '', onChange, color, levelLabels, disabled, tooltipId }) => (
    <div className={`group mb-6 ${disabled ? 'opacity-70' : ''}`}>
        <div className="flex justify-between text-[10px] uppercase tracking-widest mb-2 text-slate-400 font-mono font-bold">
            <div className="flex items-center">
                <span>{label}</span>
                {tooltipId && <InfoTrigger id={tooltipId} />}
            </div>
            <span style={{ color: disabled ? '#94a3b8' : color }} className="glow-text">
                {levelLabels ? levelLabels[Math.min(Math.max(0, Math.floor(value) - 1), levelLabels.length - 1)] : `${value}${unit}`}
            </span>
        </div>
        <div className="relative h-6 flex items-center">
            <input
                type="range"
                min={min}
                max={max}
                step={step}
                value={value}
                onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    // Robust clamping instead of early return
                    const clamped = Math.max(min, Math.min(max, val));
                    onChange(clamped);
                }}
                disabled={disabled}
                className="absolute w-full h-full rounded-lg appearance-none cursor-pointer bg-transparent z-20 focus:outline-none"
                style={{ accentColor: disabled ? '#475569' : color }}
            />
            {/* Custom Track Background */}
            <div className="absolute w-full h-1 bg-white/10 rounded z-10 pointer-events-none overflow-hidden top-1/2 -translate-y-1/2">
                 <div 
                    className="h-full" 
                    style={{ 
                        width: `${((value - min) / (max - min)) * 100}%`,
                        backgroundColor: disabled ? '#475569' : color,
                        opacity: 0.5
                    }} 
                 />
            </div>
        </div>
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
    disabled?: boolean;
    tooltipId?: string;
}> = ({ label, minVal, maxVal, min, max, step = 0.5, onChange, color, disabled, tooltipId }) => {
    const minValRef = useRef(minVal);
    const maxValRef = useRef(maxVal);
    
    // Convert value to percentage
    const getPercent = useCallback(
        (value: number) => Math.round(((value - min) / (max - min)) * 100),
        [min, max]
    );

    return (
        <div className={`group mb-6 ${disabled ? 'opacity-70' : ''}`}>
            {/* Label Row */}
            <div className="flex justify-between text-[10px] uppercase tracking-widest mb-2 text-slate-400 font-mono font-bold">
                <div className="flex items-center">
                    <span>{label}</span>
                    {tooltipId && <InfoTrigger id={tooltipId} />}
                </div>
                <span style={{ color: disabled ? '#94a3b8' : color }} className="glow-text">
                    {minVal.toFixed(1)} - {maxVal.toFixed(1)}
                </span>
            </div>

            {/* Slider Container */}
            <div className="relative w-full h-6 flex items-center">
                {/* Invisible Input Min - Handles Interaction */}
                {/* Z-INDEX 40: Put MIN on top so it captures clicks. pointer-events:none ensures transparency for Max thumb if not overlapping. */}
                <input
                    type="range"
                    min={min}
                    max={max}
                    step={step}
                    value={minVal}
                    disabled={disabled}
                    onChange={(event) => {
                        const value = Math.min(Number(event.target.value), maxVal - step);
                        const clamped = Math.max(min, value);
                        onChange(clamped, maxVal);
                        minValRef.current = clamped;
                    }}
                    className="thumb-pointer-events-auto absolute w-full h-full z-40 opacity-0 cursor-pointer appearance-none"
                    style={{ pointerEvents: 'none' }}
                />
                
                {/* Invisible Input Max - Handles Interaction */}
                {/* Z-INDEX 30: Below Min. Since Max is usually to the right, Min (left) won't block it. */}
                <input
                    type="range"
                    min={min}
                    max={max}
                    step={step}
                    value={maxVal}
                    disabled={disabled}
                    onChange={(event) => {
                        const value = Math.max(Number(event.target.value), minVal + step);
                        const clamped = Math.min(max, value);
                        onChange(minVal, clamped);
                        maxValRef.current = clamped;
                    }}
                    className="thumb-pointer-events-auto absolute w-full h-full z-30 opacity-0 cursor-pointer appearance-none"
                    style={{ pointerEvents: 'none' }}
                />

                {/* Visual Elements (Non-interactive) */}
                <div className="slider relative w-full h-full">
                    <div className="slider__track absolute h-1 w-full bg-white/10 rounded z-10 top-1/2 -translate-y-1/2" />
                    <div
                        className="slider__range absolute h-1 z-20 rounded opacity-80 top-1/2 -translate-y-1/2"
                        style={{ 
                            backgroundColor: disabled ? '#475569' : color,
                            left: `${getPercent(minVal)}%`,
                            width: `${getPercent(maxVal) - getPercent(minVal)}%`
                        }}
                    />
                    <div
                        className="absolute w-4 h-4 rounded-full bg-white z-30 top-1/2 -translate-y-1/2 -ml-2 shadow-[0_0_10px_rgba(255,255,255,0.5)] pointer-events-none transition-transform"
                        style={{ left: `${getPercent(minVal)}%` }}
                    />
                    <div
                        className="absolute w-4 h-4 rounded-full bg-white z-30 top-1/2 -translate-y-1/2 -ml-2 shadow-[0_0_10px_rgba(255,255,255,0.5)] pointer-events-none transition-transform"
                        style={{ left: `${getPercent(maxVal)}%` }}
                    />
                </div>
            </div>

            {/* Scoped Styles for Interaction Layers */}
            <style>{`
                .thumb-pointer-events-auto::-webkit-slider-thumb {
                    pointer-events: auto;
                    -webkit-appearance: none;
                    width: 24px; /* Larger hit area for easier dragging */
                    height: 24px;
                    border-radius: 50%;
                    cursor: pointer;
                }
                .thumb-pointer-events-auto::-moz-range-thumb {
                    pointer-events: auto;
                    width: 24px;
                    height: 24px;
                    border-radius: 50%;
                    border: none;
                    cursor: pointer;
                }
            `}</style>
        </div>
    );
};

const CampaignMetricsForm: React.FC<CampaignMetricsFormProps> = ({ metrics, onSave, isReadOnly = false }) => {
    const [localMetrics, setLocalMetrics] = useState<CampaignMetrics>(metrics);
    const [isSaving, setIsSaving] = useState(false);
    const [hasChanges, setHasChanges] = useState(false);

    // Sync with props when they change (e.g. initial load from API)
    useEffect(() => {
        setLocalMetrics(metrics);
        setHasChanges(false);
    }, [metrics]);

    const handleMetricChange = (updates: Partial<CampaignMetrics>) => {
        if (isReadOnly) return;
        setLocalMetrics(prev => {
            const newState = { ...prev, ...updates };
            setHasChanges(true);
            return newState;
        });
    };

    const handleSave = async () => {
        if (isReadOnly) return;
        setIsSaving(true);
        try {
            await onSave(localMetrics);
            setHasChanges(false);
        } catch (e) {
            console.error(e);
        } finally {
            setIsSaving(false);
        }
    };

    const accentColor = "#10b981"; // Emerald

    return (
        <div className="bg-slate-900/50 p-6 rounded-xl border border-slate-700/50 relative overflow-hidden">
            {/* Mode Indicator */}
            <div className={`absolute top-0 right-0 px-3 py-1 text-[10px] font-bold uppercase tracking-widest rounded-bl-xl ${isReadOnly ? 'bg-slate-700 text-slate-400' : 'bg-emerald-500/20 text-emerald-400 border-l border-b border-emerald-500/30'}`}>
                {isReadOnly ? (
                    <div className="flex items-center gap-1"><Lock size={10} /> Solo Lectura</div>
                ) : (
                    <div className="flex items-center gap-1"><Edit3 size={10} /> Modo Edición</div>
                )}
            </div>

            <div className="mb-8 pb-4 border-b border-white/10">
                <h3 className="text-xl font-bold text-white font-display">Variables de Simulación</h3>
                <p className="text-sm text-slate-400 mt-1 max-w-2xl">
                    Ajusta los parámetros base para calibrar el motor de predicción. Estos valores afectarán las proyecciones de ROI y alcance en el Dashboard de Simulación.
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                {/* Column 1 */}
                <div className="space-y-10">
                    {/* Acquisition */}
                    <div className="bg-white/[0.02] p-5 rounded-lg border border-white/5">
                        <h4 className="text-[10px] text-emerald-400 uppercase mb-6 flex items-center gap-2 font-bold border-b border-white/5 pb-2 tracking-widest">
                            <Users size={14} /> Adquisición
                        </h4>
                        <Slider 
                            disabled={isReadOnly} 
                            label="Audiencia Potencial" 
                            value={localMetrics.activeUsers} 
                            min={1000} 
                            max={100000} 
                            step={1000} 
                            onChange={(v) => handleMetricChange({ activeUsers: v })} 
                            color={accentColor} 
                            tooltipId="activeUsers" 
                        />
                        <Slider 
                            disabled={isReadOnly} 
                            label="CTR Histórico" 
                            unit="%" 
                            value={localMetrics.historicalCtr} 
                            min={0.1} 
                            max={10} 
                            step={0.1} 
                            onChange={(v) => handleMetricChange({ historicalCtr: v })} 
                            color={accentColor} 
                            tooltipId="historicalCtr" 
                        />
                    </div>

                    {/* Behavior */}
                    <div className="bg-white/[0.02] p-5 rounded-lg border border-white/5">
                        <h4 className="text-[10px] text-emerald-400 uppercase mb-6 flex items-center gap-2 font-bold border-b border-white/5 pb-2 tracking-widest">
                            <MousePointer2 size={14} /> Comportamiento
                        </h4>
                        <Slider 
                            disabled={isReadOnly} 
                            label="Tasa de Rebote" 
                            unit="%" 
                            value={localMetrics.bounceRate} 
                            min={10} 
                            max={90} 
                            onChange={(v) => handleMetricChange({ bounceRate: v })} 
                            color={accentColor} 
                            tooltipId="bounceRate" 
                        />
                        <Slider 
                            disabled={isReadOnly} 
                            label="Retención (LTV)" 
                            unit="%" 
                            value={localMetrics.retentionRate} 
                            min={0} 
                            max={100} 
                            step={5} 
                            onChange={(v) => handleMetricChange({ retentionRate: v })} 
                            color={accentColor} 
                            tooltipId="retentionRate" 
                        />
                        <DualRangeSlider
                            disabled={isReadOnly}
                            label="Rango de Calidad de Contenido"
                            minVal={localMetrics.contentQualityMin}
                            maxVal={localMetrics.contentQualityMax}
                            min={1}
                            max={10}
                            step={0.5}
                            onChange={(min, max) => {
                                handleMetricChange({
                                    contentQualityMin: min,
                                    contentQualityMax: max
                                });
                            }}
                            color={accentColor}
                            tooltipId="qualityRange"
                        />
                    </div>
                </div>

                {/* Column 2 */}
                <div className="space-y-10">
                    {/* Context */}
                    <div className="bg-white/[0.02] p-5 rounded-lg border border-white/5">
                        <h4 className="text-[10px] text-emerald-400 uppercase mb-6 flex items-center gap-2 font-bold border-b border-white/5 pb-2 tracking-widest">
                            <Globe2 size={14} /> Contexto de Mercado
                        </h4>
                        <Slider
                            disabled={isReadOnly}
                            label="Competencia en Feed"
                            value={localMetrics.feedCompetition}
                            min={1} max={5} step={1}
                            onChange={(v) => handleMetricChange({ feedCompetition: v })}
                            color={accentColor}
                            levelLabels={['Baja', 'Normal', 'Alta', 'Muy Alta', 'Saturada']}
                            tooltipId="feedCompetition"
                        />
                        <Slider 
                            disabled={isReadOnly} 
                            label="Factor Influencer" 
                            value={localMetrics.influencerImpact} 
                            min={1.0} max={3.0} step={0.1} unit="x" 
                            onChange={(v) => handleMetricChange({ influencerImpact: v })} 
                            color={accentColor} 
                            tooltipId="influencerImpact" 
                        />
                        <Slider 
                            disabled={isReadOnly} 
                            label="Estacionalidad" 
                            value={localMetrics.seasonalityFactor} 
                            min={0.8} max={1.5} step={0.1} unit="x" 
                            onChange={(v) => handleMetricChange({ seasonalityFactor: v })} 
                            color={accentColor} 
                            tooltipId="seasonalityFactor" 
                        />
                    </div>

                    {/* Business */}
                    <div className="bg-white/[0.02] p-5 rounded-lg border border-white/5">
                        <h4 className="text-[10px] text-emerald-400 uppercase mb-6 flex items-center gap-2 font-bold border-b border-white/5 pb-2 tracking-widest">
                            <DollarSign size={14} /> Negocio
                        </h4>
                        <Slider 
                            disabled={isReadOnly} 
                            label="Tasa de Conversión" 
                            unit="%" 
                            value={localMetrics.conversionRate} 
                            min={0.1} max={10} step={0.1} 
                            onChange={(v) => handleMetricChange({ conversionRate: v })} 
                            color={accentColor} 
                            tooltipId="conversionRate" 
                        />
                        <Slider 
                            disabled={isReadOnly} 
                            label="Ticket Promedio" 
                            unit="$" 
                            value={localMetrics.averageTicket} 
                            min={5} max={500} step={5} 
                            onChange={(v) => handleMetricChange({ averageTicket: v })} 
                            color={accentColor} 
                            tooltipId="averageTicket" 
                        />
                    </div>
                </div>
            </div>
            
            {/* Bottom Save Bar - ALWAYS VISIBLE */}
            <div className="mt-8 pt-6 border-t border-white/10 flex justify-end sticky bottom-0 bg-[#0f172a] p-4 -mx-6 -mb-6 z-50 border-t-slate-700/50">
                 <button
                    onClick={handleSave}
                    disabled={isSaving || isReadOnly || !hasChanges}
                    className={`flex items-center gap-2 px-8 py-3 rounded-lg font-bold text-sm uppercase tracking-widest transition-all border ${
                        isReadOnly 
                            ? 'bg-slate-800 text-slate-500 cursor-not-allowed border-slate-700 opacity-50' 
                            : hasChanges
                                ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-[0_0_30px_rgba(16,185,129,0.5)] border-emerald-500/50 transform hover:scale-105 shadow-lg'
                                : 'bg-slate-800 text-slate-500 cursor-not-allowed border-slate-700 opacity-50'
                    }`}
                >
                    <Save size={18} />
                    {isReadOnly ? "Solo Lectura" : (isSaving ? "Guardando..." : "Guardar Cambios")}
                </button>
            </div>
        </div>
    );
};

export default CampaignMetricsForm;

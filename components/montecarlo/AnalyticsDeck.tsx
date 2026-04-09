
import React, { useMemo, useEffect, useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, BarChart, Bar, Cell, LineChart, Line, ComposedChart, Legend } from 'recharts';
import { SimulationStats, SimulationDataPoint, InputMetrics, NetworkConfig, Language, SocialNetwork } from '../../types';
import { TrendingUp, AlertTriangle, Activity, Gauge, Grid3X3, Crosshair, Layers } from 'lucide-react';
import HudPanel from './HudPanel';
import { getFullDashboardInsights, DashboardInsights, DeepSimulationContext } from '../../services/montecarlo/geminiService';
import ReactMarkdown from 'react-markdown';

interface AnalyticsDeckProps {
  stats: SimulationStats;
  dataPoints: SimulationDataPoint[];
  metrics: InputMetrics;
  config: NetworkConfig;
  accentColor: string;
  lang: Language;
  simulationStatus: string;
  selectedNetwork: SocialNetwork;
  containerWidth: number;
  containerHeight: number;
  onAiUsage: (tokens: number, calls: number) => void;
}

const translations = {
  ES: {
    impact: "Vector de Impacto (Correlación)",
    risk: "Distribución de Riesgo",
    entropy: "Fatiga / Eficiencia Marginal",
    heatmap: "Eficiencia (Calidad/Cant)",
    roi: "Convergencia / ROI",
    tactical: "Protocolo Táctico",
    marginal: "Análisis Marginal (Diario vs Acum.)",
    freq: "Frecuencia",
    quality: "Calidad",
    viral: "Viralidad",
    bounce: "Rebote",
    fatigue: "Fatiga",
    eff: "Efic.",
    posts: "Posts",
    awaiting: "ESPERANDO FLUJO DE DATOS",
    optimal: "OPTIMO",
    revTotal: "Rev. Acumulado",
    revUnit: "Rev. Por Post (Marginal)"
  },
  EN: {
    impact: "Impact Vectors (Correlation)",
    risk: "Risk Distribution",
    entropy: "Fatigue / Marginal Efficiency",
    heatmap: "Efficiency (Qual/Qty)",
    roi: "Convergence / ROI",
    tactical: "Tactical Protocol",
    marginal: "Marginal Analysis (Daily vs Cum.)",
    freq: "Frequency",
    quality: "Quality",
    viral: "Virality",
    bounce: "Bounce",
    fatigue: "Fatigue",
    eff: "Eff.",
    posts: "Posts",
    awaiting: "AWAITING DATA STREAM",
    optimal: "OPTIMAL",
    revTotal: "Cum. Revenue",
    revUnit: "Rev. Per Post (Marginal)"
  }
};

// Helper for Pearson Correlation
const calculateCorrelation = (data: SimulationDataPoint[], key: keyof SimulationDataPoint) => {
    if (data.length < 2) return 0;
    const n = data.length;
    let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0, sumY2 = 0;

    for (let i = 0; i < n; i++) {
        const x = data[i][key];
        const y = data[i].projectedRevenue;
        sumX += x;
        sumY += y;
        sumXY += x * y;
        sumX2 += x * x;
        sumY2 += y * y;
    }

    const numerator = (n * sumXY) - (sumX * sumY);
    const denominator = Math.sqrt(((n * sumX2) - (sumX * sumX)) * ((n * sumY2) - (sumY * sumY)));
    
    return denominator === 0 ? 0 : numerator / denominator;
};

const AnalyticsDeck: React.FC<AnalyticsDeckProps> = ({ 
    stats, 
    dataPoints, 
    metrics, 
    config, 
    accentColor, 
    lang, 
    simulationStatus,
    selectedNetwork,
    containerWidth,
    containerHeight,
    onAiUsage
}) => {
  const t = translations[lang];
  
  const [insights, setInsights] = useState<DashboardInsights>({
      impactAnalysis: '', 
      riskAnalysis: '', 
      heatmapAnalysis: '', 
      entropyAnalysis: '', 
      tacticalActions: ''
  });
  
  const [loadingInsights, setLoadingInsights] = useState(false);
  const [hasFetched, setHasFetched] = useState(false);

  // --- DATA PREPARATION ---

  const roiData = useMemo(() => {
    return Object.keys(stats.aggregatedData)
      .map(key => ({
        posts: parseInt(key),
        avgRevenue: stats.aggregatedData[parseInt(key)].avg
      }))
      .sort((a, b) => a.posts - b.posts);
  }, [stats.aggregatedData]);

  // --- Marginal Analysis Data (New Chart) ---
  const marginalData = useMemo(() => {
    const keys = Object.keys(stats.aggregatedData).map(Number).sort((a,b) => a-b);
    
    // Filter keys to only go up to the optimal frequency (bestPostCount)
    // User requirement: "El eje X SOLO debe llegar hasta la cantidad de posts que generó la simulación como frecuencia óptima"
    const limit = stats.bestPostCount > 0 ? stats.bestPostCount : config.maxPostsRange;
    const filteredKeys = keys.filter(k => k <= limit);

    return filteredKeys.map(posts => {
      const total = stats.aggregatedData[posts].avg;
      // Unit Revenue (Revenue per Post)
      const unit = posts > 0 ? total / posts : 0;
      return {
        posts,
        totalRevenue: total,
        unitRevenue: unit
      };
    });
  }, [stats.aggregatedData, stats.bestPostCount, config.maxPostsRange]);

  const riskData = useMemo(() => {
    if (dataPoints.length < 10) return [];
    const sortedRevenue = dataPoints.map(p => p.projectedRevenue).sort((a, b) => a - b);
    const min = sortedRevenue[0];
    const max = sortedRevenue[sortedRevenue.length - 1];
    const range = max - min;
    const bucketCount = 20;
    const bucketSize = range / bucketCount;
    
    const buckets = Array.from({ length: bucketCount }, (_, i) => ({
      rangeStart: min + (i * bucketSize),
      count: 0,
      label: `$${Math.round((min + i * bucketSize)/1000)}k`
    }));

    sortedRevenue.forEach(val => {
      const bucketIndex = Math.min(Math.floor((val - min) / bucketSize), bucketCount - 1);
      buckets[bucketIndex].count++;
    });
    return buckets;
  }, [dataPoints]);

  // --- Impact Vectors (Correlation) ---
  const impactData = useMemo(() => {
    if (dataPoints.length < 50) return [];

    const corrFreq = calculateCorrelation(dataPoints, 'postsPerWeek');
    const corrQual = calculateCorrelation(dataPoints, 'usedQuality');
    const corrViral = calculateCorrelation(dataPoints, 'viralityFactor');

    // Normalize for visualization (sum of abs values = 100%)
    const totalAbs = Math.abs(corrFreq) + Math.abs(corrQual) + Math.abs(corrViral);
    const scale = totalAbs > 0 ? 100 / totalAbs : 0;

    return [
        { 
            name: t.freq, 
            raw: corrFreq, 
            value: Math.abs(corrFreq * scale), 
            type: corrFreq >= 0 ? 'positive' : 'negative' 
        },
        { 
            name: t.quality, 
            raw: corrQual, 
            value: Math.abs(corrQual * scale), 
            type: corrQual >= 0 ? 'positive' : 'negative' 
        },
        { 
            name: t.viral, 
            raw: corrViral, 
            value: Math.abs(corrViral * scale), 
            type: 'neutral' 
        }
    ].sort((a, b) => b.value - a.value);
  }, [dataPoints, t]);

  // --- Entropy (Marginal Efficiency) ---
  const entropyData = useMemo(() => {
      const aggregated = stats.aggregatedData;
      const keys = Object.keys(aggregated).map(Number).sort((a,b) => a-b);
      if (keys.length === 0) return [];

      // Calculate Revenue Per Post (Efficiency)
      let maxEff = 0;
      const rawData = keys.map(posts => {
          const avgRev = aggregated[posts].avg;
          const efficiency = posts > 0 ? avgRev / posts : 0;
          if (efficiency > maxEff) maxEff = efficiency;
          return { posts, efficiency };
      });

      // Normalize to 0-100 relative to max observed efficiency
      return rawData.map(d => ({
          posts: d.posts,
          efficiency: maxEff > 0 ? (d.efficiency / maxEff) * 100 : 0
      }));
  }, [stats.aggregatedData]);

  // --- Heatmap Grid Binning (Improved Normalization) ---
  const heatmapGrid = useMemo(() => {
    const xMax = config.maxPostsRange;
    const yMax = 10; // Quality 1-10
    
    const allCells: {x: number, y: number, isActive: boolean, val: number}[] = [];
    const activeData = new Map<string, {count: number, rev: number}>();

    // Aggregate Data
    if (dataPoints.length > 0) {
      dataPoints.forEach(p => {
        const x = Math.min(Math.max(1, Math.round(p.postsPerWeek)), xMax);
        const y = Math.min(Math.max(1, Math.round(p.usedQuality)), yMax);
        const key = `${x}-${y}`;
        
        const curr = activeData.get(key) || { count: 0, rev: 0 };
        activeData.set(key, { count: curr.count + 1, rev: curr.rev + p.projectedRevenue });
      });
    }

    let maxAvgRev = -Infinity;
    let minAvgRev = Infinity;
    let hasData = false;

    // First pass to find min/max of ACTIVE cells only
    activeData.forEach((data) => {
        const avg = data.rev / data.count;
        if (avg > maxAvgRev) maxAvgRev = avg;
        if (avg < minAvgRev) minAvgRev = avg;
        hasData = true;
    });
    
    if (!hasData) {
        maxAvgRev = 1;
        minAvgRev = 0;
    } else if (maxAvgRev === minAvgRev) {
        minAvgRev = 0; // Avoid division by zero if all are same
    }

    // Build full grid
    for (let y = 1; y <= yMax; y++) {
      for (let x = 1; x <= xMax; x++) {
        const key = `${x}-${y}`;
        const data = activeData.get(key);
        if (data) {
          const avg = data.rev / data.count;
          allCells.push({ x, y, isActive: true, val: avg });
        } else {
          allCells.push({ x, y, isActive: false, val: 0 });
        }
      }
    }

    return { cells: allCells, maxVal: maxAvgRev, minVal: minAvgRev };
  }, [dataPoints, config.maxPostsRange]);

  // --- TRIGGER INSIGHTS (SINGLE CALL ARCHITECTURE) ---
  useEffect(() => {
      if (simulationStatus === 'RUNNING') {
          setInsights({ 
              impactAnalysis: '', 
              riskAnalysis: '', 
              heatmapAnalysis: '', 
              entropyAnalysis: '', 
              tacticalActions: '' 
          });
          setHasFetched(false);
          setLoadingInsights(false);
      }

      // Wait for sufficient data and stable simulation
      if (simulationStatus === 'IDLE' && stats.totalSimulations >= 1000 && !hasFetched && !loadingInsights && impactData.length > 0) {
          setLoadingInsights(true);
          setHasFetched(true);

          // --- CONTEXTO MATEMÁTICO (OUTPUT-DRIVEN) ---
          
          // 1. Risk Stats
          const revenues = dataPoints.map(p => p.projectedRevenue);
          const mean = revenues.reduce((a, b) => a + b, 0) / revenues.length;
          const variance = revenues.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / revenues.length;
          const stdDev = Math.sqrt(variance);
          const minRev = Math.min(...revenues);
          const maxRev = Math.max(...revenues);
          const volatilityRatio = stdDev / mean;
          const volatilityLabel = volatilityRatio > 0.4 ? "Alta" : volatilityRatio > 0.15 ? "Media" : "Baja";

          // 2. Entropy Insight (Marginal vs Volume)
          // Find where efficiency drops below 50% of Max Efficiency
          const fatigueStartPoint = entropyData.find(d => d.efficiency < 50)?.posts || config.maxPostsRange;
          const minEfficiency = entropyData.length > 0 ? entropyData[entropyData.length - 1].efficiency : 0;

          // 3. Heatmap Insight (Sweet Spot)
          // Find top 10% revenue cells
          const activeCells = heatmapGrid.cells.filter(c => c.isActive);
          const sortedHeatmap = [...activeCells].sort((a,b) => b.val - a.val);
          const topDecile = sortedHeatmap.slice(0, Math.max(1, Math.floor(sortedHeatmap.length * 0.1)));
          
          let optimalQual = 0;
          let correlatesRevenue = false;
          
          if (topDecile.length > 0) {
             optimalQual = topDecile.reduce((sum, item) => sum + item.y, 0) / topDecile.length;
             // Check if "more quality = more money" holds true in the top results
             // Compare against the AVERAGE of the selected range
             const avgUserQuality = (metrics.minQuality + metrics.maxQuality) / 2;
             correlatesRevenue = optimalQual > avgUserQuality;
          }

          // 4. Impact Factors
          const positiveFactors = impactData.filter(f => f.raw > 0).sort((a,b) => b.raw - a.raw);
          const negativeFactors = impactData.filter(f => f.raw < 0).sort((a,b) => a.raw - b.raw);

          const topPos = positiveFactors[0] || { name: "Ninguno", raw: 0 };
          const topNeg = negativeFactors[0] || { name: "Ninguno", raw: 0 };

          const context: DeepSimulationContext = {
              risk: {
                  minRevenue: minRev,
                  maxRevenue: maxRev,
                  standardDeviation: stdDev,
                  volatilityLabel: volatilityLabel
              },
              entropy: {
                  minEfficiency: minEfficiency,
                  fatigueStartPost: fatigueStartPoint 
              },
              impact: {
                  topPositive: topPos.name,
                  topPositiveValue: topPos.raw,
                  topNegative: topNeg.name,
                  topNegativeValue: topNeg.raw
              },
              heatmap: {
                  optimalQualityObserved: optimalQual,
                  qualityCorrelatesWithRevenue: correlatesRevenue
              }
          };

          const fetchAllInsights = async () => {
              try {
                  const response = await getFullDashboardInsights(
                      selectedNetwork,
                      metrics,
                      stats.bestPostCount,
                      stats.maxRevenue,
                      context
                  );
                  setInsights(response.data);
                  if(response.usage.totalTokens > 0) {
                    onAiUsage(response.usage.totalTokens, 1);
                  }
              } catch (e) {
                  console.error("Dashboard insight fetch failed", e);
              } finally {
                  setLoadingInsights(false);
              }
          };

          fetchAllInsights();
      }
  }, [simulationStatus, stats.totalSimulations, hasFetched, loadingInsights, metrics, config, selectedNetwork, stats.bestPostCount, stats.maxRevenue, dataPoints, impactData, entropyData, heatmapGrid, onAiUsage]);


  if (stats.totalSimulations === 0) {
    return (
        <div className="absolute bottom-48 left-1/2 -translate-x-1/2 text-center pointer-events-none z-20">
            <Activity className="w-12 h-12 text-slate-600 mx-auto mb-4 animate-pulse" />
            <p className="text-slate-500 font-mono text-xs uppercase tracking-[0.3em] glow-text">{t.awaiting}</p>
        </div>
    );
  }

  // Base positioning logic
  const padding = 30;
  const topRowY = 100;
  const bottomRowY = containerHeight - 320;
  
  return (
    <>
      {/* MODULE 1: IMPACT (Top Left) */}
      <HudPanel 
        key={`impact-${containerWidth}`} // Reset position on resize
        title={t.impact} 
        icon={Activity} 
        accentColor={accentColor}
        initialX={padding} initialY={topRowY} initialW={280} initialH={320}
        analysisText={insights.impactAnalysis}
        loadingAnalysis={loadingInsights}
        tooltipId="impactHud"
      >
        <ResponsiveContainer width="100%" height="100%">
            <BarChart layout="vertical" data={impactData} barCategoryGap={4} margin={{right: 10, left: 0}}>
                <CartesianGrid strokeDasharray="2 4" stroke="#ffffff10" horizontal={false} />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" stroke="#94a3b8" width={80} tick={{fontSize: 9, fontFamily: 'JetBrains Mono'}} tickLine={false} axisLine={false} />
                <Bar dataKey="value" radius={[0, 2, 2, 0]}>
                {impactData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.type === 'negative' ? '#ef4444' : entry.type === 'neutral' ? '#eab308' : accentColor} fillOpacity={0.8} />
                ))}
                </Bar>
            </BarChart>
        </ResponsiveContainer>
      </HudPanel>

      {/* MODULE 2: RISK (Bottom Left) */}
      <HudPanel 
        key={`risk-${containerWidth}`}
        title={t.risk} 
        icon={AlertTriangle} 
        accentColor={accentColor}
        initialX={padding} initialY={bottomRowY} initialW={280} initialH={240}
        analysisText={insights.riskAnalysis}
        loadingAnalysis={loadingInsights}
        tooltipId="riskHud"
      >
         <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={riskData}>
                <XAxis dataKey="label" hide />
                <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ backgroundColor: '#000', borderColor: '#333', fontSize: '10px' }} itemStyle={{ color: accentColor }} labelStyle={{color: '#888'}} />
                <Area type="step" dataKey="count" stroke={accentColor} fill={accentColor} fillOpacity={0.3} strokeWidth={2} />
            </AreaChart>
        </ResponsiveContainer>
      </HudPanel>

      {/* MODULE 3: HEATMAP (Top Right) */}
      <HudPanel
        key={`heatmap-${containerWidth}`} // Reset position on resize to stay aligned right
        title={t.heatmap}
        icon={Grid3X3}
        accentColor={accentColor}
        initialX={containerWidth - 340 - padding} initialY={topRowY} initialW={340} initialH={320}
        analysisText={insights.heatmapAnalysis}
        loadingAnalysis={loadingInsights}
        tooltipId="heatmapHud"
      >
         <div className="w-full h-full flex flex-col relative p-2">
            {/* Main Grid Container */}
            <div className="flex-1 relative border-l border-b border-white/10">
                
                {/* Y Axis Labels */}
                <div className="absolute -left-6 top-0 bottom-0 flex flex-col justify-between text-[8px] text-slate-500 font-mono py-1">
                   <span>Q.10</span>
                   <span>Q.5</span>
                   <span>Q.1</span>
                </div>

                {/* SVG Engine */}
                <div className="w-full h-full relative overflow-hidden">
                    <svg width="100%" height="100%" preserveAspectRatio="none">
                         {/* Render Cells */}
                         {heatmapGrid.cells.map((cell) => {
                             // Calculate positions as percentages to avoid Aspect Ratio distortion
                             const widthPercent = 100 / config.maxPostsRange;
                             const heightPercent = 100 / 10; // 10 Quality Levels
                             const xPos = (cell.x - 1) * widthPercent;
                             const yPos = (10 - cell.y) * heightPercent;
                             
                             let fillOpacity = 0.05; 
                             let fillColor = accentColor;

                             if (cell.isActive) {
                                const range = heatmapGrid.maxVal - heatmapGrid.minVal;
                                // Min-Max Normalization (0 to 1)
                                const normalized = range === 0 ? 1 : (cell.val - heatmapGrid.minVal) / range;
                                
                                // Power curve (Non-linear) to punish low values and make high values pop
                                const intensity = Math.pow(normalized, 1.5); 
                                
                                fillOpacity = 0.15 + (intensity * 0.85); // Scale from 0.15 to 1.0

                                // White Hot Logic for Top 10%
                                if (normalized > 0.9) {
                                    fillColor = "#ffffff"; 
                                    fillOpacity = 1;
                                }
                             }

                             return (
                                 <rect
                                   key={`${cell.x}-${cell.y}`}
                                   x={`${xPos}%`}
                                   y={`${yPos}%`}
                                   width={`${widthPercent - 0.5}%`} // Small gap
                                   height={`${heightPercent - 0.5}%`} // Small gap
                                   fill={fillColor}
                                   fillOpacity={fillOpacity}
                                   className="transition-all duration-300"
                                 >
                                   {cell.isActive && (
                                     <title>{`Calidad: ${cell.y}/10\nFreq: ${cell.x} posts\nRev: $${Math.round(cell.val)}`}</title>
                                   )}
                                 </rect>
                             );
                         })}
                    </svg>
                </div>
                
                {/* X Axis Labels */}
                 <div className="absolute left-0 right-0 -bottom-4 flex justify-between text-[8px] text-slate-500 font-mono px-1">
                   <span>1 POST</span>
                   <span>{Math.round(config.maxPostsRange/2)}</span>
                   <span>{config.maxPostsRange} POSTS</span>
                </div>
            </div>
         </div>
      </HudPanel>

      {/* MODULE 4: ENTROPY (Bottom Right) */}
      <HudPanel 
        key={`entropy-${containerWidth}`}
        title={t.entropy} 
        icon={Gauge} 
        accentColor={accentColor}
        initialX={containerWidth - 340 - padding} initialY={bottomRowY} initialW={340} initialH={240}
        analysisText={insights.entropyAnalysis}
        loadingAnalysis={loadingInsights}
        tooltipId="entropyHud"
      >
         <ResponsiveContainer width="100%" height="100%">
            <LineChart data={entropyData}>
                <CartesianGrid strokeDasharray="2 4" stroke="#ffffff10" vertical={false} />
                <XAxis dataKey="posts" stroke="#475569" tick={{fontSize: 9}} tickLine={false} axisLine={false} />
                <YAxis hide domain={[0, 100]} />
                <Tooltip contentStyle={{ backgroundColor: '#000', borderColor: '#333', fontSize: '10px' }} formatter={(val:number) => `${val.toFixed(0)}% ${t.eff}`} labelFormatter={(l) => `${l} ${t.posts}`} />
                <Line type="monotone" dataKey="efficiency" stroke="#ef4444" strokeWidth={2} dot={false} />
                <ReferenceLine y={50} stroke="#ffffff30" strokeDasharray="3 3" label={{ value: "Threshold 50%", fill: "#ffffff50", fontSize: 8 }} />
            </LineChart>
        </ResponsiveContainer>
      </HudPanel>

      {/* MODULE 5: MARGINAL ANALYSIS (Top Center - NEW) */}
      <HudPanel 
        key={`marginal-${containerWidth}`}
        title={t.marginal} 
        icon={Layers} 
        accentColor={accentColor}
        initialX={(containerWidth / 2) - 400} initialY={topRowY} initialW={800} initialH={350}
        tooltipId="marginalHud"
      >
         <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={marginalData} margin={{ top: 5, right: 5, bottom: 5, left: 5 }}>
                <CartesianGrid strokeDasharray="2 4" stroke="#ffffff10" vertical={false} />
                <XAxis 
                    dataKey="posts" 
                    stroke="#475569" 
                    tick={{fontSize: 9, fontFamily: 'JetBrains Mono'}} 
                    tickLine={false} 
                    axisLine={false} 
                />
                {/* Left Axis: Total Revenue */}
                <YAxis 
                    yAxisId="left" 
                    orientation="left" 
                    stroke="#10b981" 
                    tick={{fontSize: 9, fontFamily: 'JetBrains Mono', fill: '#10b981'}} 
                    tickFormatter={(val) => `$${(val/1000).toFixed(1)}k`}
                    tickLine={false} 
                    axisLine={false} 
                    width={40}
                />
                {/* Right Axis: Unit Revenue */}
                <YAxis 
                    yAxisId="right" 
                    orientation="right" 
                    stroke="#ef4444" 
                    tick={{fontSize: 9, fontFamily: 'JetBrains Mono', fill: '#ef4444'}} 
                    tickFormatter={(val) => `$${val.toFixed(0)}`}
                    tickLine={false} 
                    axisLine={false}
                    width={40} 
                />
                <Tooltip 
                    contentStyle={{ backgroundColor: '#000', borderColor: '#333', color: '#fff', fontSize: '10px' }} 
                    itemStyle={{ fontFamily: 'JetBrains Mono' }}
                    formatter={(value: number, name: string) => name.includes('Total') || name.includes('Acum') ? `$${value.toFixed(0)}` : `$${value.toFixed(2)}`}
                    labelFormatter={(l) => `${l} ${t.posts}`}
                />
                <Legend 
                    verticalAlign="top" 
                    height={24} 
                    iconSize={8}
                    wrapperStyle={{ fontSize: '10px', fontFamily: 'JetBrains Mono' }}
                />
                
                {/* Cumulative Curve (Green Area) */}
                <Area 
                    yAxisId="left"
                    type="monotone" 
                    dataKey="totalRevenue" 
                    name={t.revTotal}
                    stroke="#10b981" 
                    fill="#10b981" 
                    fillOpacity={0.1}
                    strokeWidth={2} 
                />
                
                {/* Marginal/Unit Curve (Red Line) */}
                <Line 
                    yAxisId="right"
                    type="monotone" 
                    dataKey="unitRevenue" 
                    name={t.revUnit}
                    stroke="#ef4444" 
                    strokeWidth={2} 
                    dot={false}
                />
            </ComposedChart>
        </ResponsiveContainer>
      </HudPanel>

      {/* MODULE 6: ROI (Main Center - Shifted Down slightly) */}
      <HudPanel 
        key={`roi-${containerWidth}`}
        title={t.roi} 
        icon={TrendingUp} 
        accentColor={accentColor}
        initialX={(containerWidth / 2) - 300} initialY={containerHeight - 550} initialW={600} initialH={260}
        className="shadow-2xl z-20"
        tooltipId="roiHud"
      >
         <ResponsiveContainer width="100%" height="100%">
             <AreaChart data={roiData}>
                <defs>
                  <linearGradient id="colorRoi" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={accentColor} stopOpacity={0.4}/>
                    <stop offset="95%" stopColor={accentColor} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="2 4" stroke="#ffffff10" vertical={false} />
                <XAxis dataKey="posts" stroke="#475569" tick={{fontSize: 10, fontFamily: 'JetBrains Mono'}} tickLine={false} axisLine={false} />
                <YAxis stroke="#475569" tick={{fontSize: 10, fontFamily: 'JetBrains Mono'}} width={35} tickFormatter={(val) => `${val/1000}k`} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#000', borderColor: '#333', color: '#fff' }} itemStyle={{ color: accentColor }} formatter={(val: number) => `$${Math.round(val)}`} />
                <ReferenceLine x={stats.bestPostCount} stroke={accentColor} strokeDasharray="3 3" label={{ value: t.optimal, position: 'insideTopRight', fill: accentColor, fontSize: 10, fontWeight: 'bold' }} />
                <Area type="monotone" dataKey="avgRevenue" stroke={accentColor} fill="url(#colorRoi)" strokeWidth={3} animationDuration={1000} />
             </AreaChart>
          </ResponsiveContainer>
      </HudPanel>

       {/* MODULE 7: TACTICAL PROTOCOL (Bottom Center Wide) */}
       {(loadingInsights || insights.tacticalActions) && (
           <HudPanel
             key={`tactical-${containerWidth}`}
             title={t.tactical}
             icon={Crosshair}
             accentColor={accentColor}
             initialX={(containerWidth / 2) - 350} initialY={containerHeight - 240} initialW={700} initialH={140}
             className="z-40 border-t-4"
             tooltipId="tacticalHud"
           >
             <div className="h-full w-full overflow-y-auto custom-scrollbar pr-2">
                 {loadingInsights ? (
                     <div className="flex items-center justify-center h-full space-x-2">
                         <span className="w-2 h-2 bg-white rounded-full animate-bounce" style={{animationDelay: '0s'}}></span>
                         <span className="w-2 h-2 bg-white rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></span>
                         <span className="w-2 h-2 bg-white rounded-full animate-bounce" style={{animationDelay: '0.4s'}}></span>
                         <span className="text-xs text-slate-400 font-mono ml-3">GENERATING TACTICAL PROTOCOLS...</span>
                     </div>
                 ) : (
                     <div className="prose prose-invert prose-p:text-[11px] prose-p:leading-tight prose-strong:text-white prose-strong:font-display text-slate-300 font-mono">
                        <ReactMarkdown>{insights.tacticalActions}</ReactMarkdown>
                     </div>
                 )}
             </div>
           </HudPanel>
       )}
    </>
  );
};

export default AnalyticsDeck;

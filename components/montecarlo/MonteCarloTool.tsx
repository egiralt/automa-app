
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Pause, RotateCcw, Zap, BrainCircuit, Instagram, Linkedin, Facebook, Twitter, Activity, Globe, Layers, Cpu, ChevronRight, ChevronLeft, Briefcase } from 'lucide-react';
import SimulationCanvas from './SimulationCanvas';
import ControlPanel from './ControlPanel';
import TypewriterTerminal from './TypewriterTerminal';
import AnalyticsDeck from './AnalyticsDeck';
import { SimulationDataPoint, SimulationStats, SimulationStatus, InputMetrics, SocialNetwork, NetworkConfig, Language, User, Campaign, CampaignStatus } from '../../types';
import { getStrategyAnalysis } from '../../services/montecarlo/geminiService';
import { generateSimulationBatch, aggregateBatchResults } from '../../services/montecarlo/simulationEngine';
import { TooltipProvider } from './TooltipSystem';
import * as campaignService from '../../services/campaignService';

const BATCH_SIZE = 50; 

const NETWORK_CONFIGS: Record<SocialNetwork, NetworkConfig> = {
  INSTAGRAM: {
    name: 'Instagram',
    label: 'IG',
    postTerm: 'Posts',
    color: 'from-pink-600 to-rose-600',
    hexColor: '#F43F5E',
    frequencyTolerance: 1.2, 
    viralityVolatility: 0.6, 
    qualityWeight: 1.5,
    optimalRangeBias: 5,
    decayRate: 0.15,
    maxPostsRange: 30
  },
  X: {
    name: 'X Protocol',
    label: 'X',
    postTerm: 'Tweets',
    color: 'from-slate-500 to-white',
    hexColor: '#E2E8F0',
    frequencyTolerance: 3.0, 
    viralityVolatility: 0.9, 
    qualityWeight: 0.8, 
    optimalRangeBias: 15,
    decayRate: 0.05,
    maxPostsRange: 50
  },
  LINKEDIN: {
    name: 'LinkedIn',
    label: 'LI',
    postTerm: 'Articles',
    color: 'from-blue-500 to-cyan-500',
    hexColor: '#0EA5E9',
    frequencyTolerance: 0.6,
    viralityVolatility: 0.3, 
    qualityWeight: 2.0, 
    optimalRangeBias: 3,
    decayRate: 0.4,
    maxPostsRange: 15
  },
  FACEBOOK: {
    name: 'Facebook',
    label: 'FB',
    postTerm: 'Posts',
    color: 'from-indigo-500 to-violet-600',
    hexColor: '#6366F1',
    frequencyTolerance: 0.9,
    viralityVolatility: 0.5,
    qualityWeight: 1.2,
    optimalRangeBias: 4,
    decayRate: 0.2,
    maxPostsRange: 25
  }
};

const translations = {
  ES: {
    title: "Automa Strategy Reactor",
    subtitle: "MONTE CARLO ENGINE V.2.0",
    projection: "Proyección Revenue",
    frequency: "Frecuencia Óptima",
    simulations: "Simulaciones",
    week: "/sem"
  },
  EN: {
    title: "Automa Strategy Reactor",
    subtitle: "MONTE CARLO ENGINE V.2.0",
    projection: "Revenue Projection",
    frequency: "Optimal Frequency",
    simulations: "Simulations",
    week: "/wk"
  }
};

interface MonteCarloToolProps {
    user: User;
}

const MonteCarloTool: React.FC<MonteCarloToolProps> = ({ user }) => {
  const [language, setLanguage] = useState<Language>('ES');
  const [selectedNetwork, setSelectedNetwork] = useState<SocialNetwork>('INSTAGRAM');
  const [config, setConfig] = useState<NetworkConfig>(NETWORK_CONFIGS['INSTAGRAM']);

  const [metrics, setMetrics] = useState<InputMetrics>({
    activeUsers: 10000,
    ctr: 2.5, 
    cpm: 5, 
    bounceRate: 45,
    avgSessionDuration: 60,
    pagesPerSession: 2.5,
    conversionRate: 1.8, 
    averageTicket: 45, 
    minQuality: 5.0, // Default Range Start
    maxQuality: 9.0, // Default Range End
    brandLoyalty: 50,
    // NEW VARS
    feedCompetition: 2, // 1-5 Normal
    retentionRate: 20, // 20% Re-engagement
    seasonality: 1.0, // Neutral
    influencerImpact: 1.0 // None
  });

  // Campaign Selection State
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [selectedCampaignId, setSelectedCampaignId] = useState<string | null>(null);

  const [dataPoints, setDataPoints] = useState<SimulationDataPoint[]>([]);
  const [stats, setStats] = useState<SimulationStats>({
    totalSimulations: 0,
    bestPostCount: 0,
    maxRevenue: 0,
    aggregatedData: {},
  });

  // Usage Tracking State
  const [usageStats, setUsageStats] = useState({
    totalTokens: 0,
    totalAiCalls: 0,
    totalRuns: 0 // Tracks Quota (Number of times user clicked Start)
  });
  
  const [status, setStatus] = useState<SimulationStatus>(SimulationStatus.IDLE);
  const [aiAnalysis, setAiAnalysis] = useState<string>("");
  const [showTerminal, setShowTerminal] = useState(false);
  const [isLoadingAi, setIsLoadingAi] = useState(false);
  const [isControlPanelOpen, setIsControlPanelOpen] = useState(false); // Default closed to show full canvas
  
  // Dimensions for the main area (excluding sidebar)
  // In LoggedInLayout sidebar is w-64 (256px) on desktop
  const [mainAreaDimensions, setMainAreaDimensions] = useState({ w: window.innerWidth - 256, h: window.innerHeight });

  const requestRef = useRef<number | undefined>(undefined);
  const pointIdRef = useRef(0);

  // Fetch campaigns on mount
  useEffect(() => {
      const fetchCampaigns = async () => {
          if (user.activeCompanyDocumentId) {
              try {
                  // Fetch only active campaigns generally relevant for simulation
                  const result = await campaignService.getCampaigns(user.activeCompanyDocumentId, 1, 50);
                  const activeCampaigns = result.campaigns.filter(c => 
                      c.status !== CampaignStatus.CANCELED && c.status !== CampaignStatus.FINISHED
                  );
                  setCampaigns(activeCampaigns);
              } catch (e) {
                  console.error("Error fetching campaigns for simulation:", e);
              }
          }
      };
      fetchCampaigns();
  }, [user.activeCompanyDocumentId]);

  useEffect(() => {
    const handleResize = () => {
      // 256 is w-64 (16rem) in Tailwind, used in LoggedInLayout sidebar on desktop
      const sidebarWidth = window.innerWidth >= 768 ? 256 : 0; 
      
      // Since sidebar is floating, it doesn't affect the simulation canvas size
      setMainAreaDimensions({ 
          w: window.innerWidth - sidebarWidth, 
          h: window.innerHeight 
      });
    };
    
    // Recalculate immediately when state changes
    handleResize();
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []); // Removed isControlPanelOpen dependency

  const t = translations[language];

  const handleReset = useCallback(() => {
    setStatus(SimulationStatus.IDLE);
    setDataPoints([]);
    setStats({ totalSimulations: 0, bestPostCount: 0, maxRevenue: 0, aggregatedData: {} });
    setAiAnalysis("");
    setShowTerminal(false);
    pointIdRef.current = 0;
  }, []);

  useEffect(() => {
    setConfig(NETWORK_CONFIGS[selectedNetwork]);
    handleReset();
  }, [selectedNetwork, handleReset]);

  // --- Core Simulation Logic ---
  const runSimulationStep = useCallback(() => {
    // 1. Generate Batch
    const { points: newPoints, batchAggregated } = generateSimulationBatch(
        metrics,
        config,
        BATCH_SIZE,
        pointIdRef.current
    );

    // Update ID reference for next batch
    pointIdRef.current += newPoints.length;

    // Update Raw Data Points for Canvas
    setDataPoints(prev => [...prev, ...newPoints]);
    
    // 2. Aggregate Stats (Logic moved to Service)
    setStats(prevStats => aggregateBatchResults(prevStats, batchAggregated, BATCH_SIZE));

    // Loop Control
    if (status === SimulationStatus.RUNNING && pointIdRef.current < 10000) {
        requestRef.current = requestAnimationFrame(runSimulationStep);
    } else if (pointIdRef.current >= 10000) {
        setStatus(SimulationStatus.IDLE);
    }
  }, [config, metrics, status]);

  useEffect(() => {
    if (status === SimulationStatus.RUNNING) {
      requestRef.current = requestAnimationFrame(runSimulationStep);
    }
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [status, runSimulationStep]);

  const handleStart = () => {
      if (!selectedCampaignId) {
          alert("Por favor, selecciona una campaña para iniciar la simulación.");
          return;
      }
      // Increment Quota only if starting a fresh run or restarting from IDLE
      if (status === SimulationStatus.IDLE) {
          setUsageStats(prev => ({
              ...prev,
              totalRuns: prev.totalRuns + 1
          }));
      }
      setStatus(SimulationStatus.RUNNING);
  };
  
  const handlePause = () => setStatus(SimulationStatus.PAUSED);

  // Callback to update usage stats from children
  const handleAiUsageUpdate = useCallback((tokens: number, calls: number) => {
    setUsageStats(prev => ({
        ...prev,
        totalTokens: prev.totalTokens + tokens,
        totalAiCalls: prev.totalAiCalls + calls
    }));
  }, []);

  const handleAnalysis = async () => {
    setIsLoadingAi(true);
    const result = await getStrategyAnalysis(metrics, stats.bestPostCount, stats.maxRevenue, selectedNetwork);
    setAiAnalysis(result.data);
    if (result.usage.totalTokens > 0) {
        handleAiUsageUpdate(result.usage.totalTokens, 1);
    }
    setIsLoadingAi(false);
    setShowTerminal(true);
  };

  const handleMetricChange = (key: keyof InputMetrics, val: number) => {
      setMetrics(prev => ({ ...prev, [key]: val }));
      if(status !== SimulationStatus.IDLE) handleReset(); 
  };

  const handleConfigChange = (key: keyof NetworkConfig, val: number) => {
      setConfig(prev => ({ ...prev, [key]: val }));
      if(status !== SimulationStatus.IDLE) handleReset();
  };

  const handleCampaignSelection = (campaignId: string) => {
      const campaign = campaigns.find(c => c.documentId === campaignId);
      if (campaign) {
          setSelectedCampaignId(campaignId);
          
          // If campaign has stored metrics, use them. Otherwise keep defaults.
          // Note: We map CampaignMetrics to InputMetrics here.
          if (campaign.metrics) {
              setMetrics(prev => ({
                  ...prev,
                  activeUsers: campaign.metrics!.activeUsers,
                  ctr: campaign.metrics!.historicalCtr,
                  bounceRate: campaign.metrics!.bounceRate,
                  retentionRate: campaign.metrics!.retentionRate,
                  conversionRate: campaign.metrics!.conversionRate,
                  averageTicket: campaign.metrics!.averageTicket,
                  minQuality: campaign.metrics!.contentQualityMin,
                  maxQuality: campaign.metrics!.contentQualityMax,
                  feedCompetition: campaign.metrics!.feedCompetition,
                  seasonality: campaign.metrics!.seasonalityFactor,
                  influencerImpact: campaign.metrics!.influencerImpact,
                  // These fields are not in CampaignMetrics, so we keep current state or default
                  // cpm, avgSessionDuration, pagesPerSession, brandLoyalty
              }));
          } else {
              // Optional: Could reset to defaults or just warn the user
              console.log("Campaign selected but has no stored metrics. Using current simulation values.");
          }
          
          // Reset simulation if switching campaigns
          handleReset();
      }
  };

  const accentColor = config.hexColor;

  return (
    <TooltipProvider>
    <div className="flex w-full h-full overflow-hidden bg-[#020202] selection:bg-white/20 relative">
      
      {/* --- LEFT MAIN AREA (FLEX-1) --- */}
      <div className="relative flex-1 h-full overflow-hidden">
        
        {/* Background Effects */}
        <div className="absolute inset-0 cyber-grid opacity-20 z-0"></div>
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/90 z-10 pointer-events-none"></div>
        
        {/* Layer 1: Simulation Visualization (Canvas takes parent size) */}
        <SimulationCanvas 
            dataPoints={dataPoints} 
            maxPosts={config.maxPostsRange} 
            accentColor={accentColor}
            width={mainAreaDimensions.w}
            height={mainAreaDimensions.h}
        />

        {/* Layer 2: Top HUD (Navigation) */}
        <div className="absolute top-0 left-0 w-full z-40 p-6 flex justify-end items-start bg-gradient-to-b from-black/90 via-black/50 to-transparent pointer-events-none">
            <div className="flex items-center gap-6 pointer-events-auto">
                {/* Network Selector (Radio Frequency Style) */}
                <div className="flex items-center gap-1 bg-white/5 border border-white/10 rounded-full p-1 backdrop-blur-md">
                    {(['INSTAGRAM', 'X', 'LINKEDIN', 'FACEBOOK'] as SocialNetwork[]).map((net) => {
                        const isActive = selectedNetwork === net;
                        const icons = { INSTAGRAM: Instagram, X: Twitter, LINKEDIN: Linkedin, FACEBOOK: Facebook };
                        const Icon = icons[net];
                        return (
                            <button
                                key={net}
                                onClick={() => setSelectedNetwork(net)}
                                className={`relative px-4 py-2 rounded-full transition-all duration-300 flex items-center gap-2 ${isActive ? 'text-black' : 'text-slate-400 hover:text-white'}`}
                                style={{ backgroundColor: isActive ? accentColor : 'transparent', boxShadow: isActive ? `0 0 20px ${accentColor}` : 'none' }}
                            >
                                <Icon size={16} strokeWidth={2.5} />
                                <span className="text-xs font-bold tracking-wider hidden md:inline">{NETWORK_CONFIGS[net].label}</span>
                            </button>
                        );
                    })}
                </div>

                {/* User & Lang Controls */}
                <div className="flex items-center gap-2">
                    <button 
                        onClick={() => setLanguage(l => l === 'ES' ? 'EN' : 'ES')}
                        className="flex items-center gap-2 text-xs font-mono text-slate-400 hover:text-white border border-white/10 rounded px-3 py-1.5 bg-black/40 backdrop-blur"
                    >
                        <Globe size={12} />
                        {language}
                    </button>
                </div>
            </div>
        </div>

        {/* Layer 3: Floating Stats (Just above controls) */}
        <div className="absolute bottom-20 left-0 w-full z-30 pointer-events-none flex justify-center items-end pb-8">
            <div className="flex gap-10 bg-black/80 backdrop-blur-md border border-white/20 px-10 py-5 rounded-2xl pointer-events-auto shadow-[0_0_40px_-10px_rgba(0,0,0,0.8)] transform transition-transform duration-300 border-b-4" style={{borderColor: accentColor}}>
                <div className="text-center">
                    <div className="text-[10px] uppercase text-slate-500 tracking-widest font-mono mb-1">{t.projection}</div>
                    <div className="text-3xl font-display font-bold text-white tabular-nums glow-text" style={{textShadow: `0 0 20px ${accentColor}aa`}}>
                    ${stats.maxRevenue.toLocaleString(undefined, {maximumFractionDigits: 0})}
                    </div>
                </div>
                <div className="w-px bg-white/10 h-12 self-center"></div>
                <div className="text-center">
                    <div className="text-[10px] uppercase text-slate-500 tracking-widest font-mono mb-1">{t.frequency}</div>
                    <div className="text-3xl font-display font-bold text-white tabular-nums">
                    {stats.bestPostCount} <span className="text-sm text-slate-500 font-sans">{t.week}</span>
                    </div>
                </div>
                <div className="w-px bg-white/10 h-12 self-center"></div>
                <div className="text-center">
                    <div className="text-[10px] uppercase text-slate-500 tracking-widest font-mono mb-1">{t.simulations}</div>
                    <div className="text-3xl font-display font-bold text-white tabular-nums">
                    {stats.totalSimulations.toLocaleString()}
                    </div>
                </div>
            </div>
        </div>

        {/* Layer 4: Analytics Widgets (The Floating Windows) */}
        <AnalyticsDeck 
            stats={stats}
            dataPoints={dataPoints}
            metrics={metrics}
            config={config}
            accentColor={accentColor}
            lang={language}
            simulationStatus={status}
            selectedNetwork={selectedNetwork}
            containerWidth={mainAreaDimensions.w}
            containerHeight={mainAreaDimensions.h}
            onAiUsage={handleAiUsageUpdate}
        />

        {/* Floating Sidebar Toggle (Red Neon Style) */}
        <button 
            onClick={() => setIsControlPanelOpen(!isControlPanelOpen)}
            className={`absolute top-1/2 -translate-y-1/2 z-[70] 
                        flex items-center justify-center
                        w-5 h-24 rounded-l-lg
                        bg-black/40 backdrop-blur-md
                        border-l-2 border-t border-b border-red-900/50
                        text-red-800 hover:text-red-500
                        hover:border-red-500 hover:bg-red-950/20
                        hover:shadow-[0_0_20px_-5px_rgba(220,38,38,0.5)]
                        transition-all duration-300 ease-in-out
                        group`}
            style={{ right: isControlPanelOpen ? '24rem' : '0' }} // Move with sidebar
            title={isControlPanelOpen ? "Maximizar Editor" : "Mostrar Panel"}
        >
            <div className="flex flex-col gap-1 items-center opacity-70 group-hover:opacity-100 transition-opacity">
                <div className="w-0.5 h-2 bg-current rounded-full"></div>
                {isControlPanelOpen ? <ChevronRight size={14} strokeWidth={3} /> : <ChevronLeft size={14} strokeWidth={3} />}
                <div className="w-0.5 h-2 bg-current rounded-full"></div>
            </div>
        </button>

        {/* Layer 5: Main Control Dock (Absolute Bottom) */}
        <div className="absolute bottom-0 left-0 w-full h-20 bg-[#050505] border-t border-white/10 z-50 flex items-center justify-between px-8 pointer-events-auto shadow-[0_-10px_40px_rgba(0,0,0,0.5)]">
            
            {/* LEFT: QUOTA & USAGE SYSTEM */}
            <div className="flex items-center gap-6 bg-white/5 border border-white/5 rounded-lg px-5 py-2 backdrop-blur-sm">
                <div className="flex flex-col">
                    <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest mb-0.5">Consumed Quota</span>
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 text-slate-300" title="Total Monte Carlo Simulations">
                            <Cpu size={14} className="text-emerald-500" />
                            <span className="text-xs font-mono font-bold">{usageStats.totalRuns} <span className="text-[9px] text-slate-600">SIMS</span></span>
                        </div>
                        <div className="w-px h-3 bg-white/10"></div>
                        <div className="flex items-center gap-2 text-slate-300" title="AI Requests">
                            <BrainCircuit size={14} className="text-purple-500" />
                            <span className="text-xs font-mono font-bold">{usageStats.totalAiCalls} <span className="text-[9px] text-slate-600">REQS</span></span>
                        </div>
                        <div className="w-px h-3 bg-white/10"></div>
                        <div className="flex items-center gap-2 text-slate-300" title="LLM Tokens Consumed">
                            <Zap size={14} className="text-amber-500" />
                            <span className="text-xs font-mono font-bold">{usageStats.totalTokens.toLocaleString()} <span className="text-[9px] text-slate-600">TOKS</span></span>
                        </div>
                    </div>
                </div>
            </div>

            {/* CENTER: PLAYBACK CONTROLS */}
            <div className="flex items-center gap-6 absolute left-1/2 -translate-x-1/2">
                <button 
                    onClick={handleStart}
                    disabled={status === SimulationStatus.RUNNING || !selectedCampaignId}
                    className={`w-14 h-14 rounded-full flex items-center justify-center border transition-all duration-300 group relative overflow-hidden ${status === SimulationStatus.RUNNING || !selectedCampaignId ? 'border-slate-700 bg-slate-900 opacity-50 cursor-not-allowed' : 'border-white/20 bg-white/5 hover:bg-white/10 hover:border-white/50 hover:shadow-[0_0_20px_rgba(255,255,255,0.2)]'}`}
                    title={!selectedCampaignId ? "Selecciona una campaña primero" : "Iniciar simulación"}
                >
                    {status === SimulationStatus.RUNNING 
                    ? <Activity className="animate-spin text-slate-500" size={24} /> 
                    : <Play className="ml-1 text-white group-hover:scale-110 transition-transform" fill="currentColor" size={24} />}
                </button>

                {status === SimulationStatus.RUNNING && (
                    <button onClick={handlePause} className="w-14 h-14 rounded-full border border-amber-500/50 bg-amber-900/20 flex items-center justify-center text-amber-400 hover:bg-amber-900/40 transition-all shadow-[0_0_15px_rgba(245,158,11,0.3)]">
                    <Pause fill="currentColor" size={24} />
                    </button>
                )}

                <button onClick={handleReset} className="w-14 h-14 rounded-full border border-white/10 bg-white/5 flex items-center justify-center text-slate-400 hover:text-white hover:border-white/30 transition-all hover:rotate-180 duration-500">
                    <RotateCcw size={20} />
                </button>

                <div className="h-8 w-px bg-white/10 mx-2"></div>

                <button 
                    onClick={handleAnalysis}
                    disabled={stats.totalSimulations === 0}
                    className="px-6 h-12 rounded-full border border-indigo-500/50 bg-indigo-900/10 flex items-center gap-3 text-indigo-400 hover:bg-indigo-900/30 hover:shadow-[0_0_25px_rgba(99,102,241,0.4)] transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                >
                    {isLoadingAi ? <span className="animate-pulse">ANALYZING...</span> : (
                        <>
                            <BrainCircuit size={20} />
                            <span className="font-display font-bold tracking-wider text-xs">AI ANALYSIS</span>
                        </>
                    )}
                </button>
            </div>

            {/* RIGHT: Empty */}
            <div className="w-[280px] flex justify-end">
            </div>
        </div>

      </div> {/* End Left Main Area */}

      {/* --- RIGHT SIDEBAR (FLOATING OVERLAY) --- */}
      <div 
        className={`absolute top-0 right-0 h-full z-[60] transition-transform duration-300 ease-in-out`}
        style={{ width: '24rem', transform: isControlPanelOpen ? 'translateX(0)' : 'translateX(100%)' }}
      >
         <div className="w-full h-full overflow-hidden">
             <ControlPanel 
                campaigns={campaigns}
                selectedCampaignId={selectedCampaignId}
                onSelectCampaign={handleCampaignSelection}
                metrics={metrics} 
                config={config}
                stats={stats} 
                onMetricChange={handleMetricChange} 
                onConfigChange={handleConfigChange}
                accentColor={accentColor}
                lang={language}
            />
         </div>
      </div>

      {/* Layer 7: AI Terminal Overlay */}
      {showTerminal && (
        <TypewriterTerminal 
          text={aiAnalysis} 
          onClose={() => setShowTerminal(false)} 
          accentColor={accentColor} 
        />
      )}

    </div>
    </TooltipProvider>
  );
};

export default MonteCarloTool;


import React from 'react';

interface HeroProps {
  onGetStartedClick: () => void;
}

const Hero: React.FC<HeroProps> = ({ onGetStartedClick }) => {
  return (
    <section className="relative pt-28 pb-32 bg-black overflow-hidden">
      {/* Background Effects - Darker & More Subtle */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[20%] w-[600px] h-[600px] bg-brand-primary/10 rounded-full blur-[150px] animate-pulse"></div>
        <div className="absolute bottom-[10%] right-[10%] w-[500px] h-[500px] bg-brand-secondary/10 rounded-full blur-[120px]"></div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 relative z-10">
        <div className="text-center max-w-5xl mx-auto">
          <div className="inline-flex items-center px-3 py-1 rounded-sm border border-brand-primary/30 bg-brand-primary/5 text-brand-primary text-[10px] font-mono uppercase tracking-widest mb-8 animate-fade-in-up backdrop-blur-sm">
            <span className="flex h-1.5 w-1.5 rounded-full bg-brand-primary mr-2 shadow-[0_0_5px_#10b981]"></span>
            Sistema v2.0: Workflows & SEO Activados
          </div>
          
          <h1 className="text-5xl sm:text-6xl lg:text-8xl font-black text-white tracking-tight leading-none mb-8 animate-fade-in-up font-display uppercase" style={{ animationDelay: '0.1s' }}>
            Tu Marketing <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-primary via-brand-secondary to-brand-accent drop-shadow-[0_0_10px_rgba(16,185,129,0.3)]">
              Autónomo
            </span>
          </h1>
          
          <p className="mt-6 max-w-2xl mx-auto text-lg font-mono text-slate-400 leading-relaxed animate-fade-in-up border-l-2 border-brand-primary/50 pl-6 text-left md:text-center md:border-l-0 md:pl-0" style={{ animationDelay: '0.2s' }}>
            Orquesta agentes de IA, diseña workflows visuales y domina tu SEO. 
            <br className="hidden md:block" />
            El sistema operativo para escalar tu crecimiento digital.
          </p>
          
          <div className="mt-12 flex flex-col sm:flex-row justify-center gap-6 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
            <button
              onClick={onGetStartedClick}
              className="group relative px-8 py-4 bg-brand-primary text-black font-display font-bold text-sm uppercase tracking-widest rounded-sm shadow-[0_0_20px_rgba(16,185,129,0.4)] hover:shadow-[0_0_30px_rgba(16,185,129,0.6)] hover:bg-emerald-400 transition-all duration-300 flex items-center justify-center"
            >
              <span>Iniciar Sistema</span>
              <svg className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
            </button>
            <button
              onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
              className="px-8 py-4 bg-transparent text-white border border-white/20 hover:border-brand-primary/50 hover:text-brand-primary font-mono font-bold text-sm uppercase tracking-widest rounded-sm backdrop-blur-sm transition-all duration-300 hover:bg-brand-primary/5"
            >
              Explorar Módulos
            </button>
          </div>
          
          {/* Stats Line */}
          <div className="mt-12 flex justify-center gap-8 md:gap-16 text-slate-500 font-mono text-xs animate-fade-in-up opacity-70" style={{ animationDelay: '0.4s' }}>
             <div>
                 <span className="block text-xl text-white font-display font-bold">99.9%</span>
                 UPTIME
             </div>
             <div>
                 <span className="block text-xl text-white font-display font-bold">10k+</span>
                 SIMULACIONES
             </div>
             <div>
                 <span className="block text-xl text-white font-display font-bold">0.02s</span>
                 LATENCIA
             </div>
          </div>
        </div>

        {/* Abstract UI Preview - Terminal Style */}
        <div className="mt-24 relative mx-auto max-w-6xl animate-fade-in-up" style={{ animationDelay: '0.5s' }}>
            <div className="relative rounded-sm bg-black border border-white/10 p-1 shadow-2xl backdrop-blur-xl">
                <div className="absolute -top-px -left-px w-8 h-8 border-t border-l border-brand-primary"></div>
                <div className="absolute -top-px -right-px w-8 h-8 border-t border-r border-brand-primary"></div>
                <div className="absolute -bottom-px -left-px w-8 h-8 border-b border-l border-brand-primary"></div>
                <div className="absolute -bottom-px -right-px w-8 h-8 border-b border-r border-brand-primary"></div>
                
                <div className="aspect-[16/9] bg-slate-950 overflow-hidden relative flex flex-col border border-white/5">
                    {/* Terminal Header */}
                    <div className="w-full h-8 border-b border-white/10 bg-black flex items-center px-4 justify-between">
                        <div className="flex items-center space-x-2">
                            <div className="w-2 h-2 rounded-full bg-red-500/50"></div>
                            <div className="w-2 h-2 rounded-full bg-yellow-500/50"></div>
                            <div className="w-2 h-2 rounded-full bg-green-500/50"></div>
                        </div>
                        <div className="text-[10px] font-mono text-slate-500 uppercase">automa_agent_v2.exe</div>
                    </div>
                    
                    <div className="flex-grow grid grid-cols-12 gap-0 h-full opacity-80 font-mono text-xs p-4">
                        {/* Sidebar Mock */}
                        <div className="col-span-2 border-r border-white/5 pr-4 flex flex-col gap-3 text-slate-500">
                            <div className="h-2 w-12 bg-slate-800 rounded-sm"></div>
                            <div className="h-2 w-16 bg-slate-800/50 rounded-sm"></div>
                            <div className="h-2 w-14 bg-slate-800/50 rounded-sm"></div>
                            <div className="h-2 w-10 bg-slate-800/50 rounded-sm"></div>
                            <div className="mt-auto h-16 w-full border border-white/10 rounded-sm p-2">
                                <div className="text-[8px] text-brand-primary">CPU LOAD</div>
                                <div className="mt-1 h-1 w-full bg-slate-800"><div className="h-full w-2/3 bg-brand-primary animate-pulse"></div></div>
                            </div>
                        </div>
                        
                        {/* Main Content Mock */}
                        <div className="col-span-10 pl-4 flex flex-col">
                            <div className="flex justify-between items-center mb-6 border-b border-white/5 pb-2">
                                <div className="h-4 w-32 bg-slate-800 rounded-sm"></div>
                                <div className="flex gap-2">
                                    <div className="h-6 w-20 bg-brand-primary/20 border border-brand-primary/50 rounded-sm"></div>
                                </div>
                            </div>
                            <div className="grid grid-cols-3 gap-4 mb-4">
                                <div className="h-24 border border-white/5 bg-white/[0.02] rounded-sm p-3">
                                    <div className="text-brand-primary mb-2">&gt; ANALYZING...</div>
                                    <div className="space-y-1">
                                        <div className="h-1 w-full bg-slate-800"></div>
                                        <div className="h-1 w-3/4 bg-slate-800"></div>
                                    </div>
                                </div>
                                <div className="h-24 border border-white/5 bg-white/[0.02] rounded-sm p-3">
                                     <div className="text-brand-secondary mb-2">&gt; GENERATING...</div>
                                     <div className="flex justify-center items-center h-10">
                                         <div className="w-8 h-8 rounded-full border-2 border-t-brand-secondary border-r-transparent animate-spin"></div>
                                     </div>
                                </div>
                                <div className="h-24 border border-white/5 bg-white/[0.02] rounded-sm p-3">
                                     <div className="text-brand-accent mb-2">&gt; DEPLOYING...</div>
                                     <div className="h-1 w-full bg-slate-800 mt-4"><div className="h-full w-full bg-brand-accent animate-[shimmer_2s_infinite]"></div></div>
                                </div>
                            </div>
                            <div className="flex-grow border border-white/5 bg-black p-4 font-mono text-green-500/80 leading-relaxed overflow-hidden relative">
                                <p>&gt; Initializing Neural Network...</p>
                                <p>&gt; Loading dataset: campaign_q3_targets.csv</p>
                                <p>&gt; Optimizing for conversion rate...</p>
                                <p>&gt; <span className="text-white bg-brand-primary/20 px-1">SUCCESS</span> Workflow execution started.</p>
                                <p className="animate-pulse">_</p>
                                
                                <div className="absolute bottom-0 left-0 w-full h-12 bg-gradient-to-t from-black to-transparent"></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;

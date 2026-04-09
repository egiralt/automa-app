
import React, { useState } from 'react';
import { Target, Zap, Cpu, TrendingUp, ShieldCheck, Layers, ArrowRight, Check, Globe, BarChart3, Users, Bot, BrainCircuit, Lock } from 'lucide-react';
import { Language } from '../types';

interface LandingPageProps {
  onLoginClick: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onLoginClick }) => {
  const [language, setLanguage] = useState<Language>('ES');

  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const content = {
    ES: {
      nav: {
        platform: "Plataforma",
        tech: "Tecnología",
        pricing: "Precios",
        login: "CONSOLE LOGIN"
      },
      hero: {
        pill: "AUTOMA SUITE: STRATEGY MODULE V2.0",
        titleLine1: "SIMULA TU",
        titleLine2: "REALIDAD DE MARKETING",
        sub: "Deja de gastar presupuesto en 'prueba y error'. Automa Strategy Reactor utiliza agentes inteligentes y modelos de Montecarlo para predecir el ROI de tus campañas antes de lanzarlas.",
        ctaPrimary: "INICIAR SIMULACIÓN",
        ctaSecondary: "VER DEMO",
        stats: {
            sims: "Simulaciones/Hora",
            spend: "Ad Spend Optimizado",
            accuracy: "Precisión Predictiva",
            agents: "Agentes Activos"
        }
      },
      ecosystem: {
        title: "ECOSISTEMA AUTOMA",
        desc: "Strategy Reactor es solo el comienzo. Nuestra plataforma integra herramientas de gestión de campañas soportadas por una red neuronal de agentes especializados.",
        cards: [
            { title: "Market Intelligence", desc: "Agentes que escanean tendencias en tiempo real en X, Reddit y Google Trends para alimentar tu simulación." },
            { title: "Strategy Reactor", desc: "El núcleo de simulación estocástica. Proyecta escenarios de engagement, conversión y viralidad." },
            { title: "Campaign Deployer", desc: "Automatización de publicación y puja en tiempo real basada en los resultados validados por el Reactor." }
        ]
      },
      why: {
        title: "¿POR QUÉ USAR UN REACTOR?",
        sub: "El marketing digital tradicional es reactivo. Automa es predictivo.",
        features: [
            { title: "Análisis de Riesgo", desc: "Visualiza la volatilidad de tu estrategia. Detecta si tu éxito depende de la suerte o de la consistencia." },
            { title: "Núcleo IA Gemini", desc: "No solo números. Obtén análisis tácticos y cualitativos generados por LLMs de última generación." },
            { title: "Modelado de Audiencia", desc: "Configura perfiles de audiencia detallados: retención, ticket promedio y sensibilidad a la fatiga." },
            { title: "Escudo Presupuestal", desc: "Evita el 'Creative Burnout'. Determina exactamente cuándo dejar de invertir en una creatividad." }
        ]
      },
      pricing: {
        title: "NIVELES DE ACCESO",
        sub: "Escala tu capacidad de predicción",
        tiers: {
            basic: {
                name: "BÁSICO",
                desc: "Para creadores de contenido y pequeños proyectos.",
                features: ["50 Simulaciones / mes", "Acceso a Redes Principales (IG, X)", "Métricas de Embudo Básicas", "Retención de datos 7 días", "Soporte por Email"]
            },
            personal: {
                name: "PERSONAL",
                desc: "Para freelancers, estrategas y growth hackers.",
                features: ["Simulaciones ILIMITADAS", "Motor IA Gemini 2.5 (Análisis Táctico)", "Comparador A/B Testing", "Mapas de Calor de Eficiencia", "Todas las Redes (Inc. LinkedIn)", "Exportación PDF/CSV"]
            },
            enterprise: {
                name: "EMPRESA",
                desc: "Para agencias y equipos de alto rendimiento.",
                features: ["Todo en Personal +", "Multi-usuario (5 asientos)", "API Access (Integración CRM)", "Modelos de Audiencia Personalizados", "Consultoría de Onboarding", "SLA de 99.9% Uptime"]
            }
        },
        cta: "Elegir Plan",
        enterpriseCta: {
            title: "¿Enterprise Custom?",
            sub: "¿Necesitas instalación On-Premise o marca blanca?",
            button: "Contactar Ventas"
        }
      },
      footer: {
        terms: "Términos de Servicio",
        privacy: "Privacidad",
        status: "Estado"
      }
    },
    EN: {
      nav: {
        platform: "Platform",
        tech: "Technology",
        pricing: "Pricing",
        login: "CONSOLE LOGIN"
      },
      hero: {
        pill: "AUTOMA SUITE: STRATEGY MODULE V2.0",
        titleLine1: "SIMULATE YOUR",
        titleLine2: "MARKETING REALITY",
        sub: "Stop wasting budget on 'trial and error'. Automa Strategy Reactor uses intelligent agents and Monte Carlo models to predict campaign ROI before launch.",
        ctaPrimary: "START SIMULATION",
        ctaSecondary: "VIEW DEMO",
        stats: {
            sims: "Simulations/Hour",
            spend: "Optimized Ad Spend",
            accuracy: "Predictive Accuracy",
            agents: "Active Agents"
        }
      },
      ecosystem: {
        title: "THE AUTOMA ECOSYSTEM",
        desc: "Strategy Reactor is just the beginning. Our platform integrates campaign management tools supported by a neural network of specialized agents.",
        cards: [
            { title: "Market Intelligence", desc: "Agents scanning real-time trends on X, Reddit, and Google Trends to feed your simulation." },
            { title: "Strategy Reactor", desc: "The stochastic simulation core. Projects engagement, conversion, and virality scenarios." },
            { title: "Campaign Deployer", desc: "Automated publishing and bidding in real-time based on results validated by the Reactor." }
        ]
      },
      why: {
        title: "WHY USE A REACTOR?",
        sub: "Traditional digital marketing is reactive. Automa is predictive.",
        features: [
            { title: "Risk Analysis", desc: "Visualize strategy volatility. Detect if your success depends on luck or consistency." },
            { title: "Gemini AI Core", desc: "Not just numbers. Get tactical and qualitative analysis generated by state-of-the-art LLMs." },
            { title: "Audience Modeling", desc: "Configure detailed audience profiles: retention, average ticket, and fatigue sensitivity." },
            { title: "Budget Shield", desc: "Avoid 'Creative Burnout'. Determine exactly when to stop investing in a creative asset." }
        ]
      },
      pricing: {
        title: "ACCESS TIERS",
        sub: "Scale your predictive capacity",
        tiers: {
            basic: {
                name: "BASIC",
                desc: "For content creators and small projects.",
                features: ["50 Simulations / month", "Access to Main Networks (IG, X)", "Basic Funnel Metrics", "7-day Data Retention", "Email Support"]
            },
            personal: {
                name: "PERSONAL",
                desc: "For freelancers, strategists, and growth hackers.",
                features: ["UNLIMITED Simulations", "Gemini 2.5 AI Engine (Tactical Analysis)", "A/B Testing Comparator", "Efficiency Heatmaps", "All Networks (Inc. LinkedIn)", "PDF/CSV Export"]
            },
            enterprise: {
                name: "ENTERPRISE",
                desc: "For agencies and high-performance teams.",
                features: ["Everything in Personal +", "Multi-user (5 seats)", "API Access (CRM Integration)", "Custom Audience Models", "Onboarding Consulting", "99.9% Uptime SLA"]
            }
        },
        cta: "Select Plan",
        enterpriseCta: {
            title: "Enterprise Custom?",
            sub: "Need On-Premise installation or White Label?",
            button: "Contact Sales"
        }
      },
      footer: {
        terms: "Terms of Service",
        privacy: "Privacy Policy",
        status: "Status"
      }
    }
  };

  const t = content[language];

  return (
    <div className="h-screen w-full bg-slate-50 dark:bg-[#020202] text-slate-600 dark:text-slate-300 font-sans selection:bg-emerald-500/30 overflow-y-auto scroll-smooth relative transition-colors duration-300">
      {/* Background Grid & Effects */}
      <div className="fixed inset-0 cyber-grid opacity-5 dark:opacity-10 z-0 pointer-events-none"></div>
      <div className="fixed top-0 left-0 w-full h-[500px] bg-gradient-to-b from-emerald-100/30 dark:from-emerald-900/10 to-transparent pointer-events-none z-0"></div>
      
      {/* --- NAV --- */}
      <nav className="relative z-50 w-full px-8 py-6 flex justify-between items-center border-b border-slate-200 dark:border-white/5 bg-white/50 dark:bg-black/50 backdrop-blur-md sticky top-0 transition-colors">
        <div className="flex items-center gap-3">
          <div className="relative">
            <img 
                src="https://res.cloudinary.com/dwku96esr/image/upload/v1764718788/Automa_logo_-_x512_wzdhq5.png" 
                alt="Automa" 
                className="h-14 md:h-20 w-auto object-contain drop-shadow-[0_0_15px_rgba(16,185,129,0.3)]" 
            />
          </div>
        </div>
        <div className="flex items-center gap-8">
            <div className="hidden md:flex items-center gap-6">
                <a href="#platform" onClick={(e) => scrollToSection(e, 'platform')} className="text-[10px] font-mono uppercase tracking-widest text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer">{t.nav.platform}</a>
                <a href="#features" onClick={(e) => scrollToSection(e, 'features')} className="text-[10px] font-mono uppercase tracking-widest text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer">{t.nav.tech}</a>
                <a href="#pricing" onClick={(e) => scrollToSection(e, 'pricing')} className="text-[10px] font-mono uppercase tracking-widest text-slate-500 dark:text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors cursor-pointer">{t.nav.pricing}</a>
            </div>

            <div className="h-6 w-px bg-slate-300 dark:bg-white/10 hidden md:block"></div>
            
            {/* Language Selector */}
            <button 
                onClick={() => setLanguage(l => l === 'ES' ? 'EN' : 'ES')}
                className="flex items-center gap-2 text-xs font-mono text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-white/10 rounded px-3 py-1.5 bg-white/40 dark:bg-black/40 backdrop-blur transition-all hover:border-emerald-500/30"
            >
                <Globe size={12} />
                {language}
            </button>

            <button 
                onClick={onLoginClick}
                className="px-5 py-2 bg-white/80 dark:bg-white/5 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 border border-slate-200 dark:border-white/10 hover:border-emerald-500/50 text-[10px] font-bold tracking-widest text-slate-900 dark:text-white transition-all rounded-sm flex items-center gap-2 group"
            >
                {t.nav.login} <ArrowRight size={12} className="group-hover:translate-x-1 transition-transform"/>
            </button>
        </div>
      </nav>

      {/* --- HERO --- */}
      <header className="relative z-10 pt-28 pb-20 px-6 text-center max-w-6xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-emerald-500/30 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 text-[10px] font-mono tracking-widest mb-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <Zap size={12} /> {t.hero.pill}
        </div>
        
        <h1 className="text-5xl md:text-8xl font-display font-black text-slate-900 dark:text-white mb-8 leading-[0.9] tracking-tighter drop-shadow-sm dark:drop-shadow-[0_0_40px_rgba(255,255,255,0.1)] animate-in fade-in slide-in-from-bottom-6 duration-1000 delay-100">
          {t.hero.titleLine1} <br />
          {/* New Gradient: Green -> Violet -> Blue */}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 via-violet-600 to-blue-600 dark:from-emerald-400 dark:via-violet-500 dark:to-blue-500">{t.hero.titleLine2}</span>
        </h1>
        
        <p className="text-lg md:text-xl text-slate-600 dark:text-slate-400 max-w-3xl mx-auto mb-12 leading-relaxed font-light animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-200">
          <strong className="text-slate-900 dark:text-white">Automa Strategy Reactor</strong>. {t.hero.sub}
        </p>
        
        <div className="flex flex-col md:flex-row justify-center gap-6 animate-in fade-in slide-in-from-bottom-10 duration-1000 delay-300">
            {/* Primary Button */}
            <button 
                onClick={onLoginClick} 
                className="group relative px-10 py-5 bg-gradient-to-r from-emerald-500 via-emerald-600 to-teal-600 dark:from-emerald-400 dark:via-emerald-500 dark:to-teal-500 text-white dark:text-black font-display font-black tracking-widest text-sm rounded-sm shadow-xl dark:shadow-[0_0_25px_rgba(16,185,129,0.4)] hover:shadow-2xl dark:hover:shadow-[0_0_50px_rgba(16,185,129,0.6)] transition-all duration-300 hover:-translate-y-1 overflow-hidden"
            >
                <div className="absolute inset-0 bg-white/30 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 ease-in-out skew-x-12"></div>
                <span className="relative flex items-center gap-2">
                    {t.hero.ctaPrimary} <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform stroke-[3px]" />
                </span>
            </button>
            
            {/* Secondary Button */}
            <button className="group relative px-10 py-5 bg-white dark:bg-black/40 border border-slate-200 dark:border-white/10 hover:border-emerald-500/50 text-slate-800 dark:text-white font-mono text-xs font-bold tracking-widest rounded-sm transition-all duration-300 hover:bg-slate-50 dark:hover:bg-white/5 backdrop-blur-sm flex items-center gap-3 justify-center overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/0 via-emerald-500/10 to-emerald-500/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 ease-in-out"></div>
                <BrainCircuit size={18} className="text-emerald-600 dark:text-emerald-500 group-hover:text-emerald-500 dark:group-hover:text-emerald-400 transition-colors dark:shadow-[0_0_10px_rgba(16,185,129,0.5)]" /> 
                <span className="relative z-10 group-hover:text-emerald-700 dark:group-hover:text-emerald-100 transition-colors">{t.hero.ctaSecondary}</span>
            </button>
        </div>

        {/* Hero Stats */}
        <div className="mt-20 pt-10 border-t border-slate-200 dark:border-white/5 grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
            <StatItem value="10k+" label={t.hero.stats.sims} />
            <StatItem value="$45M" label={t.hero.stats.spend} />
            <StatItem value="98.5%" label={t.hero.stats.accuracy} />
            <StatItem value="24/7" label={t.hero.stats.agents} />
        </div>
      </header>

      {/* --- ECOSYSTEM SECTION --- */}
      <section id="platform" className="relative z-10 py-24 bg-white dark:bg-[#050505] border-t border-slate-100 dark:border-white/5 transition-colors">
        <div className="max-w-7xl mx-auto px-6">
            <div className="mb-16">
                <h2 className="text-3xl font-display font-bold text-slate-900 dark:text-white mb-2">{t.ecosystem.title}</h2>
                <div className="h-1 w-20 bg-emerald-500 dark:box-shadow-[0_0_10px_rgba(16,185,129,0.8)]"></div>
                <p className="mt-4 text-slate-500 dark:text-slate-400 max-w-2xl">
                    {t.ecosystem.desc}
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <EcosystemCard 
                    title={t.ecosystem.cards[0].title}
                    description={t.ecosystem.cards[0].desc}
                    icon={Globe}
                    color="text-blue-600 dark:text-blue-400" 
                />
                <EcosystemCard 
                    title={t.ecosystem.cards[1].title}
                    description={t.ecosystem.cards[1].desc}
                    icon={Cpu}
                    color="text-emerald-600 dark:text-emerald-400" 
                    active
                />
                <EcosystemCard 
                    title={t.ecosystem.cards[2].title}
                    description={t.ecosystem.cards[2].desc}
                    icon={Bot}
                    color="text-violet-600 dark:text-violet-400" 
                />
            </div>
        </div>
      </section>

      {/* --- FEATURES GRID --- */}
      <section id="features" className="relative z-10 py-24 px-6 bg-slate-50 dark:bg-black/50 transition-colors">
        <div className="max-w-7xl mx-auto">
             <div className="text-center mb-20">
                <h2 className="text-3xl md:text-4xl font-display font-bold text-slate-900 dark:text-white mb-6">{t.why.title}</h2>
                <p className="text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">
                    {t.why.sub}
                </p>
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                <FeatureDetail 
                    icon={BarChart3}
                    title={t.why.features[0].title}
                    desc={t.why.features[0].desc}
                />
                <FeatureDetail 
                    icon={Layers}
                    title={t.why.features[1].title}
                    desc={t.why.features[1].desc}
                />
                <FeatureDetail 
                    icon={Users}
                    title={t.why.features[2].title}
                    desc={t.why.features[2].desc}
                />
                <FeatureDetail 
                    icon={ShieldCheck}
                    title={t.why.features[3].title}
                    desc={t.why.features[3].desc}
                />
             </div>
        </div>
      </section>

      {/* --- PRICING --- */}
      <section id="pricing" className="relative z-10 py-32 px-6">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-emerald-100/30 dark:from-emerald-900/10 via-transparent to-transparent pointer-events-none"></div>
        
        <div className="text-center mb-16 relative">
            <h2 className="text-4xl font-display font-bold text-slate-900 dark:text-white mb-4">{t.pricing.title}</h2>
            <p className="text-slate-500 font-mono text-sm uppercase tracking-widest">{t.pricing.sub}</p>
        </div>

        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
            {/* BASIC */}
            <PricingCard 
                tier={t.pricing.tiers.basic.name}
                price="$29"
                description={t.pricing.tiers.basic.desc}
                features={t.pricing.tiers.basic.features}
                cta={t.pricing.cta}
                onSelect={onLoginClick}
                delay={0}
            />
            
            {/* PERSONAL (Highlighted - Emerald) */}
            <PricingCard 
                tier={t.pricing.tiers.personal.name}
                price="$79"
                description={t.pricing.tiers.personal.desc}
                highlight
                features={t.pricing.tiers.personal.features}
                cta={t.pricing.cta}
                onSelect={onLoginClick}
                delay={100}
            />

            {/* ENTERPRISE */}
            <PricingCard 
                tier={t.pricing.tiers.enterprise.name}
                price="$299"
                description={t.pricing.tiers.enterprise.desc}
                features={t.pricing.tiers.enterprise.features}
                cta={t.pricing.cta}
                onSelect={onLoginClick}
                delay={200}
            />
        </div>
        
        <div className="max-w-4xl mx-auto mt-16 p-6 border border-slate-200 dark:border-white/10 rounded-lg bg-white dark:bg-white/[0.02] flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm dark:shadow-none transition-colors">
            <div className="flex items-center gap-4">
                <div className="p-3 bg-violet-100 dark:bg-violet-900/20 rounded-full text-violet-600 dark:text-violet-400">
                    <Lock size={20} />
                </div>
                <div className="text-left">
                    <h4 className="text-slate-900 dark:text-white font-bold text-sm">{t.pricing.enterpriseCta.title}</h4>
                    <p className="text-slate-500 text-xs">{t.pricing.enterpriseCta.sub}</p>
                </div>
            </div>
            <button className="text-xs font-bold uppercase tracking-widest text-slate-800 dark:text-white hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors flex items-center gap-2">
                {t.pricing.enterpriseCta.button} <ArrowRight size={12} />
            </button>
        </div>
      </section>

      {/* --- FOOTER --- */}
      <footer className="relative z-10 py-12 border-t border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-[#010101] transition-colors">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2 opacity-50 dark:text-white">
                <Target size={16} />
                <span className="font-display font-bold tracking-widest">AUTOMA</span>
            </div>
            
            <div className="flex gap-8 text-[10px] font-mono text-slate-500 uppercase tracking-wider">
                <a href="#" className="hover:text-slate-900 dark:hover:text-white transition-colors">{t.footer.terms}</a>
                <a href="#" className="hover:text-slate-900 dark:hover:text-white transition-colors">{t.footer.privacy}</a>
                <a href="#" className="hover:text-slate-900 dark:hover:text-white transition-colors">{t.footer.status}</a>
            </div>

            <p className="text-slate-500 dark:text-slate-600 font-mono text-[10px]">
                © 2025 AUTOMA INTELLIGENCE SYSTEMS.
            </p>
        </div>
      </footer>
    </div>
  );
};

const StatItem: React.FC<{value: string, label: string}> = ({ value, label }) => (
    <div className="text-center">
        {/* Updated to Emerald */}
        <div className="text-3xl md:text-4xl font-display font-bold text-emerald-600 dark:text-emerald-400 mb-1 glow-text">{value}</div>
        <div className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">{label}</div>
    </div>
);

const EcosystemCard: React.FC<{title: string, description: string, icon: React.ElementType, color: string, active?: boolean}> = ({ title, description, icon: Icon, color, active }) => (
    <div className={`p-6 rounded-xl border transition-all duration-300 group ${active ? 'bg-white dark:bg-white/[0.05] border-emerald-500/30 shadow-lg dark:shadow-[0_0_30px_-10px_rgba(16,185,129,0.1)]' : 'bg-slate-50 dark:bg-black border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20'}`}>
        <div className="flex justify-between items-start mb-4">
            <div className={`p-3 rounded-lg bg-slate-100 dark:bg-black border border-slate-200 dark:border-white/10 ${color}`}>
                <Icon size={20} />
            </div>
            {active && <span className="px-2 py-1 rounded bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 text-[9px] font-bold uppercase tracking-wider border border-emerald-500/20">Active Module</span>}
        </div>
        <h3 className="text-lg font-display font-bold text-slate-900 dark:text-white mb-2">{title}</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{description}</p>
    </div>
);

const FeatureDetail: React.FC<{icon: React.ElementType, title: string, desc: string}> = ({ icon: Icon, title, desc }) => (
    <div className="flex flex-col gap-4 p-4 hover:bg-white dark:hover:bg-white/5 rounded-lg transition-colors group">
        <Icon className="text-slate-400 dark:text-slate-500 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors" size={24} />
        <div>
            <h3 className="text-slate-900 dark:text-white font-bold uppercase tracking-wide text-sm mb-2">{title}</h3>
            <p className="text-slate-500 dark:text-slate-400 text-xs leading-relaxed">{desc}</p>
        </div>
    </div>
);

const PricingCard: React.FC<{tier: string, price: string, description: string, features: string[], cta: string, highlight?: boolean, onSelect: () => void, delay: number}> = ({ tier, price, description, features, cta, highlight, onSelect, delay }) => (
    <div 
        className={`relative p-8 rounded-xl border flex flex-col h-full transition-all duration-500 hover:-translate-y-2 ${highlight ? 'bg-white dark:bg-white/[0.03] border-emerald-500/50 shadow-xl dark:shadow-[0_0_40px_-10px_rgba(16,185,129,0.15)] z-10' : 'bg-slate-50 dark:bg-black border-slate-200 dark:border-white/10 opacity-90 hover:opacity-100 hover:border-slate-300 dark:hover:border-white/20'}`}
        style={{ animationDelay: `${delay}ms` }}
    >
        {highlight && (
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 px-4 py-1 bg-emerald-500 text-white dark:text-black text-[10px] font-bold tracking-[0.2em] uppercase rounded-sm shadow-lg dark:shadow-[0_0_15px_rgba(16,185,129,0.6)]">
                Most Popular
            </div>
        )}
        
        <div className="mb-8 border-b border-slate-200 dark:border-white/5 pb-8">
            <h3 className={`text-sm font-mono font-bold uppercase tracking-[0.2em] mb-2 ${highlight ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'}`}>{tier}</h3>
            <div className="flex items-baseline gap-1 mb-2">
                <span className="text-5xl font-display font-bold text-slate-900 dark:text-white tracking-tight">{price}</span>
                <span className="text-slate-500 text-sm">/mo</span>
            </div>
            <p className="text-xs text-slate-500 font-mono min-h-[40px]">{description}</p>
        </div>

        <ul className="flex-1 space-y-4 mb-8">
            {features.map((f, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-slate-600 dark:text-slate-300 group">
                    <Check size={14} className={`mt-0.5 ${highlight ? "text-emerald-600 dark:text-emerald-400" : "text-slate-400 dark:text-slate-600 group-hover:text-emerald-500 dark:group-hover:text-white transition-colors"}`} />
                    <span className="text-xs leading-relaxed">{f}</span>
                </li>
            ))}
        </ul>

        <button 
            onClick={onSelect}
            className={`w-full py-4 rounded text-xs font-bold tracking-[0.2em] uppercase transition-all flex justify-center items-center gap-2 group ${highlight ? 'bg-emerald-600 dark:bg-emerald-500 hover:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-black shadow-lg dark:shadow-[0_0_20px_rgba(16,185,129,0.3)]' : 'bg-slate-200 dark:bg-white/5 hover:bg-slate-300 dark:hover:bg-white/10 text-slate-800 dark:text-white border border-slate-300 dark:border-white/10 hover:border-slate-400 dark:hover:border-white/30'}`}
        >
            {cta} <ArrowRight size={12} className="group-hover:translate-x-1 transition-transform" />
        </button>
    </div>
);

export default LandingPage;

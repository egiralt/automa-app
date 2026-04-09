
import React from 'react';

interface ServicesProps {
  onSeeMoreClick: () => void;
}

const FeatureCard: React.FC<{ 
    title: string; 
    description: string; 
    icon: React.ReactNode; 
    className?: string;
}> = ({ title, description, icon, className = "" }) => (
    <div className={`group relative overflow-hidden rounded-sm border border-white/10 bg-black/40 p-6 hover:border-brand-primary/50 transition-all duration-300 hover:shadow-[0_0_15px_rgba(16,185,129,0.1)] ${className}`}>
        {/* Corner accents */}
        <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-white/20 group-hover:border-brand-primary transition-colors"></div>
        <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-white/20 group-hover:border-brand-primary transition-colors"></div>
        
        <div className="relative z-10 h-full flex flex-col justify-between">
            <div className="mb-6 p-3 bg-brand-primary/10 w-fit rounded-sm border border-brand-primary/20 text-brand-primary group-hover:text-white group-hover:bg-brand-primary group-hover:shadow-[0_0_10px_rgba(16,185,129,0.5)] transition-all duration-300">
                {icon}
            </div>
            <div>
                <h3 className="text-xl font-display font-bold text-white mb-3 uppercase tracking-wide">{title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed font-mono">{description}</p>
            </div>
        </div>
    </div>
);

const Services: React.FC<ServicesProps> = ({ onSeeMoreClick }) => {
  return (
    <section id="features" className="py-24 bg-black relative border-t border-white/5">
      
      <div className="container mx-auto px-4 sm:px-6">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-5xl font-black font-display text-white tracking-widest mb-4 uppercase">
            Ecosistema <span className="text-brand-primary drop-shadow-[0_0_5px_rgba(16,185,129,0.5)]">Automa</span>
          </h2>
          <p className="text-sm font-mono text-slate-400 max-w-2xl mx-auto">
            // SUITE DE HERRAMIENTAS_IA <br/>
            Cobertura completa de vectores estratégicos y operativos.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-[minmax(250px,auto)] max-w-6xl mx-auto">
            {/* Main Feature: Campaigns */}
            <FeatureCard 
                className="md:col-span-2"
                title="Campañas Autónomas"
                description="Define objetivos y deja que nuestros agentes generen la estrategia, el contenido, las imágenes y el calendario de publicación. Ejecución automática bajo supervisión."
                icon={<svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>}
            />

            {/* Workflows */}
            <FeatureCard 
                className="md:row-span-2"
                title="Workflows Visuales"
                description="Conecta nodos lógicos, fuentes de datos y modelos de IA en un lienzo infinito. Automatización compleja sin código."
                icon={<svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>}
            />

            {/* SEO */}
            <FeatureCard 
                title="Dashboard SEO"
                description="Monitorización en tiempo real de Core Web Vitals, sugerencias de keywords y auditoría técnica automática."
                icon={<svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>}
            />

            {/* Generative Media */}
            <FeatureCard 
                title="Estudio Multimedia"
                description="Generación de imágenes, videos y copys optimizados para cada red social al instante."
                icon={<svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>}
            />
        </div>

         <div className="text-center mt-16">
            <button
                onClick={onSeeMoreClick}
                className="inline-flex items-center space-x-2 text-brand-primary font-mono text-sm hover:text-white transition-colors border-b border-brand-primary/30 hover:border-brand-primary pb-1 uppercase tracking-wider"
            >
                <span>[ Ver matriz de servicios completa ]</span>
            </button>
        </div>
      </div>
    </section>
  );
};

export default Services;

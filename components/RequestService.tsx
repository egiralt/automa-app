
import React, { useState } from 'react';
import { User, ServiceId } from '../types';
import { SERVICES_LIST, PRICING_PLANS } from '../constants';

interface RequestServiceProps {
  user: User;
  onRequestService: (serviceId: ServiceId) => void;
}

const availableServices = SERVICES_LIST.filter(s => !s.isComingSoon);

const RequestService: React.FC<RequestServiceProps> = ({ user, onRequestService }) => {
  const [selectedService, setSelectedService] = useState<ServiceId>(availableServices[0].id);
  const [includeLogo, setIncludeLogo] = useState<boolean>(true);
  
  const currentPlan = PRICING_PLANS.find(p => p.name === user.plan);
  const selectedServiceData = SERVICES_LIST.find(s => s.id === selectedService);
  const hasLogo = !!user.companyProfile?.logoUrl;

  const renderServiceForm = () => {
    const labelClass = "block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1 font-mono";
    const inputClass = "cyber-input w-full p-2.5";

    switch(selectedService) {
      case ServiceId.NEW_CAMPAIGN:
        return (
          <form className="space-y-4">
            <div>
                <label htmlFor="objetivos" className={labelClass}>Objetivos Estratégicos</label>
                <textarea id="objetivos" name="objetivos" rows={3} className={inputClass} placeholder="Ej: Aumentar seguidores, generar leads, etc."></textarea>
            </div>
            <div>
                <label htmlFor="hashtags" className={labelClass}>Hashtags Clave</label>
                <input type="text" id="hashtags" name="hashtags" className={inputClass} placeholder="Ej: #MarketingDigital, #InteligenciaArtificial"/>
            </div>
            <div>
                <label htmlFor="canales" className={labelClass}>Canales de Despliegue</label>
                <input type="text" id="canales" name="canales" className={inputClass} placeholder="Ej: Instagram, Facebook, Blog"/>
            </div>
            <div>
                <label htmlFor="detalles" className={labelClass}>Parámetros Adicionales</label>
                <textarea id="detalles" name="detalles" rows={4} className={inputClass} placeholder="Tono de voz, público objetivo, productos a promocionar, etc."></textarea>
            </div>
            <div className="relative flex items-start pt-2">
                <div className="flex h-5 items-center">
                    <input
                        id="include-logo"
                        aria-describedby="include-logo-description"
                        name="include-logo"
                        type="checkbox"
                        checked={includeLogo && hasLogo}
                        onChange={(e) => setIncludeLogo(e.target.checked)}
                        disabled={!hasLogo}
                        className="h-4 w-4 rounded border-slate-500 bg-slate-700 text-emerald-500 focus:ring-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
                    />
                </div>
                <div className="ml-3 text-xs">
                    <label htmlFor="include-logo" className={`font-bold uppercase tracking-wide ${hasLogo ? 'text-slate-300' : 'text-slate-500'}`}>
                        Watermark Corporativo
                    </label>
                    <p id="include-logo-description" className="text-slate-500 font-mono mt-0.5">
                        {hasLogo
                            ? "El logo de su empresa se inyectará en la media generada."
                            : "REQUIERE LOGO ACTIVO EN PERFIL DE EMPRESA."
                        }
                    </p>
                </div>
            </div>
          </form>
        );
      case ServiceId.ORIGINAL_POSTS:
        return (
            <form className="space-y-4">
                <div>
                    <label htmlFor="tematicas" className={labelClass}>Temáticas Principales</label>
                    <textarea id="tematicas" name="tematicas" rows={4} className={inputClass} placeholder="Escribe las temáticas sobre las que quieres los posts, separadas por comas."></textarea>
                </div>
                <div>
                    <label htmlFor="tendencias" className={labelClass}>Tendencias a Considerar (Opcional)</label>
                    <input type="text" id="tendencias" name="tendencias" className={inputClass} placeholder="Alguna noticia o tendencia actual relevante."/>
                </div>
                 <div>
                    <label htmlFor="plataformas" className={labelClass}>Plataformas de Destino</label>
                    <input type="text" id="plataformas" name="plataformas" className={inputClass} placeholder="Ej: Blog, LinkedIn, Twitter"/>
                </div>
            </form>
        );
      default:
        return null;
    }
  }

  const handleRequestSubmit = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    onRequestService(selectedService);
  };
  
  if (!currentPlan || !selectedServiceData) {
    return <div>Cargando datos del plan...</div>;
  }
  
  const currentUsage = user.serviceUsage[selectedService] || 0;
  const usageLimit = currentPlan.limits[selectedService] ?? Infinity;
  const hasEnoughTokens = user.tokenBalance >= selectedServiceData.tokenCost;
  const isWithinUsageLimit = currentUsage < usageLimit;
  const canRequestService = hasEnoughTokens && isWithinUsageLimit;


  return (
    <div className="animate-fade-in-up pb-10">
        <div className="border-b border-white/10 pb-4 mb-6">
            <h1 className="text-3xl font-bold text-white font-display">Solicitud de Servicios</h1>
            <p className="text-xs text-slate-400 font-mono mt-1">Despliega agentes especializados para tareas de generación.</p>
        </div>

        <div className="md:grid md:grid-cols-12 md:gap-6">
            {/* Sidebar Navigation */}
            <aside className="md:col-span-4 lg:col-span-3 mb-6 md:mb-0">
                <div className="cyber-panel overflow-hidden">
                    <div className="p-4 border-b border-white/10 bg-white/[0.02]">
                        <h2 className="text-xs font-bold text-white uppercase tracking-widest">Catálogo de Agentes</h2>
                    </div>
                    <nav className="p-2 space-y-1">
                        {availableServices.map(service => {
                        const usage = user.serviceUsage[service.id] || 0;
                        const limit = currentPlan.limits[service.id] ?? 0;
                        const isActive = selectedService === service.id;
                        return (
                            <button
                                key={service.id}
                                onClick={() => setSelectedService(service.id)}
                                className={`w-full text-left p-3 rounded-sm transition-all duration-200 group border ${isActive ? 'bg-emerald-500/10 border-emerald-500/30' : 'border-transparent hover:bg-white/5 hover:border-white/10'}`}
                            >
                            <div className="flex justify-between items-center mb-1">
                                    <span className={`text-xs font-bold uppercase tracking-wide ${isActive ? 'text-emerald-400' : 'text-slate-300 group-hover:text-white'}`}>{service.title}</span>
                            </div>
                            <div className="flex justify-between items-center text-[9px] font-mono text-slate-500 uppercase">
                                    <span>Cost: {service.tokenCost} TK</span>
                                    <span className={isActive ? 'text-emerald-500' : ''}>{limit - usage} LEFT</span>
                            </div>
                            </button>
                        )})}
                    </nav>
                </div>
            </aside>

            {/* Main Form Area */}
            <main className="md:col-span-8 lg:col-span-9">
                <div className="cyber-panel">
                    <div className="p-6 border-b border-white/10 bg-white/[0.02]">
                        <h2 className="text-xl font-bold text-white font-display uppercase tracking-wider">{selectedServiceData.title}</h2>
                        <p className="text-xs text-slate-400 mt-2 font-mono leading-relaxed max-w-3xl">{selectedServiceData.description}</p>
                    </div>
                    
                    <div className="p-6">
                        {renderServiceForm()}
                    </div>

                    <div className="p-4 bg-white/[0.02] border-t border-white/10 flex justify-between items-center rounded-b-lg">
                        <div className="text-xs font-mono text-slate-500">
                            ESTIMATED TIME: <span className="text-emerald-400 font-bold">~24H</span>
                        </div>
                        <button
                            type="submit"
                            onClick={handleRequestSubmit}
                            disabled={!canRequestService}
                            className="cyber-button px-6 py-2 text-xs flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {canRequestService ? 'Inicializar Agente' : (!hasEnoughTokens ? 'Tokens Insuficientes' : 'Límite Alcanzado')}
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                        </button>
                    </div>
                </div>
            </main>
        </div>
    </div>
  );
};

export default RequestService;

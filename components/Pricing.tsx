
import React from 'react';
import { PRICING_PLANS } from '../constants';
import { PricingPlan } from '../types';

interface PricingProps {
  onSubscribe: (plan: PricingPlan) => void;
}

const FeatureIcon = () => (
  <svg className="w-4 h-4 text-brand-primary flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
  </svg>
);

const PricingCard: React.FC<{ plan: PricingPlan, onSubscribe: (plan: PricingPlan) => void }> = ({ plan, onSubscribe }) => {
  const isHighlight = plan.isMostPopular;
  
  return (
    <div className={`relative flex flex-col h-full p-8 transition-all duration-300 ${
        isHighlight 
            ? 'bg-black border border-brand-primary shadow-[0_0_30px_rgba(16,185,129,0.15)] scale-105 z-10' 
            : 'bg-black border border-white/10 hover:border-white/20'
    } rounded-sm`}>
      
      {isHighlight && (
        <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-brand-primary text-black text-[10px] font-display font-bold px-4 py-1 rounded-sm shadow-lg tracking-widest uppercase border border-brand-primary">
          Recomendado
        </div>
      )}
      
      <div className="mb-8 border-b border-white/5 pb-6">
        <h3 className={`text-xl font-display font-bold uppercase tracking-wider ${isHighlight ? 'text-brand-primary' : 'text-white'}`}>{plan.name}</h3>
        <p className="mt-4 text-xs font-mono text-slate-400 min-h-[40px]">{plan.description}</p>
      </div>

      <div className="mb-8">
        <div className="flex items-baseline">
            <span className="text-4xl font-display font-bold text-white">{plan.price}</span>
            <span className="ml-2 text-sm font-mono text-slate-500">{plan.pricePeriod}</span>
        </div>
        <div className="mt-4 flex items-center space-x-2 bg-white/5 p-2 rounded-sm border border-white/5">
            <div className="p-1 bg-brand-primary/20 rounded-sm">
                <svg className="w-3 h-3 text-brand-primary" fill="currentColor" viewBox="0 0 20 20"><path d="M13 7H7v6h6V7z" /><path fillRule="evenodd" d="M7 2a1 1 0 012 0v1h2V2a1 1 0 112 0v1h2a2 2 0 012 2v2h1a1 1 0 110 2h-1v2h1a1 1 0 110 2h-1v2a2 2 0 01-2 2h-2v1a1 1 0 11-2 0v-1H9v1a1 1 0 11-2 0v-1H5a2 2 0 01-2-2v-2H2a1 1 0 110-2h1V9H2a1 1 0 010-2h1V5a2 2 0 012-2h2V2zM5 5v10h10V5H5z" clipRule="evenodd" /></svg>
            </div>
            <span className="text-xs font-mono font-bold text-white">{plan.monthlyTokens} TOKENS</span>
        </div>
      </div>

      <ul className="space-y-4 mb-8 flex-grow">
        {plan.features.map((feature, index) => (
          <li key={index} className="flex items-start text-xs font-mono text-slate-300">
            <span className="mr-3 mt-0.5"><FeatureIcon /></span>
            <span>{feature}</span>
          </li>
        ))}
      </ul>

      <button
        onClick={() => onSubscribe(plan)}
        className={`w-full py-3 px-6 rounded-sm font-display font-bold text-xs uppercase tracking-widest transition-all duration-300 ${
          isHighlight 
            ? 'bg-brand-primary text-black hover:bg-emerald-400 hover:shadow-[0_0_15px_rgba(16,185,129,0.5)]' 
            : 'bg-transparent border border-slate-600 text-white hover:border-brand-primary hover:text-brand-primary'
        }`}
      >
        Seleccionar
      </button>
    </div>
  );
};

const Pricing: React.FC<PricingProps> = ({ onSubscribe }) => {
  return (
    <section id="pricing" className="py-24 bg-brand-dark relative border-t border-white/5">
      
      <div className="container mx-auto px-4 sm:px-6 relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-5xl font-display font-black text-white mb-4 uppercase tracking-wide">
            Arquitectura de <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-primary to-brand-secondary">Créditos</span>
          </h2>
          <p className="text-sm font-mono text-slate-400 max-w-2xl mx-auto">
            Modelo de tokens flexible. Ejecuta campañas, workflows y agentes bajo demanda.
          </p>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-6xl mx-auto items-center">
          {PRICING_PLANS.map((plan) => (
            <PricingCard key={plan.id} plan={plan} onSubscribe={onSubscribe} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Pricing;

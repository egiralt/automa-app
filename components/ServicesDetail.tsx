import React from 'react';
import { SERVICES_LIST } from '../constants';

const ServicesDetail: React.FC = () => {
  return (
    <div className="py-12 sm:py-16 bg-brand-dark animate-fade-in-up">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="text-center mb-10">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-white">Nuestros Servicios</h1>
          <p className="mt-2 text-lg text-slate-300 max-w-3xl mx-auto">
            Descubre cómo nuestros agentes de IA pueden transformar tu marketing digital. Cada servicio está diseñado para operar con máxima autonomía y eficiencia.
          </p>
        </div>
        <div className="max-w-4xl mx-auto space-y-4">
          {SERVICES_LIST.map((service, index) => (
            <div
              key={service.id}
              className={`bg-slate-900/50 p-5 rounded-xl border border-slate-700/50 ${service.isComingSoon ? 'opacity-60' : ''}`}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="flex flex-col sm:flex-row justify-between sm:items-center">
                <h2 className="text-2xl font-bold text-white">{service.title}</h2>
                {service.isComingSoon && (
                  <span className="mt-2 sm:mt-0 text-sm bg-yellow-400 text-slate-900 font-bold px-3 py-1 rounded-full self-start">PRÓXIMAMENTE</span>
                )}
              </div>
              <p className="mt-2 text-slate-300 whitespace-pre-line">{service.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ServicesDetail;
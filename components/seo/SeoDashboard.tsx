
import React, { useState } from 'react';
import { SeoProperty, SeoPropertyType } from '../../types';
import SeoPropertySelector from './SeoPropertySelector';
import AddPropertyModal from './AddPropertyModal';
import KpiCard from './KpiCard';
import KeywordCloud from './KeywordCloud';

interface SeoDashboardProps {
    properties: SeoProperty[];
    selectedPropertyId: string | null;
    onSelectProperty: (propertyId: string) => void;
    onAddProperty: (propertyData: Pick<SeoProperty, 'name' | 'url' | 'type' | 'description' | 'conversionGoals' | 'targetKeywords' | 'competitors'>) => void;
    onDeleteProperty: (propertyId: string) => void;
    companyHasGaConnection: boolean;
    isLoadingProperties: boolean;
}

type SeoTab = 'summary' | 'suggestions' | 'history' | 'reports' | 'properties';

const SeoDashboard: React.FC<SeoDashboardProps> = ({
    properties,
    selectedPropertyId,
    onSelectProperty,
    onAddProperty,
    onDeleteProperty,
    companyHasGaConnection,
    isLoadingProperties
}) => {
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [activeTab, setActiveTab] = useState<SeoTab>('summary');

    const handleAddSubmit = (data: any) => {
        onAddProperty(data);
        setIsAddModalOpen(false);
    };

    const selectedProperty = properties.find(p => p.id === selectedPropertyId);

    return (
        <div className="animate-fade-in-up pb-10">
            <div className="flex justify-between items-start mb-6 border-b border-white/10 pb-4">
                <div>
                    <h1 className="text-3xl font-bold text-white font-display">SEO Dashboard</h1>
                    <p className="text-xs text-slate-400 font-mono mt-1">Monitorización de rendimiento orgánico y técnico.</p>
                </div>
                <div className="flex items-center gap-4">
                    <button 
                        onClick={() => setIsAddModalOpen(true)}
                        className="cyber-button px-4 py-2 text-xs flex items-center gap-2"
                    >
                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                        Nueva Propiedad
                    </button>
                    <SeoPropertySelector 
                        properties={properties} 
                        selectedPropertyId={selectedPropertyId} 
                        onSelectProperty={onSelectProperty}
                        onAddProperty={() => setIsAddModalOpen(true)}
                    />
                </div>
            </div>

            {isLoadingProperties ? (
                <div className="text-center p-10 text-slate-500 font-mono text-xs animate-pulse">LOADING_PROPERTIES...</div>
            ) : !selectedProperty ? (
                <div className="text-center p-20 border border-dashed border-white/10 rounded-lg">
                    <p className="text-slate-500 mb-4">No hay propiedad seleccionada.</p>
                    <button onClick={() => setIsAddModalOpen(true)} className="cyber-button px-6 py-2 text-xs">Añadir Propiedad</button>
                </div>
            ) : (
                <div className="space-y-6">
                    {/* Placeholder content for selected property */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <KpiCard title="Salud del Sitio" metric={{ value: 92, delta: 2.5, sparkline: [80, 85, 88, 90, 92], miniInsight: "Mejora en LCP" }} />
                        <KpiCard title="Keywords Top 10" metric={{ value: 145, delta: 12, sparkline: [120, 130, 125, 140, 145], miniInsight: "Nuevas entradas" }} />
                        <KpiCard title="Backlinks" metric={{ value: 1250, delta: -0.5, sparkline: [1255, 1260, 1250, 1248, 1250], miniInsight: "Estable" }} />
                    </div>
                    
                    <div className="cyber-panel p-6">
                        <h3 className="text-lg font-bold text-white mb-4">Nube de Keywords</h3>
                        <KeywordCloud src="https://quickchart.io/wordcloud?text=seo%20marketing%20digital%20automa%20ai%20growth%20tech%20startup%20ranking%20google%20search%20console&colors=%2310b981,%233b82f6,%236366f1" />
                    </div>

                    <div className="flex justify-end mt-10">
                         <button onClick={() => onDeleteProperty(selectedProperty.id)} className="text-red-500 text-xs hover:underline">Eliminar Propiedad</button>
                    </div>
                </div>
            )}

            <AddPropertyModal 
                isOpen={isAddModalOpen} 
                onClose={() => setIsAddModalOpen(false)} 
                onSubmit={handleAddSubmit} 
                isSubmitting={false} 
            />
        </div>
    );
};

export default SeoDashboard;

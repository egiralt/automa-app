import React, { useState } from 'react';
import { Campaign, User, GoogleAnalyticsConfig } from '../types';
import AnalyticsConfiguration from './AnalyticsConfiguration';

interface CampaignSettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
    campaign: Campaign;
    user: User;
    onSaveGaConfiguration: (campaignDocumentId: string, config: Omit<GoogleAnalyticsConfig, 'isLinked'>) => void;
}

const TabButton: React.FC<{label: string, isActive: boolean, onClick: () => void}> = ({ label, isActive, onClick }) => (
    <button
        onClick={onClick}
        className={`py-2 px-3 border-b-2 text-sm font-medium whitespace-nowrap ${
        isActive
            ? 'border-brand-primary text-brand-primary'
            : 'border-transparent text-slate-400 hover:text-slate-200 hover:border-slate-400'
        }`}
    >
        {label}
    </button>
);

const CampaignSettingsModal: React.FC<CampaignSettingsModalProps> = ({
    isOpen,
    onClose,
    campaign,
    user,
    onSaveGaConfiguration,
}) => {
    const [activeTab, setActiveTab] = useState<'general' | 'analytics'>('analytics');
    
    const handleSaveGaConfig = (campaignDocumentId: string, config: Omit<GoogleAnalyticsConfig, 'isLinked'>) => {
        onSaveGaConfiguration(campaignDocumentId, config);
        onClose(); // Close modal on save
    };
    
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-[100] animate-fade-in-up" style={{ animationDuration: '0.2s' }}>
            <div className="bg-slate-900 rounded-lg w-full max-w-3xl max-h-[calc(100vh-6rem)] flex flex-col border border-slate-700/50 m-4">
                <div className="flex-shrink-0 p-3 flex items-center justify-between border-b border-slate-700/50 bg-slate-800/50 rounded-t-lg">
                    <h2 className="text-xl font-bold text-white">Configuración de Campaña: {campaign.name}</h2>
                    <button onClick={onClose} title="Cerrar" className="p-2 rounded-md hover:bg-slate-700 text-slate-300">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>

                <div className="border-b border-slate-700/50">
                    <nav className="-mb-px flex space-x-3 px-4">
                        <TabButton label="General" isActive={activeTab === 'general'} onClick={() => setActiveTab('general')} />
                        <TabButton label="Google Analytics" isActive={activeTab === 'analytics'} onClick={() => setActiveTab('analytics')} />
                    </nav>
                </div>
                
                <div className="flex-grow p-4 overflow-y-auto">
                    {activeTab === 'general' && (
                        <div>
                            <h3 className="text-lg font-bold text-white">Configuración General</h3>
                            <p className="text-slate-400 mt-2">Próximamente: Edita aquí los detalles básicos de la campaña como el nombre o las fechas.</p>
                        </div>
                    )}

                    {activeTab === 'analytics' && (
                        <div className="space-y-4">
                           {!user.isGaConnected && (
                                <div className="p-3 bg-yellow-900/50 border border-yellow-500/30 text-yellow-300 text-sm rounded-lg flex items-start space-x-2">
                                    <svg className="h-5 w-5 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                                    <p>Tu empresa no está conectada a Google. Puedes guardar los datos de la propiedad, pero para ver las analíticas automáticas, necesitarás conectar tu cuenta en la sección 'Mi Empresa' {'->'} 'Integraciones'.</p>
                                </div>
                            )}
                            <AnalyticsConfiguration
                                campaignDocumentId={campaign.documentId}
                                onSave={handleSaveGaConfig}
                                initialConfig={campaign.googleAnalytics}
                            />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CampaignSettingsModal;
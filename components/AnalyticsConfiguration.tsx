import React, { useState } from 'react';
import { GoogleAnalyticsConfig } from '../types';

interface AnalyticsConfigurationProps {
    campaignDocumentId: string;
    onSave: (campaignDocumentId: string, config: Omit<GoogleAnalyticsConfig, 'isLinked'>) => void;
    initialConfig?: GoogleAnalyticsConfig;
}

const AnalyticsConfiguration: React.FC<AnalyticsConfigurationProps> = ({
    campaignDocumentId,
    onSave,
    initialConfig
}) => {
    const [propertyId, setPropertyId] = useState<string>(initialConfig?.propertyId || '');
    // The user requested a field for "Nombre de la propiedad", which corresponds to `propertyName` in our types.
    const [propertyName, setPropertyName] = useState<string>(initialConfig?.propertyName || '');

    const handleSave = () => {
        onSave(campaignDocumentId, {
            propertyId: propertyId,
            propertyName: propertyName,
            // Pass through other existing values that are not editable on this form
            conversionEvent: initialConfig?.conversionEvent,
            campaignBudget: initialConfig?.campaignBudget,
        });
    };

    return (
        <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-600">
            <h3 className="text-xl font-bold text-white">Vincular con Google Analytics</h3>
            <p className="mt-1 text-slate-400 max-w-lg">Introduce los datos de tu propiedad de Google Analytics para habilitar el seguimiento.</p>
            
            <div className="mt-4 space-y-3 max-w-md">
                 <div>
                    <label htmlFor="ga-property-id" className="block text-sm font-medium text-slate-300 mb-1">ID de la Propiedad de GA</label>
                    <input 
                        id="ga-property-id"
                        type="text"
                        value={propertyId}
                        onChange={e => setPropertyId(e.target.value)}
                        placeholder="Ej: 9093843"
                        className="w-full bg-slate-700 text-white rounded-md p-2 focus:ring-brand-primary focus:border-brand-primary"
                    />
                </div>
                <div>
                    <label htmlFor="ga-property-name" className="block text-sm font-medium text-slate-300 mb-1">Nombre de la Propiedad en GA</label>
                    <input 
                        id="ga-property-name"
                        type="text"
                        value={propertyName}
                        onChange={e => setPropertyName(e.target.value)}
                        placeholder="Ej: Mi Web GA4"
                        className="w-full bg-slate-700 text-white rounded-md p-2 focus:ring-brand-primary focus:border-brand-primary"
                    />
                </div>
            </div>
            <div className="mt-5 flex justify-end">
                <button 
                    onClick={handleSave} 
                    disabled={!propertyId.trim() || !propertyName.trim()}
                    className="bg-brand-primary hover:bg-indigo-500 text-white font-bold py-2 px-4 rounded-lg disabled:bg-slate-600 disabled:cursor-not-allowed"
                >
                    Guardar y Vincular
                </button>
            </div>
        </div>
    );
};

export default AnalyticsConfiguration;


import React, { useState } from 'react';
import { SeoProperty, SeoPropertyType } from '../../types';

interface AddPropertyModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (propertyData: Pick<SeoProperty, 'name' | 'url' | 'type' | 'description' | 'conversionGoals' | 'targetKeywords' | 'competitors'>) => void;
    isSubmitting: boolean;
}

const AddPropertyModal: React.FC<AddPropertyModalProps> = ({ isOpen, onClose, onSubmit, isSubmitting }) => {
    const [name, setName] = useState('');
    const [url, setUrl] = useState('');
    const [type, setType] = useState<SeoPropertyType>('Sitio Corporativo');
    const [description, setDescription] = useState('');
    
    // New Fields
    const [conversionGoals, setConversionGoals] = useState('');
    const [keywordsString, setKeywordsString] = useState('');
    
    // Competitors Logic
    const [competitorInput, setCompetitorInput] = useState('');
    const [competitors, setCompetitors] = useState<string[]>([]);

    if (!isOpen) return null;

    const handleAddCompetitor = () => {
        if (competitorInput.trim()) {
            setCompetitors([...competitors, competitorInput.trim()]);
            setCompetitorInput('');
        }
    };

    const handleRemoveCompetitor = (index: number) => {
        setCompetitors(competitors.filter((_, i) => i !== index));
    };

    const handleKeyDownCompetitor = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleAddCompetitor();
        }
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        // Parse comma-separated keywords into array
        const targetKeywords = keywordsString
            .split(',')
            .map(k => k.trim())
            .filter(k => k.length > 0);

        onSubmit({ 
            name, 
            url, 
            type, 
            description,
            conversionGoals,
            targetKeywords,
            competitors
        });
        
        handleClose();
    };

    const handleClose = () => {
        setName('');
        setUrl('');
        setType('Sitio Corporativo');
        setDescription('');
        setConversionGoals('');
        setKeywordsString('');
        setCompetitors([]);
        setCompetitorInput('');
        onClose();
    }

    return (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-[100] animate-fade-in-up backdrop-blur-sm overflow-y-auto py-10" style={{ animationDuration: '0.2s' }}>
            <form onSubmit={handleSubmit} className="bg-slate-900 p-6 rounded-lg max-w-2xl w-full border border-slate-700 shadow-2xl relative my-auto">
                <button type="button" onClick={handleClose} className="absolute top-4 right-4 text-slate-500 hover:text-white transition-colors">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>

                <h2 className="text-xl font-bold text-white mb-6 border-b border-white/10 pb-3 flex items-center gap-2">
                    <span className="w-1.5 h-6 bg-emerald-500 rounded-sm"></span>
                    Registrar Propiedad Digital
                </h2>
                
                <div className="space-y-5 max-h-[70vh] overflow-y-auto custom-scrollbar pr-2">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div>
                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Identificador</label>
                            <input 
                                value={name} 
                                onChange={e => setName(e.target.value)} 
                                required 
                                placeholder="Ej: Web Corporativa"
                                className="cyber-input w-full p-2.5" 
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Tipo de Propiedad</label>
                            <select 
                                value={type} 
                                onChange={e => setType(e.target.value as SeoPropertyType)} 
                                className="cyber-input w-full p-2.5"
                            >
                                <option>Sitio Corporativo</option>
                                <option>Blog</option>
                                <option>Landing Page</option>
                                <option>Página de Producto</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">URL Raíz</label>
                        <input 
                            type="url" 
                            value={url} 
                            onChange={e => setUrl(e.target.value)} 
                            required 
                            placeholder="https://ejemplo.com" 
                            className="cyber-input w-full p-2.5" 
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Descripción del Contexto</label>
                        <textarea 
                            value={description} 
                            onChange={e => setDescription(e.target.value)} 
                            placeholder="Describe el objetivo del sitio y su audiencia para orientar al agente..."
                            rows={2}
                            className="cyber-input w-full p-2.5 resize-none" 
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div>
                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Objetivos de Conversión</label>
                            <textarea 
                                value={conversionGoals} 
                                onChange={e => setConversionGoals(e.target.value)} 
                                placeholder="Ej: Ventas, Leads, Suscripciones..."
                                rows={3}
                                className="cyber-input w-full p-2.5 resize-none" 
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Keywords Objetivo</label>
                            <textarea 
                                value={keywordsString} 
                                onChange={e => setKeywordsString(e.target.value)} 
                                placeholder="Ej: marketing digital, seo, agencias (separar por comas)"
                                rows={3}
                                className="cyber-input w-full p-2.5 resize-none" 
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Competidores Directos (URLs)</label>
                        <div className="flex gap-2 mb-3">
                            <input 
                                type="url"
                                value={competitorInput} 
                                onChange={e => setCompetitorInput(e.target.value)} 
                                onKeyDown={handleKeyDownCompetitor}
                                placeholder="https://competencia.com"
                                className="cyber-input flex-grow p-2.5" 
                            />
                            <button 
                                type="button" 
                                onClick={handleAddCompetitor}
                                className="cyber-button px-4 py-2 text-xs"
                            >
                                +
                            </button>
                        </div>
                        
                        {competitors.length > 0 && (
                            <div className="bg-slate-950/50 rounded-lg p-2 border border-slate-800 space-y-1">
                                {competitors.map((comp, index) => (
                                    <div key={index} className="flex justify-between items-center bg-slate-800/50 px-3 py-1.5 rounded border border-white/5 group">
                                        <span className="text-xs text-slate-300 font-mono truncate">{comp}</span>
                                        <button 
                                            type="button" 
                                            onClick={() => handleRemoveCompetitor(index)}
                                            className="text-slate-500 hover:text-red-400 transition-colors"
                                        >
                                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                        {competitors.length === 0 && (
                            <p className="text-[10px] text-slate-600 font-mono italic">No hay competidores añadidos para benchmarking.</p>
                        )}
                    </div>
                </div>

                <div className="mt-6 flex justify-end space-x-3 border-t border-white/10 pt-4">
                    <button type="button" onClick={handleClose} disabled={isSubmitting} className="cyber-button-secondary px-4 py-2 text-xs">Cancelar</button>
                    <button type="submit" disabled={isSubmitting || !name || !url} className="cyber-button px-6 py-2 text-xs disabled:opacity-50 disabled:cursor-not-allowed">
                        {isSubmitting ? 'Registrando...' : 'Registrar Propiedad'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default AddPropertyModal;

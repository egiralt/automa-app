
import React, { useState, useRef, useEffect } from 'react';
import { SeoProperty } from '../../types';

interface SeoPropertySelectorProps {
    properties: SeoProperty[];
    selectedPropertyId: string | null;
    onSelectProperty: (propertyId: string) => void;
    onAddProperty?: () => void;
}

const SeoPropertySelector: React.FC<SeoPropertySelectorProps> = ({ properties, selectedPropertyId, onSelectProperty, onAddProperty }) => {
    const [isOpen, setIsOpen] = useState(false);
    const wrapperRef = useRef<HTMLDivElement>(null);
    const activeProperty = properties.find(p => p.id === selectedPropertyId);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [wrapperRef]);
    
    if (!activeProperty && properties.length === 0) {
        return null; 
    }
    
    if (!activeProperty && properties.length > 0) {
        return <div className="text-xs font-mono text-slate-500 w-72 p-2 uppercase tracking-wider border border-dashed border-slate-700 rounded-sm text-center">Seleccione Propiedad</div>;
    }


    return (
        <div className="relative w-72" ref={wrapperRef}>
            <button onClick={() => setIsOpen(!isOpen)} className="cyber-input w-full p-2.5 flex items-center justify-between text-left hover:border-emerald-500/50 transition-all group rounded-sm">
                <div className="flex items-center min-w-0">
                    <img src={`https://www.google.com/s2/favicons?domain=${activeProperty.url}&sz=16`} alt="favicon" className="w-4 h-4 mr-3 flex-shrink-0 opacity-70 group-hover:opacity-100 grayscale group-hover:grayscale-0 transition-all" />
                    <span className="text-xs font-bold text-slate-200 truncate font-mono uppercase tracking-wide group-hover:text-white">{activeProperty.name}</span>
                </div>
                <svg className={`h-4 w-4 text-slate-500 group-hover:text-emerald-500 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
            </button>
            {isOpen && (
                <div className="absolute top-full mt-1 w-full cyber-panel p-1 max-h-80 overflow-y-auto custom-scrollbar z-50 shadow-2xl">
                    {properties.map(prop => (
                        <button 
                            key={prop.id}
                            onClick={() => { onSelectProperty(prop.id); setIsOpen(false); }}
                            className={`w-full text-left p-2 text-xs rounded-sm flex items-center font-mono uppercase tracking-wide mb-0.5 transition-all ${selectedPropertyId === prop.id ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'}`}
                        >
                            <img src={`https://www.google.com/s2/favicons?domain=${prop.url}&sz=16`} alt="favicon" className="w-4 h-4 mr-2 flex-shrink-0 grayscale opacity-50" />
                            <span className="truncate">{prop.name}</span>
                        </button>
                    ))}
                    
                    {onAddProperty && (
                        <>
                            <div className="h-px bg-white/10 my-1 mx-1"></div>
                            <button
                                onClick={() => { onAddProperty(); setIsOpen(false); }}
                                className="w-full text-left p-2 text-xs rounded-sm flex items-center font-mono uppercase tracking-wide text-emerald-500 hover:text-emerald-400 hover:bg-emerald-500/10 border border-transparent transition-all"
                            >
                                <svg className="w-3 h-3 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                                Nueva Propiedad
                            </button>
                        </>
                    )}
                </div>
            )}
        </div>
    );
};

export default SeoPropertySelector;

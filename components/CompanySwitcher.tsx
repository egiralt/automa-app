
import React, { useState, useRef, useEffect } from 'react';
import { UserCompany } from '../types';

interface CompanySwitcherProps {
    companies: UserCompany[];
    activeCompanyDocumentId: string | null;
    onSwitchCompany: (companyDocumentId: string) => void;
    onCreateCompany: () => void;
}

const CompanySwitcher: React.FC<CompanySwitcherProps> = ({ companies, activeCompanyDocumentId, onSwitchCompany, onCreateCompany }) => {
    const [isOpen, setIsOpen] = useState(false);
    const wrapperRef = useRef<HTMLDivElement>(null);
    const activeCompany = companies.find(c => c.documentId === activeCompanyDocumentId);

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
    
    const handleSelectCompany = (companyDocumentId: string) => {
        onSwitchCompany(companyDocumentId);
        setIsOpen(false);
    }
    
    const handleCreateCompany = () => {
        onCreateCompany();
        setIsOpen(false);
    }

    if (!activeCompany) {
        return (
            <div>
                <button onClick={handleCreateCompany} className="text-xs font-bold font-mono text-emerald-400 hover:text-emerald-300 bg-emerald-900/20 hover:bg-emerald-900/40 p-2.5 rounded-sm border border-emerald-500/30 uppercase tracking-widest transition-all shadow-[0_0_10px_rgba(16,185,129,0.1)]">
                    + Crear Empresa
                </button>
            </div>
        );
    }

    return (
        <div className="relative" ref={wrapperRef}>
            <button onClick={() => setIsOpen(!isOpen)} className="w-full cyber-input p-2 rounded-sm flex items-center justify-between text-left hover:border-emerald-500/50 transition-all group">
                <div className="flex items-center min-w-0">
                    {activeCompany.logoUrl ? (
                        <img src={activeCompany.logoUrl} alt="Logo" className="w-6 h-6 rounded-sm mr-2 flex-shrink-0 object-cover border border-white/10" />
                    ) : (
                        <div className="w-6 h-6 rounded-sm bg-slate-800 flex items-center justify-center mr-2 flex-shrink-0 border border-white/10">
                           <span className="text-[10px] font-bold text-white font-display">{activeCompany.name.charAt(0)}</span>
                        </div>
                    )}
                    <span className="text-xs font-bold text-slate-200 truncate font-mono group-hover:text-emerald-400 transition-colors uppercase tracking-wide">{activeCompany.name}</span>
                </div>
                <svg className={`h-4 w-4 text-slate-500 group-hover:text-emerald-500 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
            </button>
            {isOpen && (
                <div className="absolute top-full mt-1 w-full bg-[#0a0a0a]/95 backdrop-blur-xl rounded-sm shadow-[0_0_20px_-5px_rgba(0,0,0,0.8)] border border-emerald-500/20 z-50 p-1 max-h-60 overflow-y-auto custom-scrollbar">
                    {companies.map(company => (
                        <button 
                            key={company.documentId}
                            onClick={() => handleSelectCompany(company.documentId)}
                            className={`w-full text-left p-2 text-xs font-mono uppercase tracking-wide rounded-sm flex items-center transition-all ${activeCompanyDocumentId === company.documentId ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'}`}
                        >
                            {company.logoUrl ? (
                                <img src={company.logoUrl} alt="Logo" className="w-5 h-5 rounded-sm mr-2 object-cover" />
                             ) : (
                                <div className="w-5 h-5 rounded-sm bg-slate-800 flex items-center justify-center mr-2 flex-shrink-0">
                                   <span className="text-[9px] font-bold text-white">{company.name.charAt(0)}</span>
                                </div>
                            )}
                            <span className="truncate">{company.name}</span>
                        </button>
                    ))}
                    <div className="h-px bg-white/10 my-1"></div>
                    <button 
                        onClick={handleCreateCompany}
                        className="w-full text-left p-2 text-xs font-mono uppercase tracking-wide rounded-sm text-slate-400 hover:text-emerald-400 hover:bg-emerald-900/10 flex items-center transition-colors"
                    >
                         <svg className="w-4 h-4 mr-2 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        Crear nueva empresa
                    </button>
                </div>
            )}
        </div>
    );
};

export default CompanySwitcher;

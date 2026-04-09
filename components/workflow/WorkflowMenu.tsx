
import React, { useState } from 'react';

interface WorkflowMenuProps {
    onSave: () => void;
    onClear: () => void;
}

// Mock saved workflows
const SAVED_WORKFLOWS = [
    { id: '1', name: 'Generación de Leads LinkedIn', date: 'Hace 2 horas' },
    { id: '2', name: 'Análisis de Sentimiento', date: 'Ayer' },
    { id: '3', name: 'Auto-Respuesta Email', date: '23 Oct' },
];

const WorkflowMenu: React.FC<WorkflowMenuProps> = ({ onSave, onClear }) => {
    const [isExpanded, setIsExpanded] = useState(false);

    return (
        <div 
            className={`absolute left-0 top-0 h-full bg-slate-900/90 backdrop-blur-xl border-r border-slate-700/50 transition-all duration-300 ease-in-out z-40 flex flex-col ${isExpanded ? 'w-64' : 'w-16'}`}
        >
            {/* Toggle Button */}
            <div className="h-16 flex items-center justify-center border-b border-slate-700/50">
                <button 
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="p-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
                >
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                    </svg>
                </button>
            </div>

            {/* Actions */}
            <div className="flex flex-col p-2 space-y-2 mt-2">
                <button 
                    onClick={onSave}
                    className={`flex items-center p-2 rounded-lg hover:bg-brand-primary/20 text-slate-300 hover:text-brand-primary transition-all group ${!isExpanded ? 'justify-center' : ''}`}
                    title="Guardar Workflow"
                >
                    <svg className="w-6 h-6 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                    </svg>
                    {isExpanded && <span className="ml-3 text-sm font-medium">Guardar</span>}
                </button>

                <button 
                    onClick={onClear}
                    className={`flex items-center p-2 rounded-lg hover:bg-red-500/10 text-slate-300 hover:text-red-400 transition-all group ${!isExpanded ? 'justify-center' : ''}`}
                    title="Nuevo / Limpiar"
                >
                    <svg className="w-6 h-6 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    {isExpanded && <span className="ml-3 text-sm font-medium">Nuevo</span>}
                </button>
            </div>

            {/* Saved Workflows List */}
            <div className="flex-grow overflow-y-auto custom-scrollbar mt-4 border-t border-slate-700/50">
                {isExpanded && (
                    <div className="p-4">
                        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Guardados</h3>
                        <div className="space-y-1">
                            {SAVED_WORKFLOWS.map(wf => (
                                <button key={wf.id} className="w-full text-left p-2 rounded-lg hover:bg-slate-800 group transition-colors">
                                    <div className="text-sm font-medium text-slate-300 group-hover:text-white truncate">{wf.name}</div>
                                    <div className="text-xs text-slate-500">{wf.date}</div>
                                </button>
                            ))}
                        </div>
                    </div>
                )}
                {!isExpanded && (
                     <div className="flex flex-col items-center mt-4 space-y-4">
                         {SAVED_WORKFLOWS.map(wf => (
                            <div key={wf.id} className="w-2 h-2 rounded-full bg-slate-600" title={wf.name}></div>
                         ))}
                     </div>
                )}
            </div>

            {/* Footer Info */}
            <div className="p-4 border-t border-slate-700/50">
                 {isExpanded ? (
                     <div className="text-xs text-slate-500">v1.2.0 Beta</div>
                 ) : (
                     <div className="text-center text-xs text-slate-500">v1</div>
                 )}
            </div>
        </div>
    );
};

export default WorkflowMenu;


import React, { useState, useEffect } from 'react';
import { ApiWorkflowNode, WorkflowNode } from '../../types';

interface NodeConfigModalProps {
    isOpen: boolean;
    onClose: () => void;
    node: WorkflowNode;
    definition: ApiWorkflowNode;
    onSave: (nodeId: string, newData: any) => void;
}

const NodeConfigModal: React.FC<NodeConfigModalProps> = ({ isOpen, onClose, node, definition, onSave }) => {
    const [formData, setFormData] = useState<any>({});

    useEffect(() => {
        if (isOpen && node) {
            // Initialize form data with existing node data
            // Ensure defaults are populated if data is missing
            const initialData = { ...node.data };
            definition.parameters.forEach(p => {
                const key = p.name || p.display_name.toLowerCase().replace(/\s+/g, '_');
                if (initialData[key] === undefined && p.default !== undefined) {
                    initialData[key] = p.default;
                }
            });
            setFormData(initialData);
        }
    }, [isOpen, node, definition]);

    if (!isOpen) return null;

    const handleChange = (key: string, value: any) => {
        setFormData((prev: any) => ({ ...prev, [key]: value }));
    };

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(node.id, formData);
        onClose();
    };

    const renderInput = (param: any, paramKey: string, value: any) => {
        const type = (param.type || 'string').toLowerCase();

        if (type === 'boolean') {
            return (
                <label className="flex items-center space-x-3 cursor-pointer">
                    <div className="relative">
                        <input 
                            type="checkbox" 
                            className="sr-only peer"
                            checked={!!value}
                            onChange={(e) => handleChange(paramKey, e.target.checked)}
                        />
                        <div className="w-10 h-5 bg-slate-600 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-brand-primary"></div>
                    </div>
                    <span className="text-sm text-slate-400">{!!value ? 'Activado' : 'Desactivado'}</span>
                </label>
            );
        }

        if (type === 'enumeration') {
            return (
                <div className="relative">
                    <select 
                        className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-sm text-white focus:ring-2 focus:ring-brand-primary outline-none transition-all appearance-none"
                        value={value}
                        onChange={(e) => handleChange(paramKey, e.target.value)}
                    >
                        <option value="" disabled>Seleccionar...</option>
                        {param.options?.map((opt: string) => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-400">
                        <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                    </div>
                </div>
            );
        }

        if (type === 'integer' || type === 'float' || type === 'decimal' || type === 'number') {
            return (
                <input 
                    type="number" 
                    step={type === 'integer' ? '1' : 'any'}
                    className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-sm text-white focus:ring-2 focus:ring-brand-primary outline-none transition-all"
                    value={value}
                    onChange={(e) => handleChange(paramKey, e.target.value)}
                    required={param.required}
                />
            );
        }

        if (type === 'longtext' || type === 'json' || type === 'richtext') {
            return (
                <textarea 
                    rows={4}
                    className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-sm text-white focus:ring-2 focus:ring-brand-primary outline-none transition-all font-mono"
                    value={value}
                    onChange={(e) => handleChange(paramKey, e.target.value)}
                    required={param.required}
                />
            );
        }

        // Default to string/text input for any other type ('string', 'text', 'email', 'password', etc.)
        return (
            <input 
                type="text" 
                className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2 text-sm text-white focus:ring-2 focus:ring-brand-primary outline-none transition-all"
                value={value}
                onChange={(e) => handleChange(paramKey, e.target.value)}
                required={param.required}
            />
        );
    };

    return (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-[100] animate-fade-in-up" style={{ animationDuration: '0.2s' }} onClick={onClose}>
            <div 
                className="bg-slate-800 rounded-xl w-full max-w-lg border border-slate-600 shadow-2xl flex flex-col max-h-[85vh]" 
                onClick={e => e.stopPropagation()}
            >
                <div className="flex items-center justify-between p-4 border-b border-slate-700 bg-slate-800/50 rounded-t-xl">
                    <div className="flex items-center space-x-3">
                        <div className="p-1.5 bg-slate-700 rounded-lg">
                             <svg className="w-5 h-5 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066 2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-white">{definition.display_name}</h2>
                            <p className="text-xs text-slate-400">Configuración de Parámetros</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="text-slate-400 hover:text-white">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>

                <form onSubmit={handleSave} className="flex-grow overflow-y-auto p-6 space-y-5 custom-scrollbar">
                    {definition.parameters.length === 0 && (
                        <p className="text-slate-400 text-center italic">Este nodo no tiene parámetros configurables.</p>
                    )}
                    {definition.parameters.map((param) => {
                        const paramKey = param.name || param.display_name.toLowerCase().replace(/\s+/g, '_');
                        const value = formData[paramKey] !== undefined ? formData[paramKey] : (param.default !== undefined ? param.default : '');

                        return (
                            <div key={param.id} className="space-y-1">
                                <label className="block text-sm font-medium text-slate-300">
                                    {param.display_name}
                                    {param.required && <span className="text-red-400 ml-1">*</span>}
                                </label>
                                {renderInput(param, paramKey, value)}
                            </div>
                        );
                    })}
                </form>

                <div className="p-4 border-t border-slate-700 bg-slate-800/50 rounded-b-xl flex justify-end space-x-2">
                    <button 
                        type="button" 
                        onClick={onClose} 
                        className="px-4 py-2 text-sm font-semibold text-slate-300 hover:text-white bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors"
                    >
                        Cancelar
                    </button>
                    <button 
                        onClick={handleSave} 
                        className="px-4 py-2 text-sm font-semibold text-white bg-brand-primary hover:bg-indigo-500 rounded-lg transition-colors shadow-lg shadow-brand-primary/25"
                    >
                        Guardar Cambios
                    </button>
                </div>
            </div>
        </div>
    );
};

export default NodeConfigModal;

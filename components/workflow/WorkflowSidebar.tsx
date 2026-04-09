
import React, { useState, useEffect, useMemo } from 'react';
import { ApiWorkflowNode, ApiWorkflowNodeGroup } from '../../types';
import * as workflowService from '../../services/workflowService';

interface WorkflowSidebarProps {
    isOpen: boolean;
    onClose: () => void;
}

// Extracted NodeCard component to avoid re-creation on render and fix TS props issue
const NodeCard: React.FC<{ node: ApiWorkflowNode; onDragStart: (event: React.DragEvent, nodeType: string) => void }> = ({ node, onDragStart }) => (
    <div
        draggable
        onDragStart={(event) => onDragStart(event, node.node_type)}
        className="relative group bg-slate-800 border border-slate-700 hover:border-brand-primary/50 rounded-xl p-3 cursor-grab active:cursor-grabbing transition-all duration-200 hover:shadow-lg hover:bg-slate-700/50"
    >
        <div className="flex items-center space-x-3 mb-2">
            <div className="w-8 h-8 p-1 bg-slate-900 rounded-lg border border-slate-600 group-hover:border-brand-primary/30 transition-colors flex items-center justify-center flex-shrink-0">
                {node.icon ? (
                    <img 
                        src={node.icon} 
                        alt="" 
                        className="w-full h-full object-contain"
                        draggable={false}
                    />
                ) : (
                    <svg className="w-5 h-5 text-slate-400 group-hover:text-brand-primary transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                    </svg>
                )}
            </div>
            <span className="text-sm font-bold text-white leading-tight">{node.display_name}</span>
        </div>
        <p className="text-[10px] text-slate-400 leading-relaxed line-clamp-2">{node.description}</p>
    </div>
);

const WorkflowSidebar: React.FC<WorkflowSidebarProps> = ({ isOpen, onClose }) => {
    const [activeGroup, setActiveGroup] = useState<string | null>(null);
    const [groups, setGroups] = useState<ApiWorkflowNodeGroup[]>([]);
    const [nodes, setNodes] = useState<ApiWorkflowNode[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            if (isOpen && groups.length === 0) {
                setIsLoading(true);
                try {
                    const [fetchedGroups, fetchedNodes] = await Promise.all([
                        workflowService.getWorkflowNodeGroups(),
                        workflowService.getWorkflowNodes()
                    ]);
                    setGroups(fetchedGroups);
                    setNodes(fetchedNodes);
                    
                    if (fetchedGroups.length > 0 && !activeGroup) {
                        setActiveGroup(fetchedGroups[0].documentId);
                    }
                } catch (error) {
                    console.error("Error loading workflow data", error);
                } finally {
                    setIsLoading(false);
                }
            }
        };
        fetchData();
    }, [isOpen, groups.length, activeGroup]);

    const onDragStart = (event: React.DragEvent, nodeType: string) => {
        // IMPORTANT: We pass the `node_type` from the database.
        // The Editor must handle this type, either by matching a definition 
        // or using a generic fallback.
        event.dataTransfer.setData('application/reactflow', nodeType);
        event.dataTransfer.effectAllowed = 'move';
        
        // Delay closing slightly to allow the browser to generate the drag ghost image
        setTimeout(() => {
            onClose();
        }, 50);
    };

    // Filter nodes for the active group
    const activeNodes = useMemo(() => {
        if (!activeGroup) return [];
        // Match node's group documentId with the active group
        return nodes.filter(n => n.group?.documentId === activeGroup);
    }, [activeGroup, nodes]);

    // Helper to get category icon (based on group name for now)
    const getGroupIcon = (groupName: string) => {
        const name = groupName.toLowerCase();
        if (name.includes('fuentes') || name.includes('data')) return <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" /></svg>;
        if (name.includes('generación') || name.includes('contenido')) return <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>;
        if (name.includes('procesamiento') || name.includes('filtro')) return <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" /></svg>;
        if (name.includes('distribución') || name.includes('exportación')) return <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>;
        if (name.includes('optimización') || name.includes('seo')) return <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>;
        return <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>;
    };

    return (
        <>
            {/* Backdrop for clicking outside */}
            {isOpen && (
                <div 
                    className="absolute inset-0 z-40 bg-black/20 backdrop-blur-[1px]"
                    onClick={onClose}
                />
            )}

            {/* Panel */}
            <aside 
                className={`absolute top-4 right-4 bottom-4 w-[30rem] bg-slate-900/95 backdrop-blur-2xl border border-slate-700/50 rounded-2xl shadow-2xl z-50 transform transition-transform duration-300 ease-out flex flex-col overflow-hidden ${isOpen ? 'translate-x-0' : 'translate-x-[120%]'}`}
            >
                {/* Header */}
                <div className="p-4 border-b border-slate-700/50 flex justify-between items-center bg-slate-800/30 flex-shrink-0">
                    <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 rounded-full bg-brand-primary shadow-[0_0_10px_#6366f1]"></div>
                        <h2 className="text-lg font-bold text-white tracking-wide">Biblioteca de Nodos</h2>
                    </div>
                    <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>

                {/* Content Area - Split Pane */}
                <div className="flex flex-1 overflow-hidden">
                    
                    {/* Left Column: Vertical Groups */}
                    <div className="w-32 flex-shrink-0 bg-slate-950/30 border-r border-slate-700/50 overflow-y-auto custom-scrollbar py-2">
                        <div className="px-3 mb-2 mt-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Grupos</div>
                        {isLoading ? (
                            <div className="px-3 text-xs text-slate-500">Cargando...</div>
                        ) : (
                            <div className="space-y-1 px-2">
                                {groups.map(group => (
                                    <button
                                        key={group.documentId}
                                        onClick={() => setActiveGroup(group.documentId)}
                                        className={`w-full flex flex-col items-center justify-center py-3 px-1 rounded-lg transition-all duration-200 group ${
                                            activeGroup === group.documentId 
                                                ? 'bg-brand-primary/10 text-brand-primary border-l-2 border-brand-primary shadow-[inset_0_0_10px_rgba(99,102,241,0.1)]' 
                                                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5 border-l-2 border-transparent'
                                        }`}
                                    >
                                        <div className={`mb-1 transition-transform duration-200 ${activeGroup === group.documentId ? 'scale-110' : 'group-hover:scale-110'}`}>
                                            {getGroupIcon(group.name)}
                                        </div>
                                        <span className="text-[10px] font-medium leading-tight text-center w-full line-clamp-2">{group.name}</span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Right Column: Node List */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-6 bg-slate-900/20 custom-scrollbar">
                        {activeGroup && (
                            <div className="flex items-center justify-between pb-2 border-b border-slate-700/50">
                                <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                                    {groups.find(g => g.documentId === activeGroup)?.name || 'Nodos'}
                                </h3>
                                <span className="text-[10px] text-slate-500">
                                    {activeNodes.length} disponibles
                                </span>
                            </div>
                        )}
                        
                        {isLoading ? (
                            <div className="flex flex-col items-center justify-center py-12">
                                <svg className="animate-spin h-8 w-8 text-brand-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 gap-3">
                                {activeNodes.map(node => (
                                    <NodeCard 
                                        key={node.documentId} 
                                        node={node} 
                                        onDragStart={onDragStart} 
                                    />
                                ))}
                                {activeNodes.length === 0 && (
                                    <div className="text-center py-10">
                                        <p className="text-xs text-slate-500">No hay nodos en este grupo.</p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
                
                {/* Footer */}
                <div className="p-2 border-t border-slate-700/50 bg-slate-950/50 flex justify-between items-center px-4">
                    <span className="text-[9px] text-slate-600">API Connected</span>
                    <div className="flex space-x-1">
                        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                        <span className="text-[9px] text-emerald-500">Live</span>
                    </div>
                </div>
            </aside>
        </>
    );
};

export default WorkflowSidebar;

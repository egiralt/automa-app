
import React from 'react';
import { WorkflowNode, WorkflowEdge, ApiWorkflowNode } from '../../types';
import { CategoryColors } from './WorkflowConstants';

interface WorkflowNodeProps {
    node: WorkflowNode;
    definition: ApiWorkflowNode; // Direct API Definition
    selected: boolean;
    onUpdateData: (nodeId: string, newData: any) => void;
    onDelete: (nodeId: string) => void;
    onMouseDown: (e: React.MouseEvent, nodeId: string) => void;
    onDoubleClick: (e: React.MouseEvent, nodeId: string) => void;
    onHandleMouseDown: (e: React.MouseEvent, nodeId: string, handleId: string, type: 'input' | 'output') => void;
    onHandleMouseUp: (e: React.MouseEvent, nodeId: string, handleId: string, type: 'input' | 'output') => void;
    edges: WorkflowEdge[];
    connectionStart: { nodeId: string, handleId: string } | null;
}

const WorkflowNodeComponent: React.FC<WorkflowNodeProps> = ({
    node,
    definition,
    selected,
    onDelete,
    onMouseDown,
    onDoubleClick,
    onHandleMouseDown,
    onHandleMouseUp,
    edges,
    connectionStart
}) => {
    
    const categoryName = definition.group?.name || 'General';
    const headerGradient = CategoryColors[categoryName] || 'from-slate-500 to-slate-700';

    // Determine Node Shape based on Logic
    // Rule 1: ONLY is_trigger=true has left-rounded corners.
    // Rule 2: Sinks (Output nodes with no outputs) have right-rounded corners.
    // Rule 3: Everything else is rectangular (square corners).
    
    const isTrigger = definition.is_trigger;
    const isSink = definition.inputs.length > 0 && definition.outputs.length === 0;

    let containerRadiusClass = 'rounded-none';
    let headerRadiusClass = 'rounded-none';

    if (isTrigger) {
        // Trigger: Rounded Left, Square Right
        containerRadiusClass = 'rounded-l-2xl rounded-r-none';
        headerRadiusClass = 'rounded-tl-2xl rounded-tr-none';
    } else if (isSink) {
        // Sink: Rounded Right, Square Left
        containerRadiusClass = 'rounded-r-2xl rounded-l-none';
        headerRadiusClass = 'rounded-tr-2xl rounded-tl-none';
    } else {
        // Processor: Square all around
        containerRadiusClass = 'rounded-none';
        headerRadiusClass = 'rounded-none';
    }

    return (
        <div
            className={`absolute w-72 bg-slate-900/95 backdrop-blur-xl border shadow-2xl flex flex-col select-none ${containerRadiusClass} ${selected ? 'border-brand-primary ring-2 ring-brand-primary/50 z-50' : 'border-slate-700 z-10'}`}
            style={{ left: node.position.x, top: node.position.y }}
            onMouseDown={(e) => onMouseDown(e, node.id)}
            onDoubleClick={(e) => onDoubleClick(e, node.id)}
            onContextMenu={(e) => { e.preventDefault(); onDelete(node.id); }}
        >
            {/* Header */}
            <div className={`h-9 bg-gradient-to-r ${headerGradient} flex items-center justify-between px-3 cursor-grab active:cursor-grabbing ${headerRadiusClass}`}>
                <span className="text-[10px] font-bold text-white uppercase tracking-wider opacity-90">{categoryName}</span>
                <div className="flex items-center space-x-2">
                    {node.status === 'running' && <div className="w-2 h-2 bg-yellow-400 rounded-full animate-ping"></div>}
                    {node.status === 'success' && <div className="w-2 h-2 bg-green-400 rounded-full"></div>}
                </div>
            </div>

            {/* Body */}
            <div className="p-3 relative min-h-[80px]">
                <div className="flex items-center mb-2 pr-4">
                    {definition.icon && (
                        <img 
                            src={definition.icon} 
                            alt="" 
                            className="w-6 h-6 mr-2 object-contain flex-shrink-0"
                            draggable={false}
                        />
                    )}
                    <h3 className="text-sm font-bold text-white leading-tight">{definition.display_name}</h3>
                </div>
                
                <p className="text-[10px] text-slate-400 leading-tight mb-4 line-clamp-3">
                    {definition.description}
                </p>

                {/* Inputs (Left Handles) */}
                <div className="absolute -left-3 top-12 space-y-3 z-20">
                    {definition.inputs.map((input) => {
                        const inputId = input.id.toString();
                        const isOccupied = edges.some(e => e.target === node.id && e.targetHandle === inputId);
                        const isRestricted = (input.max_connections !== -1 && input.max_connections <= 1) && isOccupied;
                        const draggingActive = !!connectionStart;
                        const isMain = input.input_type === 'main';
                        
                        let handleClasses = "w-4 h-4 rounded-full border-2 transition-colors ";
                        const baseColor = isMain ? "bg-slate-800 border-slate-400" : "bg-slate-800 border-brand-secondary"; 
                        
                        if (draggingActive && isRestricted) {
                             handleClasses += "bg-slate-800 border-red-500 cursor-not-allowed";
                        } else if (draggingActive && !isRestricted) {
                             handleClasses += `${baseColor} hover:bg-brand-primary hover:border-brand-primary cursor-crosshair shadow-[0_0_10px_rgba(99,102,241,0.5)]`;
                        } else {
                             handleClasses += `${baseColor} hover:border-brand-primary hover:bg-brand-primary cursor-crosshair`;
                        }

                        return (
                            <div key={input.id} className="group relative flex items-center h-4">
                                <div 
                                    className={handleClasses}
                                    onMouseUp={(e) => onHandleMouseUp(e, node.id, inputId, 'input')}
                                    title={`${input.display_name}${isRestricted ? " (Ocupado)" : ""}`}
                                />
                                <span className="absolute left-5 text-[9px] text-slate-400 bg-slate-900/90 px-1.5 py-0.5 rounded border border-slate-700 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-30">
                                    {input.display_name}
                                </span>
                            </div>
                        );
                    })}
                </div>

                {/* Outputs (Right Handles) */}
                <div className="absolute -right-3 top-12 space-y-3 z-20">
                    {definition.outputs.map((output) => {
                        const outputId = output.id.toString();
                        const isMain = output.input_type === 'main';
                        const baseColor = isMain ? "bg-slate-800 border-slate-400" : "bg-slate-800 border-brand-secondary";

                        return (
                            <div key={output.id} className="group relative flex items-center justify-end h-4">
                                <div 
                                    className={`w-4 h-4 rounded-full border-2 cursor-crosshair transition-colors ${baseColor} hover:border-brand-primary hover:bg-brand-primary`}
                                    onMouseDown={(e) => onHandleMouseDown(e, node.id, outputId, 'output')}
                                    title={output.display_name}
                                />
                                 <span className="absolute right-5 text-[9px] text-slate-400 bg-slate-900/90 px-1.5 py-0.5 rounded border border-slate-700 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-30">
                                    {output.display_name}
                                 </span>
                            </div>
                        )
                    })}
                </div>

                {/* Configuration Hint */}
                <div className="absolute bottom-2 right-2 opacity-30 hover:opacity-80 transition-opacity" title="Doble click para configurar">
                    <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066 2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                </div>
                
                {/* Status Message */}
                {node.status === 'success' && (
                    <div className="text-[10px] text-green-400 pt-2 border-t border-slate-700 mt-2">
                        Completado
                    </div>
                )}
            </div>
        </div>
    );
};

export default WorkflowNodeComponent;

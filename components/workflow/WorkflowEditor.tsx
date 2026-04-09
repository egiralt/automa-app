
import React, { useState, useRef, useEffect } from 'react';
import { WorkflowNode, WorkflowEdge, ApiWorkflowNode } from '../../types';
import WorkflowNodeComponent from './WorkflowNode';
import { GRID_SIZE } from './WorkflowConstants';
import WorkflowSidebar from './WorkflowSidebar';
import WorkflowMenu from './WorkflowMenu';
import NodeConfigModal from './NodeConfigModal';
import * as workflowService from '../../services/workflowService';

const WorkflowEditor: React.FC = () => {
    const [nodes, setNodes] = useState<WorkflowNode[]>([]);
    const [edges, setEdges] = useState<WorkflowEdge[]>([]);
    const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
    
    // Available Node Types (Loaded from API)
    const [availableNodeTypes, setAvailableNodeTypes] = useState<ApiWorkflowNode[]>([]);
    
    // Panels State
    const [isRightPanelOpen, setIsRightPanelOpen] = useState(false);
    
    // Modal State
    const [editingNodeId, setEditingNodeId] = useState<string | null>(null);
    
    // Viewport State
    const [scale, setScale] = useState(1);
    const [offset, setOffset] = useState({ x: 0, y: 0 });
    const [isDraggingCanvas, setIsDraggingCanvas] = useState(false);
    const [lastMousePos, setLastMousePos] = useState({ x: 0, y: 0 });
    
    // Dragging Node State
    const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null);
    const [nodeDragOffset, setNodeDragOffset] = useState({ x: 0, y: 0 });
    
    // Connecting State
    const [connectionStart, setConnectionStart] = useState<{ nodeId: string, handleId: string, x: number, y: number } | null>(null);
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

    // Refs
    const containerRef = useRef<HTMLDivElement>(null);

    // --- INITIAL DATA FETCH ---
    useEffect(() => {
        const fetchNodeDefinitions = async () => {
            try {
                const nodesFromApi = await workflowService.getWorkflowNodes();
                setAvailableNodeTypes(nodesFromApi);
            } catch (e) {
                console.error("Failed to load node definitions for editor", e);
            }
        };
        fetchNodeDefinitions();
    }, []);

    // --- HELPERS ---
    const screenToCanvas = (screenX: number, screenY: number) => {
        if (!containerRef.current) return { x: 0, y: 0 };
        const rect = containerRef.current.getBoundingClientRect();
        return {
            x: (screenX - rect.left - offset.x) / scale,
            y: (screenY - rect.top - offset.y) / scale
        };
    };
    
    const getDefinitionForNode = (nodeType: string): ApiWorkflowNode | undefined => {
        return availableNodeTypes.find(n => n.node_type === nodeType);
    };

    const getNodePortPosition = (nodeId: string, handleId: string, type: 'input' | 'output') => {
        const node = nodes.find(n => n.id === nodeId);
        if (!node) return null;
        
        const def = getDefinitionForNode(node.type);
        if (!def) return null;

        const list = type === 'input' ? def.inputs : def.outputs;
        const index = list.findIndex(p => p.id.toString() === handleId);
        if (index === -1) return null;

        // Geometry calculations matching the WorkflowNode.tsx component EXACTLY:
        // Header is h-9 (36px)
        // Handles container is absolute at top-12 (48px) (See WorkflowNode.tsx line 73 & 99)
        // Handles have h-4 (16px) and space-y-3 (12px gap)
        
        // Y Calculation:
        // Top offset (48px) + Half Handle Height (8px) = 56px initial center
        // Step = Handle Height (16px) + Gap (12px) = 28px
        const startY = 82; 
        const stepY = 20; 
        const yOffset = startY + (index * stepY);
        
        // X Calculation:
        // Node width is w-72 (18rem = 288px)
        // Input handle: class "-left-3" (-12px). Center = -12 + 8 (radius) = -4px
        // Output handle: class "-right-3" (-12px). Right edge of handle is 12px outside container.
        // Container Width (288) + 12 = 300px (Right edge of handle)
        // Center = 300 - 8 = 292px
        
        const xOffset = type === 'input' ? -4 : 262;

        return {
            x: node.position.x + xOffset,
            y: node.position.y + yOffset
        };
    };

    // --- HANDLERS ---

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        const type = e.dataTransfer.getData('application/reactflow');
        
        const apiNode = availableNodeTypes.find(n => n.node_type === type);
        
        if (apiNode) {
            const pos = screenToCanvas(e.clientX, e.clientY);
            const newNode: WorkflowNode = {
                id: `node_${Date.now()}`,
                type,
                position: { x: pos.x - 144, y: pos.y - 40 }, // Center roughly
                data: {},
                status: 'idle'
            };
            
            // Set defaults from parameters
            apiNode.parameters.forEach(p => {
                const key = p.name || p.display_name.toLowerCase().replace(/\s+/g, '_');
                if (p.default !== undefined) {
                    newNode.data[key] = p.default;
                }
            });

            setNodes(prev => [...prev, newNode]);
            setIsRightPanelOpen(false); 
        }
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
    };

    const handleCanvasMouseDown = (e: React.MouseEvent) => {
        if (e.button === 0) { 
             if (e.target === containerRef.current || (e.target as HTMLElement).id === 'canvas-bg') {
                 setIsDraggingCanvas(true);
                 setLastMousePos({ x: e.clientX, y: e.clientY });
                 setSelectedNodeId(null);
                 if(isRightPanelOpen) setIsRightPanelOpen(false);
             }
        }
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        const currentX = e.clientX;
        const currentY = e.clientY;
        
        setMousePos(screenToCanvas(currentX, currentY));

        if (isDraggingCanvas) {
            const dx = currentX - lastMousePos.x;
            const dy = currentY - lastMousePos.y;
            setOffset(prev => ({ x: prev.x + dx, y: prev.y + dy }));
            setLastMousePos({ x: currentX, y: currentY });
        } else if (draggingNodeId) {
             const canvasPos = screenToCanvas(currentX, currentY);
             setNodes(prev => prev.map(n => {
                 if (n.id === draggingNodeId) {
                     return { 
                         ...n, 
                         position: { 
                             x: canvasPos.x - nodeDragOffset.x, 
                             y: canvasPos.y - nodeDragOffset.y 
                         } 
                     };
                 }
                 return n;
             }));
        }
    };

    const handleMouseUp = () => {
        setIsDraggingCanvas(false);
        setDraggingNodeId(null);
        setConnectionStart(null);
    };

    const handleWheel = (e: React.WheelEvent) => {
        const zoomSpeed = 0.001;
        const newScale = Math.max(0.1, Math.min(3, scale - e.deltaY * zoomSpeed));
        setScale(newScale);
    };

    const handleNodeMouseDown = (e: React.MouseEvent, nodeId: string) => {
        e.stopPropagation();
        const node = nodes.find(n => n.id === nodeId);
        if (node) {
            const mouseInCanvas = screenToCanvas(e.clientX, e.clientY);
            setNodeDragOffset({
                x: mouseInCanvas.x - node.position.x,
                y: mouseInCanvas.y - node.position.y
            });
            setDraggingNodeId(nodeId);
            setSelectedNodeId(nodeId);
            if(isRightPanelOpen) setIsRightPanelOpen(false);
        }
    };
    
    const handleNodeDoubleClick = (e: React.MouseEvent, nodeId: string) => {
        e.stopPropagation();
        setEditingNodeId(nodeId);
    };
    
    const handleUpdateNodeData = (nodeId: string, newData: any) => {
        setNodes(prev => prev.map(n => n.id === nodeId ? { ...n, data: newData } : n));
    };

    const handleDeleteNode = (nodeId: string) => {
        setNodes(prev => prev.filter(n => n.id !== nodeId));
        setEdges(prev => prev.filter(e => e.source !== nodeId && e.target !== nodeId));
    };
    
    const handleHandleMouseDown = (e: React.MouseEvent, nodeId: string, handleId: string, type: 'input' | 'output') => {
        e.stopPropagation();
        e.preventDefault();
        if (type === 'output') {
            const pos = getNodePortPosition(nodeId, handleId, 'output');
            if (pos) {
                setConnectionStart({ nodeId, handleId, x: pos.x, y: pos.y });
                if(isRightPanelOpen) setIsRightPanelOpen(false);
            }
        }
    };

    const handleHandleMouseUp = (e: React.MouseEvent, nodeId: string, handleId: string, type: 'input' | 'output') => {
        e.stopPropagation();
        if (type === 'input' && connectionStart) {
            const targetDef = getDefinitionForNode(nodes.find(n => n.id === nodeId)?.type || '');
            const targetPort = targetDef?.inputs.find(p => p.id.toString() === handleId);
            
            // Strapi defines max_connections. if -1 unlimited, if 1 single.
            const allowMultiple = targetPort?.max_connections === -1 || (targetPort?.max_connections !== undefined && targetPort.max_connections > 1);

            if (!allowMultiple) {
                const isOccupied = edges.some(e => e.target === nodeId && e.targetHandle === handleId);
                if (isOccupied) {
                    setConnectionStart(null);
                    return; 
                }
            }

            const newEdge: WorkflowEdge = {
                id: `edge_${Date.now()}`,
                source: connectionStart.nodeId,
                sourceHandle: connectionStart.handleId,
                target: nodeId,
                targetHandle: handleId
            };

            if (newEdge.source !== newEdge.target && 
                !edges.some(e => e.source === newEdge.source && e.target === newEdge.target && e.sourceHandle === newEdge.sourceHandle && e.targetHandle === newEdge.targetHandle)) {
                setEdges(prev => [...prev, newEdge]);
            }
            setConnectionStart(null);
        }
    };

    const runSimulation = async () => {
        const orderedNodes = [...nodes];
        for (const node of orderedNodes) {
             setNodes(prev => prev.map(n => n.id === node.id ? { ...n, status: 'running' } : n));
             await new Promise(r => setTimeout(r, 600));
             setNodes(prev => prev.map(n => n.id === node.id ? { ...n, status: 'success' } : n));
        }
        setTimeout(() => {
             setNodes(prev => prev.map(n => ({ ...n, status: 'idle' })));
        }, 2000);
    };

    const handleSave = () => {
        console.log("Saving Workflow:", { nodes, edges });
        alert(`Workflow guardado con ${nodes.length} nodos y ${edges.length} conexiones.`);
    };
    
    const handleClear = () => {
        if(confirm("¿Borrar todo el canvas?")) {
            setNodes([]);
            setEdges([]);
        }
    }

    const editingNode = nodes.find(n => n.id === editingNodeId);
    const editingDefinition = editingNode ? getDefinitionForNode(editingNode.type) : undefined;

    return (
        <div className="relative w-full h-full overflow-hidden bg-slate-950 animate-fade-in-up">
            <WorkflowMenu onSave={handleSave} onClear={handleClear} />
            <WorkflowSidebar isOpen={isRightPanelOpen} onClose={() => setIsRightPanelOpen(false)} />
            
            {/* Config Modal */}
            {editingNode && editingDefinition && (
                <NodeConfigModal 
                    isOpen={!!editingNodeId}
                    onClose={() => setEditingNodeId(null)}
                    node={editingNode}
                    definition={editingDefinition}
                    onSave={handleUpdateNodeData}
                />
            )}
            
            <button 
                onClick={() => setIsRightPanelOpen(!isRightPanelOpen)}
                className={`absolute top-4 right-4 z-40 p-3 rounded-full shadow-2xl transition-all duration-300 hover:scale-110 focus:outline-none border ${isRightPanelOpen ? 'bg-slate-700 border-slate-500 text-white' : 'bg-brand-primary border-brand-secondary text-white hover:bg-indigo-500'}`}
                title="Añadir Nodo"
            >
                <svg className={`w-6 h-6 transition-transform duration-300 ${isRightPanelOpen ? 'rotate-45' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
            </button>

            <div 
                ref={containerRef}
                className="w-full h-full cursor-grab active:cursor-grabbing"
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onMouseDown={handleCanvasMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onWheel={handleWheel}
            >
                <div 
                    className="w-full h-full transform-origin-0-0"
                    style={{ transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})` }}
                >
                    {/* Grid Background */}
                    <div id="canvas-bg" className="absolute inset-[-200%] w-[500%] h-[500%] opacity-20 pointer-events-none"
                        style={{ 
                            backgroundImage: 'radial-gradient(#6366f1 1px, transparent 1px)', 
                            backgroundSize: `${GRID_SIZE * scale}px ${GRID_SIZE * scale}px` 
                        }} 
                    />

                    {/* Edges */}
                    <svg className="absolute top-0 left-0 w-full h-full overflow-visible pointer-events-none">
                        {edges.map(edge => {
                            const sourcePos = getNodePortPosition(edge.source, edge.sourceHandle, 'output');
                            const targetPos = getNodePortPosition(edge.target, edge.targetHandle, 'input');
                            if (!sourcePos || !targetPos) return null;
                            
                            const pathD = `M ${sourcePos.x} ${sourcePos.y} C ${sourcePos.x + 100} ${sourcePos.y}, ${targetPos.x - 100} ${targetPos.y}, ${targetPos.x} ${targetPos.y}`;
                            
                            return (
                                <path 
                                    key={edge.id} 
                                    d={pathD} 
                                    stroke="#64748b" 
                                    strokeWidth="2" 
                                    fill="none" 
                                />
                            );
                        })}
                        {/* Dragging Connection Line */}
                        {connectionStart && (
                            <path 
                                d={`M ${connectionStart.x} ${connectionStart.y} C ${connectionStart.x + 100} ${connectionStart.y}, ${mousePos.x - 100} ${mousePos.y}, ${mousePos.x} ${mousePos.y}`} 
                                stroke="#6366f1" 
                                strokeWidth="2" 
                                strokeDasharray="5,5"
                                fill="none" 
                            />
                        )}
                    </svg>

                    {/* Nodes */}
                    {nodes.map(node => {
                        const def = getDefinitionForNode(node.type);
                        if (!def) return null;

                        return (
                            <WorkflowNodeComponent
                                key={node.id}
                                node={node}
                                definition={def}
                                selected={selectedNodeId === node.id}
                                onUpdateData={handleUpdateNodeData}
                                onDelete={handleDeleteNode}
                                onMouseDown={handleNodeMouseDown}
                                onDoubleClick={handleNodeDoubleClick}
                                onHandleMouseDown={handleHandleMouseDown}
                                onHandleMouseUp={handleHandleMouseUp}
                                edges={edges}
                                connectionStart={connectionStart ? { nodeId: connectionStart.nodeId, handleId: connectionStart.handleId } : null}
                            />
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default WorkflowEditor;

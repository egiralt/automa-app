
import React, { useState, useEffect } from 'react';
import { User, Campaign, Task, TaskStatus, TaskOrigin, TaskAssignee, TaskComment, Commenter } from '../types';
import TaskBoard from './TaskBoard';
import * as taskService from '../services/taskService';
import MarkdownRenderer from './MarkdownRenderer';


const AutomaIcon: React.FC = () => (
    <svg className="h-full w-full text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 3.785a2.25 2.25 0 013.266 0 8.25 8.25 0 016.95 6.95 2.25 2.25 0 010 3.266 8.25 8.25 0 01-6.95 6.95 2.25 2.25 0 01-3.266 0 8.25 8.25 0 01-6.95-6.95 2.25 2.25 0 010-3.266A8.25 8.25 0 019 3.785z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
);
const UserAvatar: React.FC<{ userName: string }> = ({ userName }) => (
     <div className="h-full w-full rounded-full bg-black flex items-center justify-center border border-white/20">
        <span className="text-xs font-bold text-white font-mono">{userName.charAt(0).toUpperCase()}</span>
    </div>
);


const TaskDetailModal: React.FC<{
    task: Task;
    user: User;
    onClose: () => void;
    onUpdate: (taskId: string, updates: Partial<Omit<Task, 'id' | 'origin'>>) => void;
    onDelete: (taskId: string) => void;
}> = ({ task, user, onClose, onUpdate, onDelete }) => {
    const [title, setTitle] = useState(task.title);
    const [description, setDescription] = useState(task.description || '');
    const [dueDate, setDueDate] = useState(task.dueDate ? task.dueDate.split('T')[0] : '');
    const [assignedTo, setAssignedTo] = useState<TaskAssignee>(task.assignedTo);
    const [comments, setComments] = useState<TaskComment[]>([]);
    const [isLoadingComments, setIsLoadingComments] = useState(true);
    const [newComment, setNewComment] = useState('');
    const [isPostingComment, setIsPostingComment] = useState(false);

    useEffect(() => {
        setTitle(task.title);
        setDescription(task.description || '');
        setDueDate(task.dueDate ? task.dueDate.split('T')[0] : '');
        setAssignedTo(task.assignedTo);
        
        const fetchComments = async () => {
            if (task) {
                setIsLoadingComments(true);
                try {
                    const fetchedComments = await taskService.getCommentsForTask(task.id);
                    setComments(fetchedComments);
                } catch (error) {
                    console.error("Failed to fetch comments:", error);
                } finally {
                    setIsLoadingComments(false);
                }
            }
        };
        fetchComments();
    }, [task]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onUpdate(task.id, {
            title,
            description,
            dueDate: dueDate || undefined,
            assignedTo,
        });
        onClose();
    };
    
    const handleDelete = () => {
        if (confirm('¿Estás seguro de que quieres eliminar esta tarea?')) {
            onDelete(task.id);
            onClose();
        }
    };
    
     const handlePostComment = async () => {
        if (!newComment.trim() || isPostingComment) return;
        
        setIsPostingComment(true);
        try {
            const addedComment = await taskService.addCommentToTask(task.id, newComment);
            setComments(prev => [addedComment, ...prev]);
            setNewComment('');
        } catch (error) {
            console.error("Failed to post comment:", error);
            alert("Error al publicar el comentario.");
        } finally {
            setIsPostingComment(false);
        }
    };
    
    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleString('es-ES', {
            day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
        });
    };

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-start justify-center z-[110] animate-fade-in-up p-4 sm:p-8 pt-20" style={{ animationDuration: '0.2s' }}>
            <div className="cyber-panel w-full max-w-2xl relative flex flex-col max-h-[85vh]">
                <button type="button" onClick={onClose} className="absolute top-4 right-4 text-slate-500 hover:text-white z-10">
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
                <form onSubmit={handleSubmit} className="flex flex-col flex-grow min-h-0">
                    {/* --- HEADER & FORM FIELDS --- */}
                    <div className="p-6 flex-shrink-0 bg-white/[0.02] border-b border-white/5">
                        <h2 className="text-lg font-bold font-display text-white mb-4 uppercase tracking-wider">Detalles de Tarea</h2>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-[10px] font-mono uppercase tracking-widest text-slate-500 mb-1">Título</label>
                                <input
                                    type="text"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    required
                                    className="cyber-input w-full p-2.5"
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-mono uppercase tracking-widest text-slate-500 mb-1">Descripción</label>
                                <textarea
                                    rows={3}
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    className="cyber-input w-full p-2.5"
                                />
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-[10px] font-mono uppercase tracking-widest text-slate-500 mb-1">Fecha Límite</label>
                                    <input
                                        type="date"
                                        value={dueDate}
                                        onChange={(e) => setDueDate(e.target.value)}
                                        className="cyber-input w-full p-2.5"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-mono uppercase tracking-widest text-slate-500 mb-1">Asignado a</label>
                                    <select
                                        value={assignedTo}
                                        onChange={(e) => setAssignedTo(e.target.value as TaskAssignee)}
                                        className="cyber-input w-full p-2.5"
                                    >
                                        <option value={TaskAssignee.USER}>Usuario</option>
                                        <option value={TaskAssignee.AUTOMA}>Automa</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* --- COMMENTS SECTION --- */}
                    <div className="flex-grow flex flex-col min-h-0 bg-black/20">
                        <div className="p-4 pb-0">
                            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Bitácora de Comentarios</h3>
                            <div className="flex items-start space-x-2 mb-4">
                                <div className="h-8 w-8 flex-shrink-0"><UserAvatar userName={user.name} /></div>
                                <div className="flex-grow">
                                    <textarea
                                        value={newComment}
                                        onChange={(e) => setNewComment(e.target.value)}
                                        placeholder="Añadir entrada... (Markdown soportado)"
                                        rows={2}
                                        className="cyber-input w-full p-2 text-xs"
                                    />
                                    <div className="flex justify-end mt-2">
                                        <button 
                                            type="button" 
                                            onClick={handlePostComment}
                                            disabled={!newComment.trim() || isPostingComment}
                                            className="cyber-button px-3 py-1 text-[10px] disabled:opacity-50"
                                        >
                                            {isPostingComment ? 'Transmitiendo...' : 'Registrar'}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        <div className="space-y-3 overflow-y-auto px-4 pb-4 flex-grow custom-scrollbar">
                            {isLoadingComments ? (
                                <p className="text-slate-500 text-center text-xs font-mono">Retrieving logs...</p>
                            ) : comments.length > 0 ? (
                                comments.map(comment => (
                                    <div key={comment.id} className="flex items-start space-x-3">
                                        <div className="h-6 w-6 flex-shrink-0 mt-1">
                                            {comment.commentedBy === Commenter.AUTOMA ? <div className="p-0.5 h-full w-full bg-emerald-900/20 rounded-full border border-emerald-500/30"><AutomaIcon /></div> : <UserAvatar userName={user.name} />}
                                        </div>
                                        <div className="flex-grow">
                                            <div className="flex items-baseline space-x-2 mb-1">
                                                <span className={`font-bold text-xs ${comment.commentedBy === Commenter.AUTOMA ? 'text-emerald-400' : 'text-white'}`}>{comment.commentedBy === Commenter.AUTOMA ? 'AUTOMA_AGENT' : user.name.toUpperCase()}</span>
                                                <span className="text-[9px] text-slate-600 font-mono">{formatDate(comment.createdAt)}</span>
                                            </div>
                                            <div className="text-xs text-slate-300 bg-white/5 p-2 rounded border-l-2 border-white/10">
                                                <MarkdownRenderer content={comment.comment} />
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="text-slate-600 text-center text-xs font-mono py-4">No activity recorded.</p>
                            )}
                        </div>
                    </div>
                    
                    {/* --- FOOTER --- */}
                    <div className="p-4 mt-auto flex justify-between items-center flex-shrink-0 border-t border-white/10 bg-white/[0.02]">
                        <button
                            type="button"
                            onClick={handleDelete}
                            className="text-[10px] font-bold uppercase tracking-widest text-red-500 hover:text-red-400 transition-colors"
                        >
                            [ Eliminar Tarea ]
                        </button>
                        <div className="space-x-3">
                            <button type="button" onClick={onClose} className="cyber-button-secondary px-4 py-2 text-xs">Cancelar</button>
                            <button type="submit" className="cyber-button px-4 py-2 text-xs">Guardar</button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
};

const NewTaskModal: React.FC<{ isOpen: boolean; onClose: () => void; onSubmit: (newTaskData: Omit<Task, 'id' | 'origin' | 'assignedTo'>) => void; }> = ({ isOpen, onClose, onSubmit }) => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [status, setStatus] = useState<TaskStatus>(TaskStatus.TODO);
    const [dueDate, setDueDate] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim()) {
            alert("El título es obligatorio.");
            return;
        }
        onSubmit({
            title,
            description,
            status,
            dueDate: dueDate || undefined,
        } as any);
        setTitle('');
        setDescription('');
        setStatus(TaskStatus.TODO);
        setDueDate('');
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[110] animate-fade-in-up" style={{ animationDuration: '0.2s' }}>
            <div className="cyber-panel max-w-lg w-full p-6">
                <h2 className="text-lg font-bold font-display text-white mb-6 uppercase tracking-wider border-b border-white/10 pb-2">Iniciar Nueva Tarea</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-[10px] font-mono uppercase tracking-widest text-slate-500 mb-1">Título</label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            required
                            className="cyber-input w-full p-2.5"
                            autoFocus
                        />
                    </div>
                     <div>
                        <label className="block text-[10px] font-mono uppercase tracking-widest text-slate-500 mb-1">Descripción</label>
                        <textarea
                            rows={3}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="cyber-input w-full p-2.5"
                        />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-[10px] font-mono uppercase tracking-widest text-slate-500 mb-1">Estado Inicial</label>
                            <select
                                value={status}
                                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                                className="cyber-input w-full p-2.5"
                            >
                                {Object.values(TaskStatus).map(st => <option key={st} value={st}>{st}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-[10px] font-mono uppercase tracking-widest text-slate-500 mb-1">Fecha Límite</label>
                            <input
                                type="date"
                                value={dueDate}
                                onChange={(e) => setDueDate(e.target.value)}
                                className="cyber-input w-full p-2.5"
                            />
                        </div>
                    </div>
                    <div className="mt-6 flex justify-end space-x-3">
                        <button type="button" onClick={onClose} className="cyber-button-secondary px-4 py-2 text-xs">Cancelar</button>
                        <button type="submit" className="cyber-button px-4 py-2 text-xs">Crear</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

// --- MAIN COMPONENT ---

interface TasksViewProps {
    user: User;
    tasks: Task[];
    campaigns: Campaign[];
    onUpdateTaskStatus: (taskId: string, newStatus: TaskStatus) => void;
    onAddTask: (newTask: Omit<Task, 'id' | 'origin'>) => void;
    onUpdateTask: (taskId: string, updates: Partial<Omit<Task, 'id' | 'origin'>>) => void;
    onDeleteTask: (taskId: string) => void;
}

const TasksView: React.FC<TasksViewProps> = ({ user, tasks, campaigns, onUpdateTaskStatus, onAddTask, onUpdateTask, onDeleteTask }) => {
    const [selectedTask, setSelectedTask] = useState<Task | null>(null);
    const [newTaskLaneId, setNewTaskLaneId] = useState<string | null>(null);

    const handleAddTaskSubmit = (newTaskData: Omit<Task, 'id' | 'origin' | 'assignedTo'>) => {
        const isCompanyLane = newTaskLaneId === 'company' || newTaskLaneId === null;
        
        const campaignDocumentId = isCompanyLane ? undefined : newTaskLaneId;
        const campaign = campaigns.find(c => c.documentId === campaignDocumentId);
        
        const finalTaskData = {
            ...newTaskData,
            assignedTo: TaskAssignee.USER,
            campaignDocumentId: campaignDocumentId,
            campaignName: campaign?.name,
        };

        onAddTask(finalTaskData as Omit<Task, 'id' | 'origin'>);
        setNewTaskLaneId(null);
    };

    return (
        <div className="space-y-6 animate-fade-in-up pb-10">
            <div className="border-b border-white/10 pb-4">
                <h1 className="text-3xl font-bold text-white">Tablero de Operaciones</h1>
                <p className="text-slate-400 font-mono text-xs mt-1">Gestión de tareas y asignaciones.</p>
            </div>
            <TaskBoard
                user={user}
                tasks={tasks}
                campaigns={campaigns}
                onUpdateTaskStatus={onUpdateTaskStatus}
                onNewTaskInLane={setNewTaskLaneId}
                onTaskClick={setSelectedTask}
            />
            {newTaskLaneId && (
                <NewTaskModal
                    isOpen={!!newTaskLaneId}
                    onClose={() => setNewTaskLaneId(null)}
                    onSubmit={handleAddTaskSubmit}
                />
            )}
            {selectedTask && (
                <TaskDetailModal
                    task={selectedTask}
                    user={user}
                    onClose={() => setSelectedTask(null)}
                    onUpdate={onUpdateTask}
                    onDelete={onDeleteTask}
                />
            )}
        </div>
    );
};

export default TasksView;

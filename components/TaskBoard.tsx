
import React from 'react';
import { Task, TaskStatus, CampaignStatus, User, Campaign } from '../types';
import TaskCard from './TaskCard';

interface TaskBoardProps {
    user: User;
    tasks: Task[];
    campaigns: Campaign[];
    onUpdateTaskStatus: (taskId: string, status: TaskStatus) => void;
    onNewTaskInLane: (laneId: string) => void;
    onTaskClick: (task: Task) => void;
}

const columns: TaskStatus[] = [
    TaskStatus.TODO,
    TaskStatus.IN_PROGRESS,
    TaskStatus.REVIEW,
    TaskStatus.DONE,
];

interface TaskLaneProps {
    title: string;
    laneId: string;
    tasks: Task[];
    user: User;
    onDrop: (e: React.DragEvent<HTMLDivElement>, status: TaskStatus, laneId: string) => void;
    onDragOver: (e: React.DragEvent<HTMLDivElement>) => void;
    onTaskClick: (task: Task) => void;
    onNewTaskClick: (laneId: string) => void;
}

const TaskLane: React.FC<TaskLaneProps> = ({ title, laneId, tasks, user, onDrop, onDragOver, onTaskClick, onNewTaskClick }) => {
    return (
        <div className="cyber-panel p-5 mb-8">
            <div className="flex justify-between items-center mb-5 px-2 border-b border-white/10 pb-3 bg-white/[0.02] rounded-t-lg">
                <div className="flex items-center space-x-3">
                    <div className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_5px_#10b981]"></div>
                    <h2 className="text-sm font-display font-bold text-white tracking-widest uppercase">{title}</h2>
                </div>
                 <button
                    onClick={() => onNewTaskClick(laneId)}
                    className="flex items-center space-x-1 px-3 py-1.5 rounded bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/20 hover:text-emerald-300 text-[10px] font-bold text-emerald-500 transition-all uppercase tracking-wider"
                    title="Añadir nueva tarea"
                >
                    <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>
                    <span>Nueva Tarea</span>
                </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {columns.map(status => (
                    <div
                        key={status}
                        onDrop={(e) => onDrop(e, status, laneId)}
                        onDragOver={onDragOver}
                        className="bg-black/30 p-3 rounded border border-white/5 min-h-[200px] flex flex-col transition-colors hover:border-white/10"
                    >
                        <div className="flex justify-between items-center mb-4 pb-2 border-b border-white/5">
                            <h3 className="font-mono font-bold text-slate-500 text-[10px] uppercase tracking-widest">{status}</h3>
                            <span className="bg-white/5 text-slate-400 text-[10px] px-2 py-0.5 rounded font-mono">{tasks.filter(t => t.status === status).length}</span>
                        </div>
                        <div className="space-y-2 flex-grow">
                            {tasks.filter(t => t.status === status).map(task => (
                                <TaskCard key={task.id} task={task} user={user} isReadOnly={false} onTaskClick={onTaskClick} />
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const TaskBoard: React.FC<TaskBoardProps> = ({ user, tasks, campaigns, onUpdateTaskStatus, onNewTaskInLane, onTaskClick }) => {
    
    const handleDrop = (e: React.DragEvent<HTMLDivElement>, status: TaskStatus, laneId: string) => {
        e.preventDefault();
        const taskId = e.dataTransfer.getData('taskId');
        const taskCampaignId = e.dataTransfer.getData('taskCampaignId');

        const targetCampaignId = laneId === 'company' ? '' : laneId;

        // Prevent dropping across different lanes
        if (taskCampaignId !== targetCampaignId) {
            console.warn("Attempted to move task between different lanes. Action blocked.");
            return;
        }
        
        const task = tasks.find(t => t.id === taskId);
        if (task && task.status !== status) {
            onUpdateTaskStatus(taskId, status);
        }
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
    };

    const inProgressCampaigns = campaigns.filter(c => c.status === CampaignStatus.IN_PROGRESS);
    const companyTasks = tasks.filter(t => !t.campaignDocumentId);
    
    return (
        <div className="space-y-6">
            <TaskLane
                title={user.companyProfile?.name || 'Operaciones Generales'}
                laneId="company"
                tasks={companyTasks}
                user={user}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onTaskClick={onTaskClick}
                onNewTaskClick={onNewTaskInLane}
            />
            {inProgressCampaigns.map(campaign => (
                <TaskLane
                    key={campaign.documentId}
                    title={`CAMPAÑA: ${campaign.name}`}
                    laneId={campaign.documentId}
                    tasks={tasks.filter(t => t.campaignDocumentId === campaign.documentId)}
                    user={user}
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    onTaskClick={onTaskClick}
                    onNewTaskClick={onNewTaskInLane}
                />
            ))}
        </div>
    );
};

export default TaskBoard;

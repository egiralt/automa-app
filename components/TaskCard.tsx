
import React, { useMemo } from 'react';
import { Task, TaskOrigin, User, TaskAssignee } from '../types';

interface TaskCardProps {
    task: Task;
    user: User;
    isReadOnly: boolean;
    onTaskClick: (task: Task) => void;
}

const truncateWords = (text: string = '', limit: number = 15): string => {
    if (!text) return '';
    const words = text.split(/\s+/);
    if (words.length <= limit) {
        return text;
    }
    return words.slice(0, limit).join(' ') + '...';
};

const AutomaIcon: React.FC<{ color?: string }> = ({ color = "text-slate-700" }) => (
    <svg className={`h-full w-full ${color}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 3.785a2.25 2.25 0 013.266 0 8.25 8.25 0 016.95 6.95 2.25 2.25 0 010 3.266 8.25 8.25 0 01-6.95 6.95 2.25 2.25 0 01-3.266 0 8.25 8.25 0 01-6.95-6.95 2.25 2.25 0 010-3.266A8.25 8.25 0 019 3.785z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
);

const TaskCard: React.FC<TaskCardProps> = ({ task, user, isReadOnly, onTaskClick }) => {

    const handleDragStart = (e: React.DragEvent<HTMLDivElement>, task: Task) => {
        if (isReadOnly) {
            e.preventDefault();
            return;
        }
        e.dataTransfer.setData('taskId', task.id);
        e.dataTransfer.setData('taskCampaignId', task.campaignDocumentId || '');
        e.dataTransfer.effectAllowed = 'move';
        // Add a slight tilt to the drag image if possible, usually handled by browser
    };

    const isAutomaTask = task.origin === TaskOrigin.AUTOMA;
    const isAssignedToAutoma = task.assignedTo === TaskAssignee.AUTOMA;
    
    const formatDate = (dateString?: string) => {
        if (!dateString) return '';
        try {
            return new Date(dateString).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
        } catch (e) {
            return '';
        }
    };

    // --- Post-it Logic ---
    
    // Deterministic color based on Task ID to ensure it stays the same
    const postItColor = useMemo(() => {
        const colors = [
            'bg-[#fef9c3]', // Yellow (Classic)
            'bg-[#dbeafe]', // Blue
            'bg-[#dcfce7]', // Green
            'bg-[#fce7f3]', // Pink
            'bg-[#f3e8ff]', // Purple
            'bg-[#ffedd5]', // Orange
        ];
        let hash = 0;
        for (let i = 0; i < task.id.length; i++) {
            hash = task.id.charCodeAt(i) + ((hash << 5) - hash);
        }
        return colors[Math.abs(hash) % colors.length];
    }, [task.id]);

    // Random slight rotation for "imperfect" sticking look (only purely visual)
    const rotation = useMemo(() => {
        const rot = (Math.random() * 2 - 1).toFixed(1); // Between -1 and 1 degree
        return `rotate(${rot}deg)`;
    }, []);

    const cardCursorClass = isReadOnly ? 'cursor-default' : 'cursor-grab active:cursor-grabbing';

    return (
        <div 
            draggable={!isReadOnly} 
            onDragStart={(e) => handleDragStart(e, task)} 
            onClick={() => onTaskClick(task)}
            style={{ transform: rotation }}
            className={`
                relative p-4 mb-3 
                ${postItColor} 
                text-slate-800
                shadow-md hover:shadow-xl hover:scale-[1.02] hover:z-10
                transition-all duration-200 ease-out
                ${cardCursorClass} 
                group
                font-mono
                overflow-hidden
            `}
        >
            {/* Visual Tape Effect */}
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-16 h-6 bg-white/30 backdrop-blur-[1px] rotate-[-2deg] shadow-sm pointer-events-none z-10 border-l border-r border-white/10"></div>

            {/* Header */}
            <div className="flex justify-between items-start mb-3 relative z-0">
                 <div className="h-6 w-6 rounded-full bg-slate-900/10 flex items-center justify-center border border-slate-900/5">
                     {isAutomaTask ? (
                        <div className="p-1"><AutomaIcon color="text-slate-700" /></div>
                    ) : (
                        <span className="text-[10px] font-bold text-slate-700 font-mono">{user.name.charAt(0).toUpperCase()}</span>
                    )}
                </div>
                {isAutomaTask && (
                    <span className="text-[9px] font-bold font-mono bg-slate-900/10 text-slate-700 px-1.5 py-0.5 rounded border border-slate-900/5 tracking-wider">
                        AI_GEN
                    </span>
                )}
            </div>

            {/* Content */}
            <div className="mb-4">
                <p className="text-sm font-bold text-slate-900 leading-snug break-words font-display tracking-tight">
                    {task.title}
                </p>
                 {task.description && (
                    <p className="text-[10px] mt-2 text-slate-600 break-words font-mono leading-relaxed opacity-90">
                        {truncateWords(task.description, 12)}
                    </p>
                )}
            </div>

            {/* Footer */}
            <div className="flex justify-between items-center pt-2 border-t border-slate-900/10 mt-auto">
                <div className="flex items-center space-x-1" title={`Asignado a: ${isAssignedToAutoma ? 'Automa' : 'Usuario'}`}>
                    <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">
                        {isAssignedToAutoma ? 'BOT' : 'HUM'}
                    </span>
                </div>
                
                {task.dueDate && (
                    <div className={`text-[10px] font-bold font-mono px-2 py-0.5 rounded-sm ${new Date(task.dueDate) < new Date() ? 'bg-red-500/20 text-red-700' : 'bg-slate-900/5 text-slate-600'}`}>
                        {formatDate(task.dueDate)}
                    </div>
                )}
            </div>
            
            {/* Subtle paper texture noise (optional visual flair) */}
            <div className="absolute inset-0 opacity-[0.03] pointer-events-none" 
                 style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }}>
            </div>
        </div>
    );
};

export default TaskCard;

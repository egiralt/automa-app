import React, { useState } from 'react';
import { Campaign } from '../types';

interface CalendarViewProps {
  campaigns: Campaign[];
}

const CalendarHeader: React.FC<{
    currentDate: Date;
    onPrev: () => void;
    onNext: () => void;
    onToday: () => void;
    headerText: string;
}> = ({ onPrev, onNext, onToday, headerText }) => {
    return (
        <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-white capitalize w-64 truncate">{headerText}</h2>
            <div className="flex items-center space-x-2">
                <button 
                    onClick={onToday} 
                    className="px-3 py-1.5 text-sm font-medium rounded-md transition-colors text-slate-300 hover:bg-slate-600/50 border border-slate-600"
                >
                    Hoy
                </button>
                <button onClick={onPrev} className="p-2 rounded-md hover:bg-slate-700" aria-label="Anterior">
                    <svg className="h-5 w-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                </button>
                <button onClick={onNext} className="p-2 rounded-md hover:bg-slate-700" aria-label="Siguiente">
                    <svg className="h-5 w-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                </button>
            </div>
        </div>
    );
};

const MonthView: React.FC<{ currentDate: Date; campaigns: Campaign[] }> = ({ currentDate }) => {
    const daysOfWeek = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    
    const getMonthDays = (date: Date) => {
        const year = date.getFullYear();
        const month = date.getMonth();
        const firstDayOfMonth = new Date(year, month, 1);
        
        const daysInMonth = [];
        let dayIterator = new Date(firstDayOfMonth);
        dayIterator.setDate(dayIterator.getDate() - dayIterator.getDay()); // Start from Sunday of the first week

        // Ensure a 6-week grid for consistent layout
        for (let i = 0; i < 42; i++) { 
            daysInMonth.push(new Date(dayIterator));
            dayIterator.setDate(dayIterator.getDate() + 1);
        }
        return daysInMonth;
    };
    
    const monthDays = getMonthDays(currentDate);
    const today = new Date();

    return (
        <div>
            <div className="grid grid-cols-7 text-center text-xs font-semibold text-slate-400 border-b border-slate-700">
                {daysOfWeek.map(day => <div key={day} className="py-2">{day}</div>)}
            </div>
            <div className="grid grid-cols-7">
                {monthDays.map((day, i) => {
                    const isCurrentMonth = day.getMonth() === currentDate.getMonth();
                    const isToday = day.toDateString() === today.toDateString();
                    return (
                        <div key={i} className={`relative pt-[100%] border-r border-b border-slate-700 ${isCurrentMonth ? 'bg-slate-800/50' : 'bg-slate-800/20'}`}>
                            <div className={`absolute top-1 left-1 flex h-7 w-7 items-center justify-center rounded-full text-sm ${isToday ? 'bg-brand-primary text-white font-bold' : isCurrentMonth ? 'text-slate-200' : 'text-slate-500'}`}>
                                {day.getDate()}
                            </div>
                            {/* Future campaign items would be rendered here */}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

const WeekView: React.FC<{ currentDate: Date; campaigns: Campaign[] }> = ({ currentDate }) => {
    const daysOfWeekFull = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    
    const getWeekDays = (date: Date) => {
        const startOfWeek = new Date(date);
        startOfWeek.setDate(date.getDate() - date.getDay());
        const weekDays = [];
        for(let i=0; i<7; i++) {
            const day = new Date(startOfWeek);
            day.setDate(day.getDate() + i);
            weekDays.push(day);
        }
        return weekDays;
    };

    const weekDays = getWeekDays(currentDate);
    const today = new Date();

    return (
        <div className="divide-y divide-slate-700 border border-slate-700 rounded-lg overflow-hidden">
            {weekDays.map((day, i) => {
                const isToday = day.toDateString() === today.toDateString();
                return (
                    <div key={i} className="flex min-h-[8rem] w-full">
                        <div className={`flex flex-col items-center justify-center w-24 p-2 border-r border-slate-700 ${isToday ? 'bg-brand-primary/20' : 'bg-slate-800/50'}`}>
                           <p className="text-sm text-slate-400">{daysOfWeekFull[i].substring(0,3)}</p>
                           <p className={`text-2xl font-bold ${isToday ? 'text-brand-primary' : 'text-white'}`}>{day.getDate()}</p>
                        </div>
                        <div className="flex-1 p-2 bg-slate-900/30">
                            {/* Future campaign events for this day would go here */}
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

const CalendarView: React.FC<CalendarViewProps> = ({ campaigns }) => {
  const [view, setView] = useState<'month' | 'week'>('month');
  const [currentDate, setCurrentDate] = useState(new Date());

  const handlePrev = () => {
    setCurrentDate(prevDate => {
        const newDate = new Date(prevDate);
        if (view === 'month') {
            newDate.setMonth(newDate.getMonth() - 1);
        } else {
            newDate.setDate(newDate.getDate() - 7);
        }
        return newDate;
    });
  };

  const handleNext = () => {
    setCurrentDate(prevDate => {
        const newDate = new Date(prevDate);
        if (view === 'month') {
            newDate.setMonth(newDate.getMonth() + 1);
        } else {
            newDate.setDate(newDate.getDate() + 7);
        }
        return newDate;
    });
  };
  
  const getWeekHeader = (date: Date) => {
        const startOfWeek = new Date(date);
        startOfWeek.setDate(date.getDate() - date.getDay());
        
        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 6);

        const startMonth = startOfWeek.toLocaleString('es-ES', { month: 'long' });
        const endMonth = endOfWeek.toLocaleString('es-ES', { month: 'long' });
        
        if (startMonth === endMonth) {
            return `${startOfWeek.getDate()} - ${endOfWeek.getDate()} de ${endMonth}, ${endOfWeek.getFullYear()}`;
        } else {
            return `${startOfWeek.getDate()} ${startMonth.substring(0,3)}. - ${endOfWeek.getDate()} ${endMonth.substring(0,3)}., ${endOfWeek.getFullYear()}`;
        }
    };
    
  const headerText = view === 'month'
        ? new Date(currentDate).toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })
        : getWeekHeader(currentDate);

  return (
    <div className="bg-slate-900/50 rounded-xl border border-slate-700/50 p-4 sm:p-6">
      <div className="flex flex-col sm:flex-row items-center justify-between mb-4 gap-4">
        <CalendarHeader 
            currentDate={currentDate} 
            onPrev={handlePrev} 
            onNext={handleNext}
            onToday={() => setCurrentDate(new Date())}
            headerText={headerText}
        />
        <div className="flex items-center space-x-1 bg-slate-700/50 p-1 rounded-md">
            <button onClick={() => setView('month')} className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${view === 'month' ? 'bg-brand-primary text-white' : 'text-slate-300 hover:bg-slate-600/50'}`}>Mes</button>
            <button onClick={() => setView('week')} className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${view === 'week' ? 'bg-brand-primary text-white' : 'text-slate-300 hover:bg-slate-600/50'}`}>Semana</button>
        </div>
      </div>
      
      {view === 'month' ? (
        <MonthView currentDate={currentDate} campaigns={campaigns} />
      ) : (
        <WeekView currentDate={currentDate} campaigns={campaigns} />
      )}
    </div>
  );
};

export default CalendarView;
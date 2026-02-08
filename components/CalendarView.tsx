
import React from 'react';
import { StudyPlan } from '../types';

interface CalendarViewProps {
  plans: StudyPlan[];
  onClose: () => void;
}

const CalendarView: React.FC<CalendarViewProps> = ({ plans, onClose }) => {
  const daysInMonth = 31; // Simplified for MVP
  const today = new Date().getDate();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 backdrop-blur-md bg-slate-900/20">
      <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl border border-slate-100 p-10 relative animate-in zoom-in-95 duration-300">
        <button 
          onClick={onClose}
          className="absolute top-8 right-8 text-slate-400 hover:text-slate-800 transition-colors"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="text-center mb-8">
          <h3 className="text-2xl font-outfit font-bold text-slate-800 mb-1">Consistency Calendar</h3>
          <p className="text-slate-500 text-sm">Your learning streak this month</p>
        </div>

        <div className="grid grid-cols-7 gap-3">
          {['S','M','T','W','T','F','S'].map(d => (
            <div key={d} className="text-center text-[10px] font-black text-slate-300 uppercase py-2">
              {d}
            </div>
          ))}
          {Array.from({ length: daysInMonth }).map((_, i) => {
            const day = i + 1;
            const isCompleted = plans.some(p => p.completedDayIndices.length > 0 && day < today); // Mock logic for demo
            const isToday = day === today;
            const isUpcoming = day > today;

            return (
              <div 
                key={i} 
                className={`aspect-square rounded-2xl flex items-center justify-center text-xs font-bold transition-all border ${
                  isToday ? 'border-indigo-600 text-indigo-600 ring-4 ring-indigo-50 shadow-sm' :
                  isCompleted ? 'bg-green-500 border-green-500 text-white shadow-lg shadow-green-100' :
                  isUpcoming ? 'bg-slate-50 border-slate-100 text-slate-300' :
                  'bg-red-50 border-red-100 text-red-400'
                }`}
              >
                {day}
              </div>
            );
          })}
        </div>

        <div className="mt-10 flex items-center justify-center gap-6">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Completed</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-400"></div>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Missed</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-slate-100 border border-slate-200"></div>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Upcoming</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CalendarView;


import React from 'react';
import { AppTab } from '../types';

interface HeaderProps {
  activeTab: AppTab;
  onShowCalendar: () => void;
}

const Header: React.FC<HeaderProps> = ({ activeTab, onShowCalendar }) => {
  const getTitle = () => {
    switch (activeTab) {
      case AppTab.PLANNER: return 'Study Planner';
      case AppTab.PROGRESS: return 'My Progress';
      case AppTab.CHAT: return 'Study Buddy';
      case AppTab.VOICE: return 'Voice Practice';
      case AppTab.THINKING: return 'Complex Tutor';
      default: return 'OmniStudy AI';
    }
  };

  return (
    <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-10 px-8 py-4">
      <div className="max-w-4xl mx-auto flex items-center justify-between">
        <div>
          <h2 className="text-xl font-outfit font-bold text-slate-800">{getTitle()}</h2>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={onShowCalendar}
            className="p-2.5 hover:bg-slate-50 rounded-xl transition-colors text-slate-500 border border-slate-100"
            title="View Monthly Progress"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </button>
          <div className="flex items-center gap-2 px-3 py-1.5 bg-green-50 text-green-700 text-[10px] font-bold rounded-full uppercase tracking-widest border border-green-100">
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
            Focused
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;

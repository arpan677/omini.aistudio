
import React from 'react';
import { AppTab, StudyPlan } from '../types';

interface SidebarProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  savedPlans: StudyPlan[];
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, onTabChange, savedPlans }) => {
  const menuItems = [
    { id: AppTab.PLANNER, label: 'Study Planner', icon: '📅', tip: 'Create custom roadmaps' },
    { id: AppTab.PROGRESS, label: 'My Progress', icon: '📈', tip: 'Track your learning habit' },
    { id: AppTab.CHAT, label: 'Study Buddy', icon: '💬', tip: 'Ask AI tutor anything' },
    { id: AppTab.VOICE, label: 'Voice Practice', icon: '🎙️', tip: 'Oral exam simulation' },
    { id: AppTab.THINKING, label: 'Complex Tutor', icon: '🧠', tip: 'Deep reasoning analysis' },
  ];

  return (
    <aside className="w-20 md:w-72 bg-white border-r border-slate-200 flex flex-col transition-all duration-300">
      <div className="p-6 flex items-center gap-3">
        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white text-xl shadow-lg shadow-indigo-100 font-bold">
          O
        </div>
        <h1 className="hidden md:block font-outfit font-bold text-xl tracking-tight text-slate-800">
          OmniStudy<span className="text-indigo-600">AI</span>
        </h1>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            title={item.tip}
            className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl font-medium transition-all group relative ${
              activeTab === item.id
                ? 'bg-indigo-50 text-indigo-700'
                : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
            }`}
          >
            <span className="text-xl group-hover:scale-110 transition-transform">{item.icon}</span>
            <span className="hidden md:block text-sm">{item.label}</span>
          </button>
        ))}
      </nav>

      {savedPlans.length > 0 && (
        <div className="hidden md:block px-6 py-4 border-t border-slate-100">
          <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Active Journeys</h4>
          <div className="space-y-4">
            {savedPlans.slice(0, 3).map(plan => {
              const progress = Math.round((plan.completedDayIndices.length / plan.days.length) * 100);
              return (
                <div key={plan.id} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold text-slate-700">
                    <span className="truncate">{plan.subject}</span>
                    <span>{progress}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-indigo-500 transition-all duration-1000 ease-out"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="p-4 border-t border-slate-100 hidden md:block">
        <div className="bg-slate-900 rounded-2xl p-4 text-white text-xs">
          <p className="font-bold mb-1 flex items-center gap-2">
            <span className="text-indigo-400">⚡</span> Habit Tip
          </p>
          <p className="text-slate-400 leading-relaxed">Try to mark your daily target before 10 AM to stay consistent.</p>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;

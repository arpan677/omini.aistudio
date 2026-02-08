
import React, { useState, useEffect } from 'react';
import { AppTab, StudyPlan } from './types';
import StudyPlanner from './components/StudyPlanner';
import ChatBot from './components/ChatBot';
import LiveVoice from './components/LiveVoice';
import ThinkingMode from './components/ThinkingMode';
import MyProgress from './components/MyProgress';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import CalendarView from './components/CalendarView';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.PLANNER);
  const [savedPlans, setSavedPlans] = useState<StudyPlan[]>([]);
  const [showCalendar, setShowCalendar] = useState(false);

  useEffect(() => {
    const data = localStorage.getItem('omnistudy_plans');
    if (data) setSavedPlans(JSON.parse(data));
  }, []);

  useEffect(() => {
    localStorage.setItem('omnistudy_plans', JSON.stringify(savedPlans));
  }, [savedPlans]);

  const addPlan = (plan: StudyPlan) => {
    setSavedPlans(prev => [plan, ...prev]);
    setActiveTab(AppTab.PROGRESS);
  };

  const updatePlan = (updatedPlan: StudyPlan) => {
    setSavedPlans(prev => prev.map(p => p.id === updatedPlan.id ? updatedPlan : p));
  };

  const renderContent = () => {
    switch (activeTab) {
      case AppTab.PLANNER:
        return <StudyPlanner onPlanGenerated={addPlan} />;
      case AppTab.PROGRESS:
        return <MyProgress plans={savedPlans} onUpdatePlan={updatePlan} />;
      case AppTab.CHAT:
        return <ChatBot />;
      case AppTab.VOICE:
        return <LiveVoice />;
      case AppTab.THINKING:
        return <ThinkingMode />;
      default:
        return <StudyPlanner onPlanGenerated={addPlan} />;
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden text-slate-900">
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} savedPlans={savedPlans} />
      
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <Header 
          activeTab={activeTab} 
          onShowCalendar={() => setShowCalendar(true)} 
        />
        
        <div className="flex-1 overflow-y-auto p-4 md:p-8 scroll-smooth">
          <div className="max-w-4xl mx-auto h-full">
            {renderContent()}
          </div>
        </div>

        {showCalendar && (
          <CalendarView plans={savedPlans} onClose={() => setShowCalendar(false)} />
        )}
      </main>
    </div>
  );
};

export default App;

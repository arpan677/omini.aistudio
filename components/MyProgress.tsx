
import React, { useState } from 'react';
import { StudyPlan } from '../types';

interface MyProgressProps {
  plans: StudyPlan[];
  onUpdatePlan: (plan: StudyPlan) => void;
}

const MyProgress: React.FC<MyProgressProps> = ({ plans, onUpdatePlan }) => {
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(plans[0]?.id || null);

  const selectedPlan = plans.find(p => p.id === selectedPlanId);

  const handleCompleteDay = (dayIndex: number) => {
    if (!selectedPlan) return;
    const newCompleted = [...selectedPlan.completedDayIndices, dayIndex];
    onUpdatePlan({ ...selectedPlan, completedDayIndices: newCompleted });
  };

  if (plans.length === 0) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center text-center space-y-6">
        <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center text-4xl grayscale">📈</div>
        <div>
          <h3 className="text-xl font-bold text-slate-800 mb-2">No active journeys yet</h3>
          <p className="text-slate-500 max-w-xs mx-auto">Generate your first study plan to start tracking your progress here.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {plans.map(plan => (
          <button
            key={plan.id}
            onClick={() => setSelectedPlanId(plan.id)}
            className={`flex-shrink-0 px-6 py-2.5 rounded-full text-sm font-semibold transition-all border ${
              selectedPlanId === plan.id
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-100'
                : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300'
            }`}
          >
            {plan.subject}
          </button>
        ))}
      </div>

      {selectedPlan && (
        <div className="space-y-8">
          <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm flex items-center justify-between">
            <div>
              <h3 className="text-2xl font-outfit font-bold text-slate-800 mb-1">{selectedPlan.subject}</h3>
              <p className="text-slate-500 text-sm">Target: {selectedPlan.deadline}</p>
            </div>
            <div className="text-right">
              <span className="text-4xl font-outfit font-black text-indigo-600">
                {Math.round((selectedPlan.completedDayIndices.length / selectedPlan.days.length) * 100)}%
              </span>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Total Progress</p>
            </div>
          </div>

          <div className="space-y-6">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest px-2">Daily Roadmap</h4>
            {selectedPlan.days.map((day, idx) => {
              const isCompleted = selectedPlan.completedDayIndices.includes(idx);
              const isLocked = !isCompleted && idx > 0 && !selectedPlan.completedDayIndices.includes(idx - 1);
              const isCurrent = !isCompleted && !isLocked;

              return (
                <div 
                  key={idx}
                  className={`bg-white rounded-3xl p-6 border transition-all relative ${
                    isCompleted ? 'border-green-100 opacity-60' : 
                    isLocked ? 'border-slate-100 grayscale opacity-40' : 
                    'border-indigo-100 shadow-md ring-1 ring-indigo-50'
                  }`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm ${
                        isCompleted ? 'bg-green-100 text-green-700' :
                        isLocked ? 'bg-slate-100 text-slate-400' :
                        'bg-indigo-600 text-white shadow-lg shadow-indigo-100'
                      }`}>
                        {isCompleted ? '✓' : idx + 1}
                      </div>
                      <div>
                        <h5 className="font-bold text-slate-800 m-0">Day {idx + 1} Target</h5>
                        <p className="text-xs text-slate-500 font-medium">{day.goal}</p>
                      </div>
                    </div>
                    {isCurrent && (
                      <span className="bg-indigo-50 text-indigo-600 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest">
                        Focus Today
                      </span>
                    )}
                  </div>

                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {day.tasks.map((task, tIdx) => (
                        <div key={tIdx} className="bg-slate-50/50 p-4 rounded-2xl flex items-center justify-between border border-slate-50">
                          <span className="text-sm font-medium text-slate-700">{task.title}</span>
                          <span className="text-[10px] font-bold text-slate-400 bg-white px-2 py-1 rounded-lg border border-slate-100">
                            {task.duration}
                          </span>
                        </div>
                      ))}
                    </div>
                    
                    <div className="text-sm text-slate-600 leading-relaxed bg-indigo-50/30 p-5 rounded-2xl">
                      <p className="font-bold text-indigo-900 mb-1 text-xs uppercase">Guide</p>
                      {day.explanation}
                    </div>

                    {isCurrent && (
                      <button
                        onClick={() => handleCompleteDay(idx)}
                        className="w-full bg-slate-900 hover:bg-black text-white font-bold py-4 rounded-2xl transition-all shadow-xl hover:shadow-2xl hover:-translate-y-0.5"
                      >
                        Mark Today’s Target as Completed
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default MyProgress;

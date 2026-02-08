
import React, { useState } from 'react';
import { generateStudyPlan } from '../services/geminiService';
import { StudyPlan } from '../types';

interface StudyPlannerProps {
  onPlanGenerated: (plan: StudyPlan) => void;
}

const StudyPlanner: React.FC<StudyPlannerProps> = ({ onPlanGenerated }) => {
  const [subject, setSubject] = useState('');
  const [deadline, setDeadline] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject || !deadline) return;

    setLoading(true);
    try {
      const result = await generateStudyPlan(subject, deadline);
      const newPlan: StudyPlan = {
        id: Math.random().toString(36).substr(2, 9),
        subject,
        deadline,
        days: result.data.days,
        completedDayIndices: [],
        createdAt: Date.now()
      };
      onPlanGenerated(newPlan);
    } catch (error) {
      console.error(error);
      alert("Failed to generate plan. Please check your API configuration.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto pt-12 animate-in fade-in slide-in-from-bottom-6 duration-700">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-outfit font-extrabold text-slate-900 mb-4 tracking-tight">
          What are we mastering today?
        </h1>
        <p className="text-slate-500 max-w-md mx-auto leading-relaxed">
          Tell us your goal and deadline, and OmniStudy AI will build a custom structured journey for you.
        </p>
      </div>

      <div className="bg-white rounded-[2rem] p-10 shadow-xl shadow-slate-200/50 border border-slate-100">
        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="space-y-6">
            <div className="group">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 block px-1 group-focus-within:text-indigo-600 transition-colors">
                The Subject
              </label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Molecular Biology, Modern Economics"
                className="w-full px-6 py-4 rounded-2xl border border-slate-100 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-indigo-50 focus:border-indigo-500 outline-none transition-all text-lg font-medium placeholder:text-slate-300"
              />
            </div>

            <div className="group">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 block px-1 group-focus-within:text-indigo-600 transition-colors">
                The Deadline
              </label>
              <input
                type="date"
                required
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full px-6 py-4 rounded-2xl border border-slate-100 bg-slate-50 focus:bg-white focus:ring-4 focus:ring-indigo-50 focus:border-indigo-500 outline-none transition-all text-lg font-medium"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-5 rounded-[1.25rem] shadow-2xl shadow-indigo-200 transition-all transform active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-3 text-lg"
          >
            {loading ? (
              <>
                <div className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin"></div>
                Building your roadmap...
              </>
            ) : (
              'Start My Journey'
            )}
          </button>
        </form>
      </div>

      <div className="mt-12 grid grid-cols-3 gap-6 opacity-60">
        <div className="text-center">
          <div className="text-2xl mb-2">⚡</div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Fast Generation</p>
        </div>
        <div className="text-center border-x border-slate-200">
          <div className="text-2xl mb-2">🔍</div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Search Grounded</p>
        </div>
        <div className="text-center">
          <div className="text-2xl mb-2">📈</div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Progress Tracking</p>
        </div>
      </div>
    </div>
  );
};

export default StudyPlanner;

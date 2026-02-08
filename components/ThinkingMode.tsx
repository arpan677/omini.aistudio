
import React, { useState } from 'react';
import { complexReasoning } from '../services/geminiService';

const ThinkingMode: React.FC = () => {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleReasoning = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setResult(null);
    try {
      const text = await complexReasoning(query);
      setResult(text);
    } catch (error) {
      console.error(error);
      setResult("Deep analysis failed. Please try a different query.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="bg-slate-900 rounded-3xl p-8 shadow-2xl text-white overflow-hidden relative group">
        <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
          <span className="text-8xl">🧠</span>
        </div>
        
        <h3 className="text-2xl font-outfit font-bold mb-2">Advanced Reasoning</h3>
        <p className="text-slate-400 mb-6 text-sm">Best for complex math, coding, or multi-step logic problems.</p>
        
        <textarea
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Paste a complex problem here..."
          rows={5}
          className="w-full bg-slate-800 border border-slate-700 rounded-2xl px-5 py-4 text-white placeholder:text-slate-500 focus:ring-2 focus:ring-indigo-500 outline-none transition-all mb-4"
        />
        
        <button
          onClick={handleReasoning}
          disabled={loading || !query.trim()}
          className="w-full bg-indigo-500 hover:bg-indigo-400 text-white font-bold py-4 rounded-2xl shadow-xl shadow-indigo-900/50 transition-all flex items-center justify-center gap-3 disabled:opacity-50"
        >
          {loading ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              Model is thinking...
            </>
          ) : (
            'Activate Deep Thinking'
          )}
        </button>
      </div>

      {result && (
        <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-sm animate-in fade-in slide-in-from-top-4 duration-500">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-indigo-100 rounded-lg text-indigo-600">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
            </div>
            <h4 className="font-outfit font-bold text-slate-800">Reasoned Solution</h4>
          </div>
          <div className="whitespace-pre-wrap text-slate-700 leading-relaxed font-mono text-sm bg-slate-50 p-6 rounded-2xl border border-slate-100">
            {result}
          </div>
        </div>
      )}
    </div>
  );
};

export default ThinkingMode;

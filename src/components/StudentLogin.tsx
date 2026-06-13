import React, { useState } from 'react';
import { User, ArrowRight } from 'lucide-react';

interface StudentLoginProps {
  onLogin: (name: string) => void;
}

export function StudentLogin({ onLogin }: StudentLoginProps) {
  const [name, setName] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onLogin(name.trim());
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-200 p-8 space-y-8 animate-fade-in-up">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto">
            <User size={32} />
          </div>
          <h1 className="text-3xl font-bold text-slate-800">Welcome!</h1>
          <p className="text-slate-500">Please enter your name to start learning Operating Systems Memory Management.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label htmlFor="studentName" className="block text-sm font-medium text-slate-700 ml-1">
              Your Name
            </label>
            <input
              id="studentName"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. John Doe"
              className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all text-slate-800 text-lg placeholder:text-slate-400"
            />
          </div>

          <button
            type="submit"
            disabled={!name.trim()}
            className="w-full py-4 px-6 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed text-white rounded-2xl font-semibold text-lg flex items-center justify-center gap-2 transition-colors active:scale-[0.98]"
          >
            <span>Start Learning</span>
            <ArrowRight size={20} />
          </button>
        </form>
      </div>
    </div>
  );
}

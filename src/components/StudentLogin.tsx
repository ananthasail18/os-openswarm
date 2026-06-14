import React, { useState } from 'react';
import { User, LogIn, AlertTriangle } from 'lucide-react';

interface StudentLoginProps {
  onLogin: (name: string, uid?: string) => void;
}

export function StudentLogin({ onLogin }: StudentLoginProps) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Please enter your name to continue.");
      return;
    }
    if (name.length < 2) {
      setError("Name must be at least 2 characters long.");
      return;
    }
    
    // Generate a unique ID for this device if it doesn't exist
    let localUid = localStorage.getItem("os_memory_uid");
    if (!localUid) {
      localUid = crypto.randomUUID();
      localStorage.setItem("os_memory_uid", localUid);
    }

    onLogin(name.trim(), localUid);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-200 p-8 space-y-8 animate-fade-in-up">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mx-auto">
            <User size={32} />
          </div>
          <h1 className="text-3xl font-bold text-slate-800">Welcome!</h1>
          <p className="text-slate-500">Please enter your name to start learning Operating Systems Memory Management.</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="studentName" className="text-sm font-bold text-slate-700 uppercase tracking-wider">
              Student Name
            </label>
            <input
              id="studentName"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError("");
              }}
              placeholder="e.g. John Doe"
              className="w-full px-4 py-4 rounded-xl border-2 border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/20 transition-all font-medium text-slate-900 placeholder-slate-400 outline-none"
              autoFocus
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 text-red-600 text-sm font-medium bg-red-50 p-3 rounded-xl border border-red-100">
              <AlertTriangle size={16} />
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full py-4 px-6 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl font-bold text-lg flex items-center justify-center gap-2 transition-colors active:scale-[0.98]"
          >
            <span>Enter Simulator</span>
            <LogIn size={20} />
          </button>
        </form>
      </div>
    </div>
  );
}

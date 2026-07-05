import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Server } from 'lucide-react';

function App() {
  const [backendStatus, setBackendStatus] = useState({ loading: true, data: null, error: null });

  useEffect(() => {
    axios.get('/api/health')
      .then(res => {
        setBackendStatus({ loading: false, data: res.data, error: null });
      })
      .catch(err => {
        setBackendStatus({ loading: false, data: null, error: err.message });
      });
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-dark-bg text-dark-text">
      <div className="max-w-md w-full bg-dark-card border border-dark-border rounded-2xl p-8 shadow-2xl transition-transform hover:scale-[1.01] duration-300">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-brand-600/10 rounded-xl border border-brand-500/20">
            <span className="text-3xl">⚡</span>
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-brand-400 to-purple-500 bg-clip-text text-transparent">
              PromptHub AI
            </h1>
            <p className="text-xs text-dark-muted font-medium uppercase tracking-wider">AI Prompt Marketplace</p>
          </div>
        </div>

        <p className="text-sm text-dark-muted mb-8 leading-relaxed">
          Welcome to the initial environment setup. The frontend dev environment (React + Vite + Tailwind CSS) is active and running.
        </p>

        <div className="space-y-4">
          <div className="flex items-start gap-3 p-4 rounded-xl bg-[#0b0f19] border border-dark-border">
            <Server className="w-5 h-5 text-brand-400 mt-0.5" />
            <div className="flex-1">
              <h3 className="text-sm font-semibold text-gray-200">Backend Server (Port 5001)</h3>
              {backendStatus.loading && (
                <span className="inline-block mt-1 text-xs text-amber-400 animate-pulse">Connecting to backend...</span>
              )}
              {backendStatus.data && (
                <div className="mt-1">
                  <span className="inline-block text-xs bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-full font-medium">
                    Online
                  </span>
                  <p className="text-xs text-dark-muted mt-1">{backendStatus.data.message}</p>
                </div>
              )}
              {backendStatus.error && (
                <div className="mt-1">
                  <span className="inline-block text-xs bg-rose-500/10 text-rose-400 px-2 py-0.5 rounded-full font-medium">
                    Offline
                  </span>
                  <p className="text-xs text-rose-400 mt-1">Failed to connect: {backendStatus.error}</p>
                  <p className="text-[10px] text-dark-muted mt-0.5">Please check if server has been started.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-dark-border text-center">
          <p className="text-xs text-dark-muted">DBMS Course Project Setup • Phase 1 Complete</p>
        </div>
      </div>
    </div>
  );
}

export default App;

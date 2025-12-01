
import React, { useState, useEffect } from 'react';
import {
  User, CheckCircle, Search, Activity, Calendar,
  Play, Square, MapPin, Zap, AlertTriangle,
  Download, Clock, Navigation, Map as MapIcon, Users, ChevronRight
} from 'lucide-react';
import { Agent, ShiftStatus } from '../types';

// --- PREMIUM STYLES (Scoped) ---
const STYLES = `
  .shift-theme {
    --primary: #00D9FF;
    --primary-glow: rgba(0, 217, 255, 0.5);
    --bg-dark: #0B1120;
    --glass: rgba(15, 23, 42, 0.7);
    --glass-border: rgba(255, 255, 255, 0.1);
    font-family: 'Inter', sans-serif;
  }

  .shift-container {
    background-color: var(--bg-dark);
    background-image: 
      radial-gradient(at 0% 0%, rgba(0, 217, 255, 0.15) 0px, transparent 50%),
      radial-gradient(at 100% 100%, rgba(124, 58, 237, 0.15) 0px, transparent 50%);
    min-height: 100%;
    color: white;
    padding-bottom: 100px; /* Space for bottom dock */
  }

  .glass-panel {
    background: var(--glass);
    backdrop-filter: blur(16px);
    border: 1px solid var(--glass-border);
    border-radius: 20px;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
  }

  .action-btn {
    background: linear-gradient(135deg, rgba(255,255,255,0.1), rgba(255,255,255,0.05));
    border: 1px solid var(--glass-border);
    border-radius: 16px;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    position: relative;
    overflow: hidden;
  }

  .action-btn:active {
    transform: scale(0.96);
  }

  .action-btn.primary {
    background: linear-gradient(135deg, #00D9FF 0%, #0066FF 100%);
    border: none;
    box-shadow: 0 4px 20px rgba(0, 217, 255, 0.4);
  }

  .dock-container {
    background: rgba(15, 23, 42, 0.9);
    backdrop-filter: blur(20px);
    border-top: 1px solid var(--glass-border);
    padding-bottom: env(safe-area-inset-bottom);
  }

  .dock-item {
    position: relative;
    transition: all 0.3s;
    color: #94A3B8;
  }

  .dock-item.active {
    color: #00D9FF;
    transform: translateY(-4px);
  }

  .dock-item.active::after {
    content: '';
    position: absolute;
    bottom: -8px;
    left: 50%;
    transform: translateX(-50%);
    width: 4px;
    height: 4px;
    background: #00D9FF;
    border-radius: 50%;
    box-shadow: 0 0 8px #00D9FF;
  }

  .pulse-ring {
    position: absolute;
    border-radius: 50%;
    animation: pulse-ring 2s cubic-bezier(0.215, 0.61, 0.355, 1) infinite;
  }

  @keyframes pulse-ring {
    0% { transform: scale(0.8); opacity: 0.5; box-shadow: 0 0 0 0 rgba(0, 217, 255, 0.7); }
    70% { transform: scale(1); opacity: 0; box-shadow: 0 0 0 20px rgba(0, 217, 255, 0); }
    100% { transform: scale(0.8); opacity: 0; }
  }
`;

interface ShiftDashboardProps {
  agents?: Agent[];
  onNavigate?: (view: any) => void;
}

const ShiftDashboard: React.FC<ShiftDashboardProps> = ({ agents = [], onNavigate }) => {
  const [activeView, setActiveView] = useState<'HOME' | 'CHECKIN' | 'INTEL' | 'STATS'>('HOME');
  const [isShiftActive, setIsShiftActive] = useState(false);
  const [shiftStartTime, setShiftStartTime] = useState<Date | null>(null);
  const [duration, setDuration] = useState('00:00:00');

  // Mock Data
  const [checkIns, setCheckIns] = useState(12);
  const [distance, setDistance] = useState(45.2);

  // Timer Logic
  useEffect(() => {
    let interval: any;
    if (isShiftActive && shiftStartTime) {
      interval = setInterval(() => {
        const now = new Date();
        const diff = now.getTime() - shiftStartTime.getTime();
        const hrs = Math.floor(diff / 3600000);
        const mins = Math.floor((diff % 3600000) / 60000);
        const secs = Math.floor((diff % 60000) / 1000);
        setDuration(`${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`);
        setDistance(prev => prev + 0.005);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isShiftActive, shiftStartTime]);

  const toggleShift = () => {
    if (isShiftActive) {
      if (window.confirm('End current shift?')) {
        setIsShiftActive(false);
        setShiftStartTime(null);
      }
    } else {
      setIsShiftActive(true);
      setShiftStartTime(new Date());
    }
  };

  const renderHome = () => (
    <div className="space-y-6 animate-fade-in">
      {/* 1. Status Card */}
      <div className="glass-panel p-6 relative overflow-hidden">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-3xl font-bold font-heading text-white">My Shift</h2>
            <p className="text-slate-400 text-sm">
              {isShiftActive ? '🟢 Active Now' : '⚪ Offline'}
            </p>
          </div>
          <button
            onClick={toggleShift}
            className={`w-16 h-16 rounded-full flex items-center justify-center shadow-2xl transition-all ${isShiftActive ? 'bg-red-500 hover:bg-red-600' : 'bg-[#00D9FF] hover:bg-[#00b8d9]'}`}
          >
            {isShiftActive ? <Square fill="white" size={24} /> : <Play fill="white" size={28} className="ml-1" />}
          </button>
        </div>

        {/* HUD Stats */}
        <div className="grid grid-cols-3 gap-4 text-center">
          <div className="p-3 bg-white/5 rounded-xl">
            <div className="text-xs text-slate-400 uppercase tracking-wider mb-1">Duration</div>
            <div className="text-xl font-mono font-bold text-[#00D9FF]">{duration}</div>
          </div>
          <div className="p-3 bg-white/5 rounded-xl">
            <div className="text-xs text-slate-400 uppercase tracking-wider mb-1">Distance</div>
            <div className="text-xl font-mono font-bold text-emerald-400">{distance.toFixed(1)} <span className="text-xs">km</span></div>
          </div>
          <div className="p-3 bg-white/5 rounded-xl">
            <div className="text-xs text-slate-400 uppercase tracking-wider mb-1">Check-Ins</div>
            <div className="text-xl font-mono font-bold text-purple-400">{checkIns}</div>
          </div>
        </div>
      </div>

      {/* 2. Map Connection Card */}
      <div
        onClick={() => onNavigate && onNavigate('OPERATIONS_MAP')}
        className="glass-panel p-1 relative h-32 group cursor-pointer overflow-hidden"
      >
        <div className="absolute inset-0 bg-[url('https://api.mapbox.com/styles/v1/mapbox/dark-v10/static/76.2673,9.9312,13,0/600x200?access_token=pk.mock')] bg-cover bg-center opacity-50 group-hover:opacity-70 transition-opacity"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-slate-900/90 to-transparent flex items-center p-6">
          <div>
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              <MapIcon size={20} className="text-[#00D9FF]" /> Operations Map
            </h3>
            <p className="text-sm text-slate-300 mt-1">View live positions & territories</p>
          </div>
          <div className="ml-auto bg-white/10 p-2 rounded-full backdrop-blur-md group-hover:bg-[#00D9FF] group-hover:text-black transition-colors">
            <ChevronRight size={24} />
          </div>
        </div>
      </div>

      {/* 3. Quick Actions Grid */}
      <div className="grid grid-cols-2 gap-4">
        <button
          onClick={() => setActiveView('CHECKIN')}
          className="action-btn p-6 flex flex-col items-center justify-center gap-3 text-center group hover:border-[#00D9FF]"
        >
          <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center group-hover:scale-110 transition-transform">
            <CheckCircle size={24} />
          </div>
          <span className="font-bold text-lg">New Check-In</span>
        </button>

        <button
          onClick={() => setActiveView('INTEL')}
          className="action-btn p-6 flex flex-col items-center justify-center gap-3 text-center group hover:border-purple-500"
        >
          <div className="w-12 h-12 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center group-hover:scale-110 transition-transform">
            <Search size={24} />
          </div>
          <span className="font-bold text-lg">Report Intel</span>
        </button>
      </div>

      {/* 4. Team Status */}
      <div className="glass-panel p-6">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <Users size={18} className="text-[#00D9FF]" /> Nearby Agents
        </h3>
        <div className="space-y-4">
          {agents.slice(0, 3).map(agent => (
            <div key={agent.id} className="flex items-center gap-3 pb-3 border-b border-white/5 last:border-0 last:pb-0">
              <div className="relative">
                <img src={agent.avatar} alt={agent.name} className="w-10 h-10 rounded-full border border-white/10" />
                <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-slate-900 ${agent.status === 'ON_CLOCK' ? 'bg-emerald-500' : 'bg-slate-500'}`}></div>
              </div>
              <div className="flex-1">
                <div className="font-bold text-sm">{agent.name}</div>
                <div className="text-xs text-slate-400">{agent.role}</div>
              </div>
              <button className="p-2 hover:bg-white/10 rounded-full text-[#00D9FF]">
                <Navigation size={16} />
              </button>
            </div>
          ))}
          {agents.length === 0 && <p className="text-slate-500 text-sm">No active agents nearby.</p>}
        </div>
      </div>
    </div>
  );

  const renderCheckIn = () => (
    <div className="animate-fade-in h-full flex flex-col">
      <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
        <button onClick={() => setActiveView('HOME')} className="p-2 hover:bg-white/10 rounded-full"><ChevronRight className="rotate-180" /></button>
        Station Check-In
      </h2>
      <div className="glass-panel p-6 flex-1">
        <form className="space-y-6">
          <div>
            <label className="text-sm text-slate-400 mb-2 block">Station Name</label>
            <input type="text" className="w-full bg-slate-900/50 border border-white/10 rounded-xl p-4 text-white focus:border-[#00D9FF] outline-none transition-colors" placeholder="e.g. Lulu Mall Charger" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <button type="button" className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 font-bold hover:bg-emerald-500/20">Operational</button>
            <button type="button" className="p-4 rounded-xl border border-red-500/30 bg-red-500/10 text-red-400 font-bold hover:bg-red-500/20">Broken</button>
          </div>
          <button type="button" onClick={() => { alert('Submitted!'); setActiveView('HOME'); }} className="w-full py-4 bg-[#00D9FF] text-black font-bold rounded-xl text-lg shadow-[0_0_20px_rgba(0,217,255,0.3)] hover:shadow-[0_0_30px_rgba(0,217,255,0.5)] transition-shadow">
            Submit Report
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="shift-theme shift-container h-full overflow-y-auto">
      <style>{STYLES}</style>

      <div className="max-w-md mx-auto p-4 pt-8">
        {activeView === 'HOME' && renderHome()}
        {activeView === 'CHECKIN' && renderCheckIn()}
        {activeView === 'INTEL' && <div className="text-center pt-20 text-slate-400">Intel Reporting Module (Coming Soon) <br /><button onClick={() => setActiveView('HOME')} className="mt-4 text-[#00D9FF]">Go Back</button></div>}
        {activeView === 'STATS' && <div className="text-center pt-20 text-slate-400">Detailed Stats Module (Coming Soon) <br /><button onClick={() => setActiveView('HOME')} className="mt-4 text-[#00D9FF]">Go Back</button></div>}
      </div>

      {/* NEW PREMIUM DOCK */}
      <div className="fixed bottom-0 left-0 right-0 dock-container z-50">
        <div className="max-w-md mx-auto flex justify-around items-center p-4">
          <button
            onClick={() => setActiveView('HOME')}
            className={`dock-item flex flex-col items-center gap-1 ${activeView === 'HOME' ? 'active' : ''}`}
          >
            <div className="p-2 rounded-xl transition-colors">
              <User size={28} strokeWidth={activeView === 'HOME' ? 2.5 : 2} />
            </div>
            <span className="text-[10px] font-bold tracking-wide">MY SHIFT</span>
          </button>

          <button
            onClick={() => setActiveView('CHECKIN')}
            className={`dock-item flex flex-col items-center gap-1 ${activeView === 'CHECKIN' ? 'active' : ''}`}
          >
            <div className="p-2 rounded-xl transition-colors">
              <CheckCircle size={28} strokeWidth={activeView === 'CHECKIN' ? 2.5 : 2} />
            </div>
            <span className="text-[10px] font-bold tracking-wide">CHECK-IN</span>
          </button>

          {/* Center Action Button (Optional, maybe for Map) */}
          <button
            onClick={() => onNavigate && onNavigate('OPERATIONS_MAP')}
            className="dock-item flex flex-col items-center gap-1 -mt-8"
          >
            <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-[#00D9FF] to-[#0066FF] flex items-center justify-center shadow-[0_0_20px_rgba(0,217,255,0.5)] border-4 border-[#0B1120] transform hover:scale-105 transition-transform">
              <MapIcon size={28} color="white" />
            </div>
            <span className="text-[10px] font-bold tracking-wide text-white mt-1">MAP</span>
          </button>

          <button
            onClick={() => setActiveView('INTEL')}
            className={`dock-item flex flex-col items-center gap-1 ${activeView === 'INTEL' ? 'active' : ''}`}
          >
            <div className="p-2 rounded-xl transition-colors">
              <Search size={28} strokeWidth={activeView === 'INTEL' ? 2.5 : 2} />
            </div>
            <span className="text-[10px] font-bold tracking-wide">INTEL</span>
          </button>

          <button
            onClick={() => setActiveView('STATS')}
            className={`dock-item flex flex-col items-center gap-1 ${activeView === 'STATS' ? 'active' : ''}`}
          >
            <div className="p-2 rounded-xl transition-colors">
              <Activity size={28} strokeWidth={activeView === 'STATS' ? 2.5 : 2} />
            </div>
            <span className="text-[10px] font-bold tracking-wide">STATS</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ShiftDashboard;

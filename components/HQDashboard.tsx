
import React from 'react';
import { Agent, CompetitorSite, LeadSite } from '../types';

// Same Premium Styles as ShiftDashboard
const PREMIUM_STYLES = `
  .hq-theme {
    --primary: #00D9FF;
    --primary-dark: #0099CC;
    --background: #0F1419;
    --surface: #1A1F2E;
    --surface-light: #252D3D;
    --text: #FFFFFF;
    --text-secondary: #B0B8C8;
    --border: rgba(0, 217, 255, 0.15);
    --success: #00FF88;
    --warning: #FFB800;
    --error: #FF4444;
    --glass-bg: rgba(255, 255, 255, 0.08);
    --glass-border: rgba(255, 255, 255, 0.2);
    font-family: 'Inter', sans-serif;
  }

  .premium-bg {
    background: linear-gradient(135deg, var(--background) 0%, #1a2332 100%);
    min-height: 100%;
    color: var(--text);
  }

  .premium-bg::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: 
        radial-gradient(circle at 20% 50%, rgba(0, 217, 255, 0.05) 0%, transparent 50%),
        radial-gradient(circle at 80% 80%, rgba(0, 153, 204, 0.05) 0%, transparent 50%);
    pointer-events: none;
    z-index: 0;
  }
`;

interface HQDashboardProps {
  agents: Agent[];
  competitors: CompetitorSite[];
  leads: LeadSite[];
  onNavigate: (view: 'AGENTS_LIST' | 'SITES_LIST' | 'COMPETITORS_LIST' | 'PROSPECTS_LIST') => void;
}

const HQDashboard: React.FC<HQDashboardProps> = ({ agents, competitors, leads, onNavigate }) => {

  return (
    <div className="hq-theme premium-bg h-full overflow-y-auto">
      <style>{PREMIUM_STYLES}</style>

      <div className="max-w-7xl mx-auto p-4 md:p-8 pb-24">
        {/* Premium Header */}
        <div className="text-center mb-10 relative">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[var(--primary)] opacity-10 blur-[100px] rounded-full pointer-events-none"></div>
          <h1 className="text-4xl md:text-5xl font-bold mb-3 relative z-10 text-transparent bg-clip-text bg-gradient-to-r from-[var(--primary)] to-white tracking-tight drop-shadow-2xl">
            Command Centre
          </h1>
          <div className="inline-block px-4 py-1 rounded-full bg-white/5 border border-white/10 text-sm font-medium backdrop-blur-md relative z-10 text-[var(--text-secondary)]">
            Real-time Operations Overview
          </div>
        </div>

        {/* Entity Navigation Cards - New Pattern Style - 2x2 Grid */}
        <div className="animate-fade-in grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          <button onClick={() => onNavigate('AGENTS_LIST')} className="pattern-button h-32 text-xl tracking-[0.3em]">
            Live Agents
          </button>

          <button onClick={() => onNavigate('SITES_LIST')} className="pattern-button h-32 text-xl tracking-[0.3em]">
            Live Sites
          </button>

          <button onClick={() => onNavigate('COMPETITORS_LIST')} className="pattern-button h-32 text-xl tracking-[0.3em]">
            Competitors
          </button>

          <button onClick={() => onNavigate('PROSPECTS_LIST')} className="pattern-button h-32 text-xl tracking-[0.3em]">
            Prospects
          </button>
        </div>

      </div>
    </div>
  );
};

export default HQDashboard;

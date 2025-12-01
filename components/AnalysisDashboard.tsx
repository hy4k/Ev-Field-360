
import React, { useState } from 'react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    LineChart, Line, PieChart, Pie, Cell, AreaChart, Area
} from 'recharts';
import {
    TrendingUp, Users, Zap, BatteryCharging, AlertTriangle,
    DollarSign, Target, Map, Activity, ArrowUpRight, ArrowDownRight,
    Award, Search, MapPin, Brain
} from 'lucide-react';
import { Agent, CompetitorSite, LeadSite, ShiftStatus } from '../types';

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

  .glass-card {
    background: var(--glass-bg);
    backdrop-filter: blur(20px);
    border-radius: 16px;
    border: 1px solid var(--glass-border);
    padding: 24px;
    box-shadow: 
        0 8px 32px rgba(0, 0, 0, 0.3),
        inset 0 1px 0 rgba(255, 255, 255, 0.05);
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  }

  .glass-card:hover {
    transform: translateY(-2px);
    box-shadow: 
        0 12px 48px rgba(0, 0, 0, 0.4),
        0 0 24px rgba(0, 217, 255, 0.1),
        inset 0 1px 0 rgba(255, 255, 255, 0.1);
    border-color: rgba(0, 217, 255, 0.3);
  }

  .stat-box {
    background: linear-gradient(135deg, var(--glass-bg) 0%, rgba(255, 255, 255, 0.02) 100%);
    backdrop-filter: blur(20px);
    border-radius: 12px;
    border: 1px solid var(--glass-border);
    padding: 20px;
    position: relative;
    overflow: hidden;
  }

  .stat-box::after {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 2px;
    background: linear-gradient(90deg, transparent, var(--primary), transparent);
    opacity: 0.5;
  }

  .premium-btn {
    padding: 12px 24px;
    border-radius: 12px;
    font-weight: 600;
    transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
    position: relative;
    overflow: hidden;
    backdrop-filter: blur(10px);
    border: 1px solid transparent;
    cursor: pointer;
  }

  .premium-btn:hover {
    transform: translateY(-2px);
  }

  .btn-active {
    background: linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%);
    color: var(--background);
    box-shadow: 0 4px 16px rgba(0, 217, 255, 0.3);
    border: none;
  }

  .btn-glass {
    background: var(--glass-bg);
    color: var(--text-secondary);
    border-color: var(--glass-border);
  }
  
  .btn-glass:hover {
    background: rgba(255, 255, 255, 0.1);
    color: var(--text);
    border-color: var(--primary);
  }

  /* Table Styles */
  .premium-table th {
    color: var(--text-secondary);
    font-size: 12px;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    padding-bottom: 12px;
    border-bottom: 1px solid var(--glass-border);
  }
  
  .premium-table td {
    padding: 16px 0;
    border-bottom: 1px solid rgba(255, 255, 255, 0.05);
    color: var(--text);
  }

  .premium-table tr:last-child td {
    border-bottom: none;
  }
`;

interface AnalysisDashboardProps {
    agents: Agent[];
    competitors: CompetitorSite[];
    leads: LeadSite[];
    onNavigate: (view: 'AGENTS_LIST' | 'SITES_LIST' | 'COMPETITORS_LIST' | 'PROSPECTS_LIST') => void;
}

const COLORS = ['#00D9FF', '#00FF88', '#FFB800', '#FF4444', '#B0B8C8'];

const AnalysisDashboard: React.FC<AnalysisDashboardProps> = ({ agents, competitors, leads, onNavigate }) => {
    const [activeTab, setActiveTab] = useState<'PREDICTIONS' | 'PERFORMANCE' | 'COMPETITION' | 'MARKET'>('PREDICTIONS');

    // --- MOCK DATA ---
    const competitorShareData = [
        { name: 'Tesla', value: 35 },
        { name: 'Tata Power', value: 25 },
        { name: 'Zeon', value: 20 },
        { name: 'ChargePoint', value: 15 },
        { name: 'Others', value: 5 },
    ];

    const performanceData = agents.map(a => ({
        name: a.name,
        visits: a.dailyStats.visits,
        conversion: Math.floor(Math.random() * 20) + 5,
        efficiency: Math.floor((a.dailyStats.visits / (a.dailyStats.hours || 1)) * 10) / 10
    }));

    const marketData = [
        { region: 'Kochi', coverage: 85, gap: 15 },
        { region: 'Trivandrum', coverage: 65, gap: 35 },
        { region: 'Calicut', coverage: 45, gap: 55 },
        { region: 'Thrissur', coverage: 60, gap: 40 },
    ];

    // AI Forecast Data
    const forecastData = [
        { month: 'Jan', actual: 4000, predicted: 4200 },
        { month: 'Feb', actual: 3000, predicted: 3200 },
        { month: 'Mar', actual: 2000, predicted: 2400 },
        { month: 'Apr', actual: 2780, predicted: 2900 },
        { month: 'May', actual: 1890, predicted: 2100 },
        { month: 'Jun', actual: 2390, predicted: 2500 },
        { month: 'Jul', actual: 3490, predicted: 3800 },
    ];

    const renderTabNav = () => (
        <div className="flex flex-wrap justify-center gap-4 mb-8">
            {[
                { id: 'PREDICTIONS', label: 'AI Forecast', icon: Brain },
                { id: 'PERFORMANCE', label: 'Performance', icon: Award },
                { id: 'COMPETITION', label: 'Competition', icon: BatteryCharging },
                { id: 'MARKET', label: 'Market Analysis', icon: Map },
            ].map((tab) => (
                <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`premium-btn flex items-center gap-2 ${activeTab === tab.id ? 'btn-active' : 'btn-glass'
                        }`}
                >
                    <tab.icon size={18} />
                    {tab.label}
                </button>
            ))}
        </div>
    );

    const renderPredictions = () => (
        <div className="animate-fade-in space-y-6">
            {/* AI Insights Header */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="stat-box">
                    <div className="flex justify-between items-start mb-2">
                        <div className="p-2 bg-purple-500/20 rounded-lg text-purple-400">
                            <Zap size={20} />
                        </div>
                        <span className="text-xs font-bold text-[var(--success)] flex items-center gap-1">
                            +12.5% <TrendingUp size={12} />
                        </span>
                    </div>
                    <div className="text-[var(--text-secondary)] text-xs font-bold uppercase tracking-wider">Predicted Demand</div>
                    <div className="text-2xl font-bold text-white mt-1">1.2 GWh</div>
                    <div className="text-[10px] text-[var(--text-secondary)] mt-2">Next 30 Days Forecast</div>
                </div>

                <div className="stat-box">
                    <div className="flex justify-between items-start mb-2">
                        <div className="p-2 bg-amber-500/20 rounded-lg text-amber-400">
                            <AlertTriangle size={20} />
                        </div>
                        <span className="text-xs font-bold text-[var(--warning)]">High Risk</span>
                    </div>
                    <div className="text-[var(--text-secondary)] text-xs font-bold uppercase tracking-wider">Churn Prediction</div>
                    <div className="text-2xl font-bold text-white mt-1">3 Sites</div>
                    <div className="text-[10px] text-[var(--text-secondary)] mt-2">Requires Immediate Action</div>
                </div>

                <div className="stat-box">
                    <div className="flex justify-between items-start mb-2">
                        <div className="p-2 bg-blue-500/20 rounded-lg text-blue-400">
                            <Target size={20} />
                        </div>
                        <span className="text-xs font-bold text-[var(--primary)]">98% Conf.</span>
                    </div>
                    <div className="text-[var(--text-secondary)] text-xs font-bold uppercase tracking-wider">Conversion Probability</div>
                    <div className="text-2xl font-bold text-white mt-1">High</div>
                    <div className="text-[10px] text-[var(--text-secondary)] mt-2">For Current Pipeline</div>
                </div>
            </div>

            {/* Forecast Chart */}
            <div className="glass-card h-96">
                <h3 className="font-bold text-xl mb-6 text-white flex items-center gap-2">
                    <Activity size={20} className="text-purple-400" /> Demand Forecasting Model
                </h3>
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={forecastData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                        <defs>
                            <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#00D9FF" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#00D9FF" stopOpacity={0} />
                            </linearGradient>
                            <linearGradient id="colorPredicted" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#8884d8" stopOpacity={0.3} />
                                <stop offset="95%" stopColor="#8884d8" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <XAxis dataKey="month" stroke="#B0B8C8" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                        <YAxis stroke="#B0B8C8" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                        <Tooltip
                            contentStyle={{
                                backgroundColor: '#1A1F2E',
                                borderColor: 'rgba(255,255,255,0.1)',
                                color: 'white',
                                borderRadius: '12px'
                            }}
                        />
                        <Area type="monotone" dataKey="actual" stroke="#00D9FF" fillOpacity={1} fill="url(#colorActual)" name="Actual Usage" />
                        <Area type="monotone" dataKey="predicted" stroke="#8884d8" strokeDasharray="5 5" fillOpacity={1} fill="url(#colorPredicted)" name="AI Prediction" />
                    </AreaChart>
                </ResponsiveContainer>
            </div>

            {/* AI Recommendations */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="glass-card border-l-4 border-l-amber-400">
                    <h4 className="text-amber-400 font-bold text-sm uppercase tracking-wider mb-2 flex items-center gap-2">
                        <AlertTriangle size={16} /> Churn Risk Alert
                    </h4>
                    <p className="text-white mb-4">
                        <strong>Lulu Mall Charging Station</strong> shows a 85% probability of contract termination due to recurring voltage fluctuations.
                    </p>
                    <button className="text-xs bg-amber-500/10 text-amber-400 px-3 py-1.5 rounded border border-amber-500/20 hover:bg-amber-500/20 transition-colors">
                        View Diagnostics
                    </button>
                </div>

                <div className="glass-card border-l-4 border-l-emerald-400">
                    <h4 className="text-emerald-400 font-bold text-sm uppercase tracking-wider mb-2 flex items-center gap-2">
                        <Zap size={16} /> Growth Opportunity
                    </h4>
                    <p className="text-white mb-4">
                        Traffic analysis suggests a new <strong>Fast Charger</strong> at <strong>Edapally Toll</strong> would reach 90% utilization within week 1.
                    </p>
                    <button className="text-xs bg-emerald-500/10 text-emerald-400 px-3 py-1.5 rounded border border-emerald-500/20 hover:bg-emerald-500/20 transition-colors">
                        View ROI Projection
                    </button>
                </div>
            </div>
        </div>
    );

    const renderPerformance = () => (
        <div className="animate-fade-in grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Leaderboard */}
            <div className="lg:col-span-2 glass-card">
                <h3 className="font-bold text-xl mb-6 text-white flex items-center gap-2">
                    <Award size={20} className="text-[var(--primary)]" /> Efficiency Leaderboard
                </h3>
                <div className="overflow-x-auto">
                    <table className="w-full text-left premium-table">
                        <thead>
                            <tr>
                                <th className="pl-4">Agent</th>
                                <th>Visits</th>
                                <th>Conversion</th>
                                <th>Visits/Hr</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {agents.map((agent) => {
                                const eff = (agent.dailyStats.visits / (agent.dailyStats.hours || 1));
                                return (
                                    <tr key={agent.id} className="group hover:bg-white/5 transition-colors">
                                        <td className="pl-4 font-bold flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-[var(--surface-light)] flex items-center justify-center overflow-hidden border border-[var(--glass-border)]">
                                                <img src={agent.avatar} className="w-full h-full object-cover" />
                                            </div>
                                            {agent.name}
                                        </td>
                                        <td className="font-mono text-[var(--primary)]">{agent.dailyStats.visits}</td>
                                        <td>
                                            <div className="flex items-center gap-2">
                                                <span className="font-bold text-sm">12%</span>
                                                <div className="w-16 h-1.5 bg-[var(--surface-light)] rounded-full overflow-hidden">
                                                    <div className="h-full bg-[var(--success)] rounded-full shadow-[0_0_10px_rgba(0,255,136,0.5)]" style={{ width: '12%' }}></div>
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <span className={`px-2 py-1 rounded text-xs font-bold border ${eff > 1.5 ? 'bg-[rgba(0,255,136,0.1)] text-[var(--success)] border-[rgba(0,255,136,0.2)]' : 'bg-[rgba(255,255,255,0.05)] text-[var(--text-secondary)] border-transparent'}`}>
                                                {eff.toFixed(1)}
                                            </span>
                                        </td>
                                        <td>
                                            <span className={`text-[10px] font-bold uppercase tracking-wide ${agent.status === ShiftStatus.ON_CLOCK ? 'text-[var(--primary)]' : 'text-[var(--text-secondary)]'}`}>
                                                {agent.status.replace('_', ' ')}
                                            </span>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Comparison Chart */}
            <div className="glass-card flex flex-col">
                <h3 className="font-bold text-xl mb-6 text-white">Performance Matrix</h3>
                <div className="h-64 flex-1">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={performanceData} layout="vertical">
                            <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="rgba(255,255,255,0.1)" />
                            <XAxis type="number" hide />
                            <YAxis dataKey="name" type="category" width={80} tick={{ fontSize: 10, fill: '#B0B8C8' }} axisLine={false} tickLine={false} />
                            <Tooltip
                                cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                                contentStyle={{
                                    backgroundColor: '#1A1F2E',
                                    borderColor: 'rgba(0, 217, 255, 0.3)',
                                    color: 'white',
                                    borderRadius: '12px'
                                }}
                            />
                            <Bar dataKey="visits" fill="#00D9FF" radius={[0, 4, 4, 0]} barSize={20} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );

    const renderCompetition = () => (
        <div className="animate-fade-in grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="glass-card">
                <h3 className="font-bold text-xl mb-6 text-white">Market Share</h3>
                <div className="h-64 flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={competitorShareData}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={80}
                                paddingAngle={5}
                                dataKey="value"
                                stroke="none"
                            >
                                {competitorShareData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: '#1A1F2E',
                                    borderColor: 'rgba(255,255,255,0.2)',
                                    color: 'white',
                                    borderRadius: '8px'
                                }}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-2 gap-3 mt-6">
                    {competitorShareData.map((item, index) => (
                        <div key={item.name} className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                            <div className="w-2 h-2 rounded-full shadow-[0_0_8px]" style={{ background: COLORS[index % COLORS.length], boxShadow: `0 0 8px ${COLORS[index % COLORS.length]}` }}></div>
                            <span>{item.name} ({item.value}%)</span>
                        </div>
                    ))}
                </div>
            </div>

            <div className="glass-card">
                <h3 className="font-bold text-xl mb-6 text-white">Pricing Analysis</h3>
                <div className="space-y-6">
                    {competitorShareData.slice(0, 4).map((comp, idx) => (
                        <div key={comp.name}>
                            <div className="flex justify-between text-sm mb-2">
                                <span className="font-bold text-white">{comp.name}</span>
                                <span className="text-[var(--text-secondary)]">₹{18 + idx * 2}/kWh</span>
                            </div>
                            <div className="w-full bg-[var(--surface-light)] rounded-full h-2 overflow-hidden">
                                <div
                                    className="h-2 rounded-full transition-all duration-1000 relative"
                                    style={{ width: `${(18 + idx * 2) * 3}%`, background: COLORS[idx] }}
                                >
                                    <div className="absolute right-0 top-0 bottom-0 w-2 bg-white/50 blur-[2px]"></div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );

    const renderMarket = () => (
        <div className="animate-fade-in space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
                {marketData.map((region) => (
                    <div key={region.region} className="glass-card relative overflow-hidden group hover:border-[var(--primary)] transition-colors">
                        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                            <Map size={48} className="text-[var(--primary)]" />
                        </div>
                        <h4 className="text-[var(--text-secondary)] text-xs font-bold uppercase tracking-wider mb-2">Territory</h4>
                        <h3 className="text-xl font-bold text-white mb-4">{region.region}</h3>

                        <div className="space-y-4">
                            <div>
                                <div className="flex justify-between text-xs mb-1">
                                    <span className="text-[var(--text-secondary)]">Coverage</span>
                                    <span className="font-bold text-[var(--primary)]">{region.coverage}%</span>
                                </div>
                                <div className="w-full bg-[var(--surface-light)] h-1.5 rounded-full overflow-hidden">
                                    <div className="h-1.5 bg-[var(--primary)] rounded-full shadow-[0_0_10px_rgba(0,217,255,0.4)]" style={{ width: `${region.coverage}%` }}></div>
                                </div>
                            </div>
                            <div>
                                <div className="flex justify-between text-xs mb-1">
                                    <span className="text-[var(--text-secondary)]">Gap Opportunity</span>
                                    <span className="font-bold text-[var(--warning)]">{region.gap}%</span>
                                </div>
                                <div className="w-full bg-[var(--surface-light)] h-1.5 rounded-full overflow-hidden">
                                    <div className="h-1.5 bg-[var(--warning)] rounded-full shadow-[0_0_10px_rgba(255,184,0,0.4)]" style={{ width: `${region.gap}%` }}></div>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="rounded-2xl p-8 relative overflow-hidden border border-[var(--glass-border)]">
                <div className="absolute inset-0 bg-gradient-to-br from-[rgba(0,217,255,0.1)] to-[rgba(0,255,136,0.05)] backdrop-blur-xl"></div>
                <div className="relative z-10">
                    <h3 className="text-2xl font-bold mb-3 text-white flex items-center gap-2">
                        <Target className="text-[var(--success)]" /> Expansion Strategy
                    </h3>
                    <p className="text-[var(--text-secondary)] max-w-2xl mb-6 text-lg">
                        Based on competitor white-space analysis, the <strong className="text-white">Calicut North</strong> corridor shows a <span className="text-[var(--warning)] font-bold">55% service gap</span> with high traffic density.
                        Deploying 2 agents to this sector is projected to yield 15+ qualified leads per week.
                    </p>
                    <button className="premium-btn btn-active flex items-center gap-2">
                        <Zap size={18} /> Deploy Resources
                    </button>
                </div>
            </div>
        </div>
    );

    return (
        <div className="hq-theme premium-bg h-full overflow-y-auto">
            <style>{PREMIUM_STYLES}</style>

            <div className="max-w-7xl mx-auto p-4 md:p-8 pb-24">
                {/* Premium Header */}
                <div className="text-center mb-10 relative">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[var(--primary)] opacity-10 blur-[100px] rounded-full pointer-events-none"></div>
                    <h1 className="text-4xl md:text-5xl font-bold mb-3 relative z-10 text-transparent bg-clip-text bg-gradient-to-r from-[var(--primary)] to-white tracking-tight drop-shadow-2xl">
                        Strategic Analysis
                    </h1>
                    <div className="inline-block px-4 py-1 rounded-full bg-white/5 border border-white/10 text-sm font-medium backdrop-blur-md relative z-10 text-[var(--text-secondary)]">
                        Deep Dive Intelligence
                    </div>
                </div>

                {/* 1. Sub Menu */}
                {renderTabNav()}

                {/* 2. Content Area */}
                {activeTab === 'PREDICTIONS' && renderPredictions()}
                {activeTab === 'PERFORMANCE' && renderPerformance()}
                {activeTab === 'COMPETITION' && renderCompetition()}
                {activeTab === 'MARKET' && renderMarket()}
            </div>
        </div>
    );
};

export default AnalysisDashboard;

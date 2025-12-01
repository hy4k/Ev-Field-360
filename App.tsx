
import React, { useState, useEffect } from 'react';
import {
    Menu, Bell, Search,
    Users, Zap, BatteryCharging, MapPin, Grid, Briefcase, Globe,
    LogOut, Loader2, PieChart
} from 'lucide-react';
import SimulatedMap from './components/SimulatedMap';
import HQDashboard from './components/HQDashboard';
import AnalysisDashboard from './components/AnalysisDashboard';
import ShiftDashboard from './components/ShiftDashboard';
import DataList from './components/DataList';
import OnboardingTour from './components/OnboardingTour';
import { AddCompetitorModal, AddProspectModal } from './components/AddEntityModals';
import { Agent, CompetitorSite, LeadSite, UserRole, ShiftStatus } from './types';
import { searchWithGoogleMaps } from './services/geminiService';
import { supabase } from './services/supabaseClient';

// --- GLIDER MENU COMPONENT ---
interface MenuItem {
    id: string;
    label: string;
    icon: React.ElementType;
    badge?: number;
}

// --- APP TYPES ---
type ViewState = 'MAIN_MENU' | 'THE_GRID' | 'MY_SHIFT' | 'OPERATIONS_MAP' | 'AGENTS_LIST' | 'SITES_LIST' | 'COMPETITORS_LIST' | 'PROSPECTS_LIST' | 'ANALYSIS';

// --- HELPER COMPONENTS ---
const Clock = () => {
    const [time, setTime] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => setTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    return (
        <div className="hidden md:flex flex-col items-end mr-6 border-r border-white/10 pr-6">
            <div className="text-xl font-bold font-mono text-white leading-none">
                {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                {time.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })}
            </div>
        </div>
    );
};

const Logo = () => (
    <div className="flex items-center gap-3 select-none">
        <div className="relative w-10 h-10 flex items-center justify-center group">
            <div className="absolute inset-0 bg-gradient-to-tr from-[#00D9FF] to-[#10B981] rounded-xl rotate-3 opacity-20 group-hover:opacity-40 transition-opacity"></div>
            <div className="absolute inset-0 border-2 border-[#00D9FF] rounded-xl rotate-6 transition-transform group-hover:rotate-12"></div>
            <div className="absolute inset-0 border-2 border-[#10B981] rounded-xl -rotate-3 transition-transform group-hover:-rotate-6"></div>
            <Zap size={24} className="text-white relative z-10 fill-[#00D9FF] drop-shadow-[0_0_10px_rgba(0,217,255,0.5)]" />
        </div>
        <div className="flex flex-col">
            <span className="text-2xl font-black italic tracking-tighter text-white leading-none">
                EV FIELD <span className="text-[#00D9FF]">360</span>
            </span>
            <span className="text-[10px] font-bold text-[#10B981] tracking-[0.3em] uppercase leading-none mt-1">
                Intelligent Ops
            </span>
        </div>
    </div>
);

const MainMenu = ({ onNavigate }: { onNavigate: (view: ViewState) => void }) => (
    <div className="h-full w-full bg-[#0F1419] p-6 flex flex-col items-center justify-center animate-fade-in relative overflow-hidden">
        {/* Ambient Background */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-[#00D9FF] opacity-10 blur-[120px] rounded-full"></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-[#7C3AED] opacity-10 blur-[120px] rounded-full"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-2xl relative z-10">
            {[
                { id: 'THE_GRID', label: 'THE GRID', desc: 'Command Centre', color: '#00D9FF' },
                { id: 'MY_SHIFT', label: 'MY SHIFT', desc: 'Agent Dashboard', color: '#10B981' },
                { id: 'OPERATIONS_MAP', label: 'OPERATIONS MAP', desc: 'Global Tracking', color: '#3B82F6' },
                { id: 'ANALYSIS', label: 'ANALYSIS', desc: 'AI Intelligence', color: '#A855F7' }
            ].map((item) => (
                <button
                    key={item.id}
                    onClick={() => onNavigate(item.id as ViewState)}
                    className="group relative h-40 w-full rounded-2xl transition-all duration-300 hover:-translate-y-2 active:scale-95"
                    style={{ perspective: '1000px' }}
                >
                    {/* Glass Card Body */}
                    <div className="absolute inset-0 bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] transition-all duration-300 group-hover:bg-white/10"></div>

                    {/* Neon Border Effect */}
                    <div
                        className="absolute inset-0 rounded-2xl opacity-50 transition-opacity duration-300 group-hover:opacity-100"
                        style={{
                            boxShadow: `inset 0 0 20px ${item.color}20, 0 0 0 1px ${item.color}40`
                        }}
                    ></div>

                    {/* 3D Depth Layer */}
                    <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>

                    {/* Content */}
                    <div className="relative h-full flex flex-col items-center justify-center z-10 p-6">
                        <h3
                            className="text-3xl font-black tracking-widest text-white mb-2 font-heading drop-shadow-lg group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-slate-300 transition-all"
                            style={{ textShadow: `0 0 30px ${item.color}60` }}
                        >
                            {item.label}
                        </h3>
                        <div className="h-[2px] w-12 bg-white/20 mb-3 group-hover:w-24 transition-all duration-500" style={{ backgroundColor: item.color }}></div>
                        <p className="text-slate-400 text-xs font-bold tracking-[0.2em] uppercase group-hover:text-white transition-colors">
                            {item.desc}
                        </p>
                    </div>

                    {/* Hover Glow */}
                    <div
                        className="absolute -inset-1 rounded-3xl opacity-0 group-hover:opacity-30 blur-xl transition-opacity duration-500"
                        style={{ background: item.color }}
                    ></div>
                </button>
            ))}
        </div>
    </div>
);

import LoginPage from './components/LoginPage';
import { Session } from '@supabase/supabase-js';

// ... (imports remain the same)

export default function App() {
    const [session, setSession] = useState<Session | null>(null);
    const [currentView, setCurrentView] = useState<ViewState>('MAIN_MENU');
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [focusedMapEntity, setFocusedMapEntity] = useState<string | null>(null);

    // Data State
    const [agents, setAgents] = useState<Agent[]>([]);
    const [competitors, setCompetitors] = useState<CompetitorSite[]>([]);
    const [leads, setLeads] = useState<LeadSite[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    // Tour State
    const [showTour, setShowTour] = useState(false);

    // Modal State
    const [isAddCompetitorOpen, setIsAddCompetitorOpen] = useState(false);
    const [isAddProspectOpen, setIsAddProspectOpen] = useState(false);

    // Auth & Data Fetching
    useEffect(() => {
        // 1. Check active session
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session);
            if (session) fetchData();
            else setIsLoading(false); // Stop loading if no session
        });

        // 2. Listen for auth changes
        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session);
            if (session) fetchData();
        });

        return () => subscription.unsubscribe();
    }, []);

    const fetchData = async () => {
        setIsLoading(true);
        try {
            // 1. Fetch Agents
            const { data: agentsData, error: agentsError } = await supabase
                .from('agents')
                .select('*');

            if (!agentsError && agentsData) {
                // Transform snake_case DB fields to camelCase TS interfaces
                const transformedAgents: Agent[] = agentsData.map((a: any) => ({
                    id: a.id,
                    name: a.name,
                    avatar: a.avatar,
                    role: a.role as UserRole,
                    status: a.status as ShiftStatus,
                    currentLocation: a.current_location,
                    lastActive: a.last_active,
                    dailyStats: a.daily_stats
                }));
                setAgents(transformedAgents);
            }

            // 2. Fetch Competitors
            const { data: compData, error: compError } = await supabase
                .from('competitors')
                .select('*');

            if (!compError && compData) {
                setCompetitors(compData as CompetitorSite[]);
            }

            // 3. Fetch Leads
            const { data: leadsData, error: leadsError } = await supabase
                .from('leads')
                .select('*');

            if (!leadsError && leadsData) {
                // Transform fields
                const transformedLeads: LeadSite[] = leadsData.map((l: any) => ({
                    id: l.id,
                    name: l.name,
                    status: l.status,
                    location: l.location,
                    address: l.address,
                    contactName: l.contact_name,
                    siteType: l.site_type,
                    parkingSpots: l.parking_spots,
                    interestLevel: l.interest_level
                }));
                setLeads(transformedLeads);
            }

        } catch (error) {
            console.error("Error fetching data:", error);
        } finally {
            setIsLoading(false);
        }
    };

    // Check for Onboarding Tour and Track Visit
    useEffect(() => {
        // Check for Onboarding Tour
        const tourCompleted = localStorage.getItem('ev_field_tour_completed');
        if (!tourCompleted) {
            setShowTour(true);
        }

        // --- TRACK VISIT ---
        const trackVisit = async () => {
            try {
                await supabase.from('site_visits').insert({
                    page_path: window.location.pathname,
                    user_agent: navigator.userAgent,
                    user_id: session?.user?.id || null // Log user ID if logged in
                });
            } catch (err) {
                // Silently fail for analytics
                console.warn('Analytics failed', err);
            }
        };
        trackVisit();

    }, [session]); // Re-run if session changes (to capture user_id)

    const handleTourComplete = () => {
        setShowTour(false);
        localStorage.setItem('ev_field_tour_completed', 'true');
    };

    // Handle Logout
    const handleLogout = async () => {
        await supabase.auth.signOut();
        setSession(null);
    };

    if (isLoading) {
        return (
            <div className="flex h-screen w-full items-center justify-center bg-[#0F1419] text-cyan-400">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 size={48} className="animate-spin" />
                    <p className="text-sm font-bold tracking-widest uppercase">Initializing System...</p>
                </div>
            </div>
        );
    }

    // RENDER LOGIN PAGE IF NO SESSION
    if (!session) {
        return <LoginPage onLoginSuccess={() => { }} />;
    }

    // 1. Sidebar Menu Items (Vertical)
    const sidebarItems: MenuItem[] = [
        { id: 'MAIN_MENU', label: 'Main Menu', icon: Grid },
        { id: 'THE_GRID', label: 'The Grid', icon: Grid },
        { id: 'MY_SHIFT', label: 'My Shift', icon: Briefcase },
        { id: 'OPERATIONS_MAP', label: 'Operations Map', icon: Globe },
        { id: 'ANALYSIS', label: 'Analysis', icon: PieChart },
    ];

    // Handle locating an item from a list on the map
    const handleLocateOnMap = (id: string) => {
        setFocusedMapEntity(id);
        setCurrentView('OPERATIONS_MAP');
    };

    const handleSaveCompetitor = (newComp: Partial<CompetitorSite>) => {
        const competitor: CompetitorSite = {
            id: `temp_${Date.now()}`,
            brand: newComp.brand || 'Unknown',
            kW: newComp.kW || 0,
            connectors: newComp.connectors || [],
            price: newComp.price || 'Unknown',
            location: { x: 50 + (Math.random() * 20 - 10), y: 50 + (Math.random() * 20 - 10) }, // Mock location near center
            notes: newComp.notes || '',
            photos: newComp.photos || [],
            stallCount: newComp.stallCount,
            accessType: newComp.accessType,
            parkingFee: newComp.parkingFee,
            amenities: newComp.amenities
        };
        setCompetitors(prev => [...prev, competitor]);
        setIsAddCompetitorOpen(false);
    };

    const handleSaveProspect = (newLead: Partial<LeadSite>) => {
        const lead: LeadSite = {
            id: `temp_${Date.now()}`,
            name: newLead.name || 'Unknown',
            status: 'PENDING',
            location: { x: 50 + (Math.random() * 20 - 10), y: 50 + (Math.random() * 20 - 10) }, // Mock location near center
            address: newLead.address || '',
            contactName: newLead.contactName,
            contactPhone: newLead.contactPhone,
            contactEmail: newLead.contactEmail,
            siteType: newLead.siteType,
            parkingSpots: newLead.parkingSpots,
            interestLevel: newLead.interestLevel,
            nextFollowUp: newLead.nextFollowUp,
            gridProximity: newLead.gridProximity,
            existingInfra: newLead.existingInfra,
            notes: newLead.notes,
            photos: newLead.photos
        };
        setLeads(prev => [...prev, lead]);
        setIsAddProspectOpen(false);
    };

    if (isLoading) {
        return (
            <div className="flex h-screen w-full items-center justify-center bg-slate-900 text-cyan-400">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 size={48} className="animate-spin" />
                    <p className="text-sm font-bold tracking-widest uppercase">Connecting to Supabase...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="flex h-screen bg-slate-50 text-slate-800 font-sans overflow-hidden">

            {/* Onboarding Tour Overlay */}
            {showTour && <OnboardingTour onComplete={handleTourComplete} />}

            {/* === LEFT SIDEBAR === */}
            <aside className={`fixed inset-y-0 left-0 z-50 w-72 glass-panel text-white transform transition-transform duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0 flex flex-col shadow-2xl`}>
                <div className="p-6 border-b border-slate-700/50 bg-slate-900/50">
                    <div className="flex items-center gap-3">
                        <div className="bg-gradient-to-tr from-emerald-400 to-cyan-400 p-2 rounded-lg shadow-lg shadow-emerald-500/20">
                            <BatteryCharging className="text-slate-900" size={20} />
                        </div>
                        <div>
                            <span className="font-bold text-lg tracking-tight block leading-none">EV-Field</span>
                            <span className="text-[10px] text-emerald-400 font-medium tracking-widest uppercase">360 Platform</span>
                        </div>
                    </div>
                </div>

                <div className="flex-1 py-8 px-4 overflow-y-auto">
                    {/* Neon Button Menu */}
                    {sidebarItems.map((item) => (
                        <button
                            key={item.id}
                            className={`neon-button ${currentView === item.id ? 'active' : ''}`}
                            onClick={() => {
                                setCurrentView(item.id as any);
                                setFocusedMapEntity(null);
                                setIsSidebarOpen(false);
                            }}
                        >
                            <item.icon size={20} />
                            {item.label}
                        </button>
                    ))}
                </div>

                <div className="p-4 border-t border-slate-800/50 bg-slate-900/30">
                    <div onClick={handleLogout} className="flex items-center gap-3 group cursor-pointer">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-slate-700 to-slate-600 border border-white/10 shadow-md overflow-hidden relative">
                            <img src={session?.user?.user_metadata?.avatar_url || `https://ui-avatars.com/api/?name=${session?.user?.email || 'User'}&background=0D8ABC&color=fff`} alt="User" className="opacity-90 group-hover:opacity-100 transition-opacity" />
                        </div>
                        <div className="flex-1">
                            <p className="text-sm font-bold text-white group-hover:text-cyan-400 transition-colors truncate max-w-[120px]">{session?.user?.email?.split('@')[0] || 'User'}</p>
                            <p className="text-[10px] text-slate-400 uppercase font-bold">{session?.user?.user_metadata?.role || 'Staff'}</p>
                        </div>
                        <LogOut size={16} className="text-slate-500 group-hover:text-red-400 transition-colors" />
                    </div>
                </div>
            </aside>

            {/* === MAIN CONTENT AREA === */}
            <main className="flex-1 flex flex-col h-full relative overflow-hidden bg-slate-50">

                {/* === TOP HEADER (Branding & Global Actions) === */}
                <header className="glass-panel-top z-40">
                    <div className="flex items-center justify-between h-20 px-6">
                        <button onClick={() => setIsSidebarOpen(true)} className="md:hidden p-2 text-slate-300 hover:text-white mr-4">
                            <Menu size={24} />
                        </button>

                        {/* EXPANDED BRANDING AREA */}
                        <div className="flex-1 flex items-center">
                            <Logo />
                        </div>

                        {/* Global Actions */}
                        <div className="flex items-center gap-2 ml-4">
                            <Clock />
                            <button className="p-2 text-slate-400 hover:text-white transition-colors hover:bg-white/5 rounded-full"><Search size={20} /></button>
                            <button className="p-2 text-slate-400 hover:text-white relative transition-colors hover:bg-white/5 rounded-full">
                                <Bell size={20} />
                                <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                            </button>
                        </div>
                    </div>
                </header>

                {/* === CONTENT VIEWS === */}
                <div className="flex-1 relative overflow-y-auto overflow-x-hidden custom-scrollbar">

                    {/* 0. Main Menu View */}
                    {currentView === 'MAIN_MENU' && (
                        <MainMenu onNavigate={setCurrentView} />
                    )}

                    {/* 1. Dashboard View */}
                    {currentView === 'THE_GRID' && (
                        <div className="p-4 md:p-6 animate-fade-in h-full">
                            <HQDashboard
                                agents={agents}
                                competitors={competitors}
                                leads={leads}
                                onNavigate={(view) => {
                                    setCurrentView(view);
                                    setFocusedMapEntity(null); // Clear map focus on navigation
                                }}
                            />
                        </div>
                    )}

                    {/* 2. Shift Dashboard View */}
                    {currentView === 'MY_SHIFT' && (
                        <div className="h-full w-full animate-fade-in">
                            <ShiftDashboard
                                agents={agents}
                                onNavigate={(view) => setCurrentView(view)}
                            />
                        </div>
                    )}

                    {/* 3. Map View */}
                    {currentView === 'OPERATIONS_MAP' && (
                        <div className="w-full h-full relative animate-fade-in">
                            <SimulatedMap
                                agents={agents}
                                competitors={competitors}
                                leads={leads}
                                onSearch={searchWithGoogleMaps}
                                focusedId={focusedMapEntity}
                                onClearFocus={() => setFocusedMapEntity(null)}
                                onAddCompetitor={() => setIsAddCompetitorOpen(true)}
                                onAddProspect={() => setIsAddProspectOpen(true)}
                            />
                        </div>
                    )}

                    {/* 4. Analysis View */}
                    {currentView === 'ANALYSIS' && (
                        <div className="p-4 md:p-6 animate-fade-in h-full">
                            <AnalysisDashboard
                                agents={agents}
                                competitors={competitors}
                                leads={leads}
                                onNavigate={(view) => {
                                    setCurrentView(view);
                                    setFocusedMapEntity(null);
                                }}
                            />
                        </div>
                    )}

                    {/* 5. List Views (Connected to Map via Locate) */}
                    {currentView === 'AGENTS_LIST' && (
                        <DataList title="Live Agents" data={agents} type="AGENT" onLocate={handleLocateOnMap} />
                    )}
                    {currentView === 'SITES_LIST' && (
                        <DataList title="Live Sites" data={leads.filter(l => l.status === 'CONVERTED')} type="SITE" onLocate={handleLocateOnMap} />
                    )}
                    {currentView === 'COMPETITORS_LIST' && (
                        <DataList title="Competitors" data={competitors} type="COMPETITOR" onLocate={handleLocateOnMap} />
                    )}
                    {currentView === 'PROSPECTS_LIST' && (
                        <DataList title="Prospects" data={leads.filter(l => l.status !== 'CONVERTED')} type="PROSPECT" onLocate={handleLocateOnMap} />
                    )}
                </div>
            </main>

            {/* === MODALS === */}
            <AddCompetitorModal
                isOpen={isAddCompetitorOpen}
                onClose={() => setIsAddCompetitorOpen(false)}
                onSave={handleSaveCompetitor}
            />
            <AddProspectModal
                isOpen={isAddProspectOpen}
                onClose={() => setIsAddProspectOpen(false)}
                onSave={handleSaveProspect}
            />
        </div>
    );
}

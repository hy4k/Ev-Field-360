
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { APIProvider, Map, AdvancedMarker, Pin, useMap, useMapsLibrary } from '@vis.gl/react-google-maps';
import { Agent, CompetitorSite, LeadSite, GroundingResult, AgentActivityLog } from '../types';
import { MapPin, Navigation, Zap, User, BatteryCharging, CheckCircle, Layers, ChevronDown, ChevronUp, Search, ExternalLink, Loader2, X, Clock, Activity, Wifi, Plus } from 'lucide-react';

// --- CONFIGURATION ---
const API_KEY = process.env.GOOGLE_MAPS_API_KEY || ''; // Ensure this is set in your .env
const MAP_ID = 'DEMO_MAP_ID'; // Required for Advanced Markers
const DEFAULT_CENTER = { lat: 9.9312, lng: 76.2673 }; // Kochi, Kerala
const DEFAULT_ZOOM = 13;

// Helper to convert % x,y to Lat/Lng (Mocking real coordinates for demo)
// Mapping 0-100% to a bounding box around Kochi
const convertToLatLng = (x: number, y: number) => {
    const minLat = 9.9000;
    const maxLat = 10.0500;
    const minLng = 76.2000;
    const maxLng = 76.3500;

    // Invert Y because map coords usually go down, but Lat goes up
    const lat = maxLat - (y / 100) * (maxLat - minLat);
    const lng = minLng + (x / 100) * (maxLng - minLng);
    return { lat, lng };
};

interface MapFilters {
    showAgents: boolean;
    showCompetitors: boolean;
    showProspects: boolean;
    showLiveSites: boolean;
}

interface SimulatedMapProps {
    agents: Agent[];
    competitors: CompetitorSite[];
    leads: LeadSite[];
    currentUser?: Agent;
    filters?: MapFilters;
    focusedId?: string | null;
    onSearch?: (query: string) => Promise<{ text: string, grounding: GroundingResult[] }>;
    onClearFocus?: () => void;
    onAddCompetitor?: () => void;
    onAddProspect?: () => void;
}

// --- SEARCH COMPONENT ---
const MapSearch = ({ onSearchResults }: { onSearchResults: (results: google.maps.places.PlaceResult[]) => void }) => {
    const map = useMap();
    const placesLib = useMapsLibrary('places');
    const [query, setQuery] = useState('');
    const [isSearching, setIsSearching] = useState(false);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (!placesLib || !map || !query.trim()) return;

        setIsSearching(true);
        const service = new placesLib.PlacesService(map);

        const request = {
            query: query,
            fields: ['name', 'geometry', 'formatted_address', 'place_id', 'photos', 'rating'],
            bounds: map.getBounds() as google.maps.LatLngBounds,
        };

        service.textSearch(request, (results, status) => {
            setIsSearching(false);
            if (status === placesLib.PlacesServiceStatus.OK && results) {
                onSearchResults(results);

                // Fit bounds to results
                const bounds = new google.maps.LatLngBounds();
                results.forEach(place => {
                    if (place.geometry?.location) {
                        bounds.extend(place.geometry.location);
                    }
                });
                map.fitBounds(bounds);
            }
        });
    };

    return (
        <div className="absolute top-4 left-4 z-10 w-full max-w-sm">
            <form onSubmit={handleSearch} className="relative group/search">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search className="h-4 w-4 text-slate-400 group-focus-within/search:text-blue-400 transition-colors" />
                </div>
                <input
                    type="text"
                    className="block w-full pl-10 pr-3 py-2.5 border border-slate-600 rounded-xl leading-5 bg-slate-800/90 text-slate-100 placeholder-slate-400 focus:outline-none focus:bg-slate-800 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 sm:text-sm shadow-xl backdrop-blur-md transition-all"
                    placeholder="Search locations (e.g. 'EV chargers in Kochi')..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                />
                <button type="submit" disabled={isSearching} className="absolute inset-y-1 right-1 px-3 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-xs font-bold transition-colors flex items-center gap-1 disabled:opacity-50">
                    {isSearching ? <Loader2 size={12} className="animate-spin" /> : 'GO'}
                </button>
            </form>
        </div>
    );
};

const SimulatedMap: React.FC<SimulatedMapProps> = ({
    agents,
    competitors,
    leads,
    filters = { showAgents: true, showCompetitors: true, showProspects: true, showLiveSites: true },
    focusedId,
    onClearFocus,
    onAddCompetitor,
    onAddProspect
}) => {
    const [isLegendOpen, setIsLegendOpen] = useState(true);
    const [searchResults, setSearchResults] = useState<google.maps.places.PlaceResult[]>([]);
    const [trackingLogs, setTrackingLogs] = useState<AgentActivityLog[]>([]);
    const activeAgent = useMemo(() => agents.find(a => a.id === focusedId), [agents, focusedId]);

    // Generate Mock History when an agent is focused
    useEffect(() => {
        if (activeAgent) {
            const logs: AgentActivityLog[] = [];

            // Generate logs
            logs.push({
                id: '1', agentId: activeAgent.id, type: 'SHIFT_START',
                description: 'Started Shift',
                timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
                location: { x: 0, y: 0 }
            });
            logs.push({
                id: '2', agentId: activeAgent.id, type: 'CHECK_IN',
                description: 'Visited Downtown Station',
                timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
                location: { x: 0, y: 0 }
            });
            logs.push({
                id: '3', agentId: activeAgent.id, type: 'TRANSIT',
                description: 'En route to Edapally',
                timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
                location: { x: 0, y: 0 }
            });

            setTrackingLogs(logs.reverse()); // Newest first
        } else {
            setTrackingLogs([]);
        }
    }, [activeAgent]);

    // Counts
    const activeAgentsCount = agents.length;
    const liveSitesCount = leads.filter(l => l.status === 'CONVERTED').length;
    const competitorsCount = competitors.length;
    const prospectsCount = leads.filter(l => l.status !== 'CONVERTED').length;

    return (
        <div className="relative w-full h-full bg-slate-900 overflow-hidden rounded-xl shadow-inner border border-slate-700 group">

            <APIProvider apiKey={API_KEY}>
                <Map
                    defaultCenter={DEFAULT_CENTER}
                    defaultZoom={DEFAULT_ZOOM}
                    mapId={MAP_ID}
                    className="w-full h-full"
                    disableDefaultUI={true}
                    options={{
                        styles: [
                            { elementType: "geometry", stylers: [{ color: "#242f3e" }] },
                            { elementType: "labels.text.stroke", stylers: [{ color: "#242f3e" }] },
                            { elementType: "labels.text.fill", stylers: [{ color: "#746855" }] },
                            {
                                featureType: "administrative.locality",
                                elementType: "labels.text.fill",
                                stylers: [{ color: "#d59563" }],
                            },
                            {
                                featureType: "poi",
                                elementType: "labels.text.fill",
                                stylers: [{ color: "#d59563" }],
                            },
                            {
                                featureType: "poi.park",
                                elementType: "geometry",
                                stylers: [{ color: "#263c3f" }],
                            },
                            {
                                featureType: "poi.park",
                                elementType: "labels.text.fill",
                                stylers: [{ color: "#6b9a76" }],
                            },
                            {
                                featureType: "road",
                                elementType: "geometry",
                                stylers: [{ color: "#38414e" }],
                            },
                            {
                                featureType: "road",
                                elementType: "geometry.stroke",
                                stylers: [{ color: "#212a37" }],
                            },
                            {
                                featureType: "road",
                                elementType: "labels.text.fill",
                                stylers: [{ color: "#9ca5b3" }],
                            },
                            {
                                featureType: "road.highway",
                                elementType: "geometry",
                                stylers: [{ color: "#746855" }],
                            },
                            {
                                featureType: "road.highway",
                                elementType: "geometry.stroke",
                                stylers: [{ color: "#1f2835" }],
                            },
                            {
                                featureType: "road.highway",
                                elementType: "labels.text.fill",
                                stylers: [{ color: "#f3d19c" }],
                            },
                            {
                                featureType: "transit",
                                elementType: "geometry",
                                stylers: [{ color: "#2f3948" }],
                            },
                            {
                                featureType: "transit.station",
                                elementType: "labels.text.fill",
                                stylers: [{ color: "#d59563" }],
                            },
                            {
                                featureType: "water",
                                elementType: "geometry",
                                stylers: [{ color: "#17263c" }],
                            },
                            {
                                featureType: "water",
                                elementType: "labels.text.fill",
                                stylers: [{ color: "#515c6d" }],
                            },
                            {
                                featureType: "water",
                                elementType: "labels.text.stroke",
                                stylers: [{ color: "#17263c" }],
                            },
                        ]
                    }}
                >
                    <MapSearch onSearchResults={setSearchResults} />

                    {/* --- SEARCH RESULTS --- */}
                    {searchResults.map((place) => (
                        place.geometry?.location && (
                            <AdvancedMarker
                                key={place.place_id}
                                position={place.geometry.location}
                                title={place.name}
                            >
                                <Pin background={'#FFFFFF'} glyphColor={'#000'} borderColor={'#000'} />
                            </AdvancedMarker>
                        )
                    ))}

                    {/* --- AGENTS --- */}
                    {filters.showAgents && agents.map(agent => {
                        const pos = agent.currentLocation.lat && agent.currentLocation.lng
                            ? { lat: agent.currentLocation.lat, lng: agent.currentLocation.lng }
                            : convertToLatLng(agent.currentLocation.x, agent.currentLocation.y);

                        return (
                            <AdvancedMarker key={agent.id} position={pos} zIndex={50}>
                                <div className="relative group">
                                    <div className={`w-10 h-10 rounded-full border-2 border-white shadow-xl overflow-hidden bg-slate-800 transition-transform hover:scale-110 ${focusedId === agent.id ? 'ring-4 ring-blue-500' : ''}`}>
                                        <img src={agent.avatar} alt={agent.name} className="w-full h-full object-cover" />
                                    </div>
                                    <div className="absolute top-full mt-1 left-1/2 -translate-x-1/2 bg-slate-900/90 text-white text-[10px] px-2 py-0.5 rounded-full whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                                        {agent.name}
                                    </div>
                                </div>
                            </AdvancedMarker>
                        );
                    })}

                    {/* --- COMPETITORS --- */}
                    {filters.showCompetitors && competitors.map(comp => {
                        const pos = comp.location.lat && comp.location.lng
                            ? { lat: comp.location.lat, lng: comp.location.lng }
                            : convertToLatLng(comp.location.x, comp.location.y);

                        return (
                            <AdvancedMarker key={comp.id} position={pos} zIndex={30}>
                                <div className="relative group cursor-pointer">
                                    <div className="bg-red-500 text-white p-1.5 rounded-full border-2 border-slate-900 shadow-lg hover:scale-110 transition-transform">
                                        <BatteryCharging size={14} fill="currentColor" />
                                    </div>
                                    <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-slate-900/90 px-2 py-1 rounded text-xs text-white whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                                        {comp.brand}
                                    </div>
                                </div>
                            </AdvancedMarker>
                        );
                    })}

                    {/* --- LEADS --- */}
                    {leads.map(lead => {
                        const isLive = lead.status === 'CONVERTED';
                        if (isLive && !filters.showLiveSites) return null;
                        if (!isLive && !filters.showProspects) return null;

                        const pos = lead.location.lat && lead.location.lng
                            ? { lat: lead.location.lat, lng: lead.location.lng }
                            : convertToLatLng(lead.location.x, lead.location.y);

                        const colorClass = isLive ? 'bg-emerald-500' : 'bg-amber-400';

                        return (
                            <AdvancedMarker key={lead.id} position={pos} zIndex={isLive ? 40 : 20}>
                                <div className="relative group cursor-pointer">
                                    <div className={`${colorClass} text-slate-900 p-1.5 rounded-full border-2 border-slate-900 shadow-lg hover:scale-110 transition-transform`}>
                                        {isLive ? <Zap size={14} fill="currentColor" /> : <MapPin size={14} fill="currentColor" />}
                                    </div>
                                    <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-slate-900/90 px-2 py-1 rounded text-xs text-white whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                                        {lead.name}
                                    </div>
                                </div>
                            </AdvancedMarker>
                        );
                    })}

                </Map>
            </APIProvider>

            {/* --- OVERLAYS (Keep existing UI) --- */}

            {/* Clear Selection Button */}
            {focusedId && onClearFocus && (
                <div className="absolute top-4 left-1/2 -translate-x-1/2 z-40 animate-fade-in-down">
                    <button
                        onClick={onClearFocus}
                        className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-full shadow-lg shadow-blue-500/30 border border-blue-400 flex items-center gap-2 text-sm font-bold transition-all hover:scale-105"
                    >
                        <X size={14} /> Close Tracking
                    </button>
                </div>
            )}

            {/* Agent Journey Panel */}
            {activeAgent && (
                <div className="absolute top-4 right-4 bottom-4 w-80 z-40 animate-fade-in-up flex flex-col pointer-events-none">
                    <div className="bg-slate-900/90 backdrop-blur-xl rounded-xl border border-slate-700 shadow-2xl flex flex-col h-full pointer-events-auto overflow-hidden">
                        <div className="p-4 border-b border-slate-700 bg-gradient-to-r from-slate-900 to-slate-800">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-full border-2 border-blue-400 p-0.5">
                                    <img src={activeAgent.avatar} className="w-full h-full rounded-full object-cover" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-white text-lg leading-tight">{activeAgent.name}</h3>
                                    <p className="text-blue-400 text-xs font-bold uppercase tracking-wider flex items-center gap-1">
                                        <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
                                        Live Tracking
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Telemetry Grid */}
                        <div className="grid grid-cols-2 gap-px bg-slate-700">
                            <div className="bg-slate-800/50 p-3 text-center">
                                <Activity size={16} className="mx-auto text-emerald-400 mb-1" />
                                <div className="text-xs text-slate-400">Speed</div>
                                <div className="font-mono font-bold text-white">42 km/h</div>
                            </div>
                            <div className="bg-slate-800/50 p-3 text-center">
                                <Wifi size={16} className="mx-auto text-blue-400 mb-1" />
                                <div className="text-xs text-slate-400">Signal</div>
                                <div className="font-mono font-bold text-white">4G LTE</div>
                            </div>
                            <div className="bg-slate-800/50 p-3 text-center">
                                <BatteryCharging size={16} className="mx-auto text-amber-400 mb-1" />
                                <div className="text-xs text-slate-400">Battery</div>
                                <div className="font-mono font-bold text-white">82%</div>
                            </div>
                            <div className="bg-slate-800/50 p-3 text-center">
                                <Navigation size={16} className="mx-auto text-purple-400 mb-1" />
                                <div className="text-xs text-slate-400">Visits</div>
                                <div className="font-mono font-bold text-white">{activeAgent.dailyStats.visits}/15</div>
                            </div>
                        </div>

                        {/* Journey Timeline */}
                        <div className="flex-1 overflow-y-auto p-4 custom-scrollbar bg-slate-900/50">
                            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Activity Log</h4>
                            <div className="space-y-6 pl-2">
                                {trackingLogs.map((log, index) => (
                                    <div key={log.id} className="relative pl-6 border-l-2 border-slate-700 last:border-0 pb-2">
                                        {/* Dot */}
                                        <div className={`absolute -left-[5px] top-1 w-2.5 h-2.5 rounded-full border-2 border-slate-900 ${index === 0 ? 'bg-blue-500 animate-pulse' : 'bg-slate-500'}`}></div>

                                        {/* Content */}
                                        <div className="flex flex-col">
                                            <span className="text-[10px] text-slate-400 font-mono mb-0.5 flex items-center gap-1">
                                                <Clock size={10} />
                                                {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                            <span className="text-sm font-bold text-white">{log.description}</span>
                                            <span className="text-xs text-slate-500 uppercase font-bold tracking-wider">{log.type.replace('_', ' ')}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* --- ACTION BUTTONS (PREMIUM GLASSMORPHISM) --- */}
            {!activeAgent && (
                <div className="absolute bottom-20 left-1/2 -translate-x-1/2 md:bottom-auto md:top-4 md:left-auto md:translate-x-0 md:right-[220px] z-30 flex gap-3 md:gap-4 w-max max-w-[90%] justify-center">
                    <button
                        onClick={onAddCompetitor}
                        className="group relative px-4 py-2 md:px-5 md:py-2.5 rounded-2xl backdrop-blur-md bg-white/80 border border-white/50 shadow-[0_8px_32px_rgba(239,68,68,0.15)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_40px_rgba(239,68,68,0.25)] active:translate-y-0 active:scale-95 overflow-hidden flex-1 md:flex-none"
                    >
                        <div className="absolute inset-0 bg-gradient-to-br from-red-50 to-red-100/50 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                        <div className="relative flex items-center gap-2 justify-center">
                            <div className="p-1 md:p-1.5 rounded-lg bg-gradient-to-br from-red-500 to-rose-600 text-white shadow-lg shadow-red-500/30 group-hover:scale-110 transition-transform duration-300">
                                <Plus size={14} strokeWidth={3} />
                            </div>
                            <span className="text-xs md:text-sm font-bold text-slate-700 group-hover:text-red-600 transition-colors tracking-tight whitespace-nowrap">
                                Add Competitor
                            </span>
                        </div>
                    </button>

                    <button
                        onClick={onAddProspect}
                        className="group relative px-4 py-2 md:px-5 md:py-2.5 rounded-2xl backdrop-blur-md bg-white/80 border border-white/50 shadow-[0_8px_32px_rgba(16,185,129,0.15)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_40px_rgba(16,185,129,0.25)] active:translate-y-0 active:scale-95 overflow-hidden flex-1 md:flex-none"
                    >
                        <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 to-emerald-100/50 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                        <div className="relative flex items-center gap-2 justify-center">
                            <div className="p-1 md:p-1.5 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/30 group-hover:scale-110 transition-transform duration-300">
                                <Plus size={14} strokeWidth={3} />
                            </div>
                            <span className="text-xs md:text-sm font-bold text-slate-700 group-hover:text-emerald-600 transition-colors tracking-tight whitespace-nowrap">
                                Add Prospect
                            </span>
                        </div>
                    </button>
                </div>
            )}

            {/* Legend */}
            {!activeAgent && (
                <div className="absolute top-4 right-4 z-30">
                    <div className="bg-slate-900/80 backdrop-blur-md rounded-xl shadow-2xl border border-slate-700 overflow-hidden w-[200px]">
                        <div
                            className="flex items-center justify-between p-3 cursor-pointer hover:bg-slate-800/50"
                            onClick={() => setIsLegendOpen(!isLegendOpen)}
                        >
                            <div className="flex items-center gap-2">
                                <Layers size={14} className="text-blue-400" />
                                <span className="font-bold text-xs text-slate-200 uppercase tracking-wide">Map Legend</span>
                            </div>
                            {isLegendOpen ? <ChevronUp size={14} className="text-slate-400" /> : <ChevronDown size={14} className="text-slate-400" />}
                        </div>

                        {isLegendOpen && (
                            <div className="px-3 pb-3 space-y-2 animate-fade-in border-t border-slate-800 pt-2">
                                <div className="flex items-center gap-3 justify-between">
                                    <div className="flex items-center gap-2 text-xs text-slate-300">
                                        <div className="w-2 h-2 rounded-full bg-blue-500"></div> Agents
                                    </div>
                                    <span className="text-[10px] font-mono text-blue-400">{activeAgentsCount}</span>
                                </div>
                                <div className="flex items-center gap-3 justify-between">
                                    <div className="flex items-center gap-2 text-xs text-slate-300">
                                        <div className="w-2 h-2 rounded-full bg-emerald-500"></div> Sites
                                    </div>
                                    <span className="text-[10px] font-mono text-emerald-400">{liveSitesCount}</span>
                                </div>
                                <div className="flex items-center gap-3 justify-between">
                                    <div className="flex items-center gap-2 text-xs text-slate-300">
                                        <div className="w-2 h-2 rounded-full bg-red-500"></div> Competitors
                                    </div>
                                    <span className="text-[10px] font-mono text-red-400">{competitorsCount}</span>
                                </div>
                                <div className="flex items-center gap-3 justify-between">
                                    <div className="flex items-center gap-2 text-xs text-slate-300">
                                        <div className="w-2 h-2 rounded-full bg-amber-400"></div> Prospects
                                    </div>
                                    <span className="text-[10px] font-mono text-amber-400">{prospectsCount}</span>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default SimulatedMap;

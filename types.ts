
export enum UserRole {
  AGENT = 'AGENT',
  MANAGER = 'MANAGER'
}

export enum ShiftStatus {
  OFF_CLOCK = 'OFF_CLOCK',
  ON_CLOCK = 'ON_CLOCK',
  ON_BREAK = 'ON_BREAK'
}

export interface Agent {
  id: string;
  name: string;
  avatar: string;
  role: UserRole;
  status: ShiftStatus;
  currentLocation: { x: number; y: number; lat: number; lng: number }; // x,y for relative map visualization
  lastActive: string;
  dailyStats: {
    visits: number;
    km: number;
    hours: number;
  };
}

export interface AgentActivityLog {
  id: string;
  agentId: string;
  type: 'SHIFT_START' | 'CHECK_IN' | 'TRANSIT' | 'IDLE' | 'COMPETITOR_LOG';
  description: string;
  timestamp: string; // ISO string
  location: { x: number; y: number };
}

export interface CompetitorSite {
  id: string;
  brand: string;
  kW: number;
  connectors: string[];
  price: string;
  location: { x: number; y: number; lat?: number; lng?: number };
  notes: string;
  photos: string[];
}

export interface LeadSite {
  id: string;
  name: string;
  status: 'PENDING' | 'VISITED' | 'CONVERTED';
  location: { x: number; y: number; lat?: number; lng?: number };
  address: string;
  // Enhanced Fields for Sales Tracking
  contactName?: string;
  contactPhone?: string;
  siteType?: string;
  parkingSpots?: number;
  interestLevel?: 'Low' | 'Medium' | 'High';
  nextFollowUp?: string;
}

export interface LogEntry {
  id: string;
  timestamp: Date;
  type: 'CHECK_IN' | 'COMPETITOR_FOUND' | 'SHIFT_START' | 'SHIFT_END' | 'NOTE';
  details: string;
}

export interface GroundingResult {
  title: string;
  uri: string;
  placeId?: string;
  source?: string;
}

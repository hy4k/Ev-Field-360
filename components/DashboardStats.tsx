import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Activity, BatteryCharging, Flag, TrendingUp } from 'lucide-react';

const data = [
  { name: '08:00', visits: 2, competitors: 1 },
  { name: '10:00', visits: 5, competitors: 2 },
  { name: '12:00', visits: 8, competitors: 3 },
  { name: '14:00', visits: 12, competitors: 5 },
  { name: '16:00', visits: 15, competitors: 6 },
];

const StatCard = ({ title, value, sub, icon: Icon, color }: any) => (
    <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex items-start justify-between">
        <div>
            <p className="text-slate-500 text-sm font-medium mb-1">{title}</p>
            <h3 className="text-2xl font-bold text-slate-800">{value}</h3>
            <p className={`text-xs mt-1 ${sub.includes('+') ? 'text-green-600' : 'text-slate-400'}`}>{sub}</p>
        </div>
        <div className={`p-2 rounded-lg ${color}`}>
            <Icon size={20} className="text-white" />
        </div>
    </div>
);

const DashboardStats: React.FC = () => {
  return (
    <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard title="Active Agents" value="12" sub="8 Online Now" icon={Activity} color="bg-blue-500" />
            <StatCard title="Total Visits" value="142" sub="+18% vs yesterday" icon={Flag} color="bg-indigo-500" />
            <StatCard title="Competitors" value="34" sub="5 New today" icon={BatteryCharging} color="bg-orange-500" />
            <StatCard title="Avg Dwell Time" value="18m" sub="-2m vs avg" icon={TrendingUp} color="bg-emerald-500" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-100">
                <h3 className="text-lg font-bold text-slate-800 mb-4">Activity Timeline</h3>
                <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={data}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                            <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                            <Tooltip cursor={{fill: '#f1f5f9'}} contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                            <Bar dataKey="visits" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                            <Bar dataKey="competitors" fill="#f97316" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

             <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-100">
                <h3 className="text-lg font-bold text-slate-800 mb-4">Coverage Velocity</h3>
                 <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={data}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                            <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                            <Tooltip />
                            <Line type="monotone" dataKey="visits" stroke="#10b981" strokeWidth={3} dot={{r: 4, fill: '#10b981', strokeWidth: 2, stroke: '#fff'}} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    </div>
  );
};

export default DashboardStats;


import React from 'react';
import { MapPin, User, Zap, BatteryCharging, ChevronRight, Navigation, ExternalLink } from 'lucide-react';

type DataType = 'AGENT' | 'SITE' | 'COMPETITOR' | 'PROSPECT';

interface DataListProps {
  title: string;
  data: any[];
  type: DataType;
  onLocate: (id: string, location: { x: number, y: number }) => void;
}

const DataList: React.FC<DataListProps> = ({ title, data, type, onLocate }) => {
  
  const getIcon = () => {
    switch (type) {
      case 'AGENT': return <User size={24} className="text-blue-500" />;
      case 'SITE': return <Zap size={24} className="text-emerald-500" />;
      case 'COMPETITOR': return <BatteryCharging size={24} className="text-red-500" />;
      case 'PROSPECT': return <MapPin size={24} className="text-amber-500" />;
    }
  };

  const renderItem = (item: any) => {
    // Normalize data structure for display
    let name = item.name || item.brand || 'Unknown';
    let subtitle = '';
    let status = '';
    let statusColor = '';
    // Normalize location access
    let location = item.currentLocation || item.location || { x: 50, y: 50 };

    if (type === 'AGENT') {
      subtitle = `${item.dailyStats.visits} visits • ${item.lastActive}`;
      status = item.status.replace('_', ' ');
      statusColor = item.status === 'ON_CLOCK' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500';
    } else if (type === 'COMPETITOR') {
      subtitle = `${item.kW}kW • ${item.connectors.join(', ')}`;
      status = item.price;
      statusColor = 'bg-slate-100 text-slate-700';
    } else {
      subtitle = item.address;
      status = item.status;
      statusColor = item.status === 'CONVERTED' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700';
    }

    return (
      <div 
        key={item.id} 
        className="group flex items-center justify-between p-4 bg-white border border-slate-100 rounded-xl shadow-sm hover:shadow-md hover:border-blue-200 transition-all duration-200 cursor-pointer"
        onClick={() => onLocate(item.id, location)}
      >
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center shrink-0 group-hover:bg-white group-hover:scale-110 transition-all shadow-sm">
             {item.avatar ? (
               <img src={item.avatar} alt={name} className="w-full h-full rounded-full object-cover" />
             ) : (
               getIcon()
             )}
          </div>
          <div>
            <h4 className="font-bold text-slate-800 text-base group-hover:text-blue-600 transition-colors">{name}</h4>
            <p className="text-sm text-slate-500">{subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
           {status && (
             <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide hidden md:inline-block ${statusColor}`}>
               {status}
             </span>
           )}
           
           <button 
             onClick={(e) => { e.stopPropagation(); onLocate(item.id, location); }}
             className="flex items-center gap-2 px-4 py-2 bg-blue-50 hover:bg-blue-600 hover:text-white text-blue-600 rounded-lg transition-all border border-blue-100 hover:border-blue-600 shadow-sm"
             title="Locate on Map"
           >
             <Navigation size={16} />
             <span className="text-sm font-bold">Locate</span>
           </button>
        </div>
      </div>
    );
  };

  return (
    <div className="p-6 md:p-8 max-w-6xl mx-auto animate-fade-in">
      <div className="flex items-center justify-between mb-8 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-3">
            {getIcon()} {title}
          </h2>
          <p className="text-slate-500 mt-1">
            Displaying {data.length} records from the database.
          </p>
        </div>
        <div className="hidden md:block">
            <span className="text-xs font-mono text-slate-400 bg-slate-50 px-3 py-1 rounded border border-slate-200">
                DB_CONNECTED: TRUE
            </span>
        </div>
      </div>

      <div className="space-y-3">
        {data.map(renderItem)}
      </div>

      {data.length === 0 && (
          <div className="text-center py-16 bg-white rounded-2xl border-2 border-dashed border-slate-200">
              <div className="mx-auto w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                  <ExternalLink className="text-slate-300" />
              </div>
              <p className="text-slate-500 font-medium">No records found for this category.</p>
              <p className="text-sm text-slate-400 mt-1">Try refreshing the data source.</p>
          </div>
      )}
    </div>
  );
};

export default DataList;

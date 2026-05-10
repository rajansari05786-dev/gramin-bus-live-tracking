import React, { useState, useMemo } from 'react';
import { Bus, Stop } from '../../lib/types';
import { TrackingMap } from '../TrackingMap';
import { MapPin, Navigation, Clock, Search, ChevronRight, Zap, Share2 } from 'lucide-react';
import { cn } from '../../lib/utils';
import { motion } from 'motion/react';

interface TrackScreenProps {
  buses: Bus[];
  stops: Stop[];
}

export function TrackScreen({ buses, stops }: TrackScreenProps) {
  const [selectedBusId, setSelectedBusId] = useState<string>(buses[0]?.id || '');
  const [searchQuery, setSearchQuery] = useState('');

  const activeBus = useMemo(() => 
    buses.find(b => b.id === selectedBusId) || buses[0], 
  [buses, selectedBusId]);

  if (!activeBus) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center space-y-4">
        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center text-slate-300">
          <Navigation size={32} />
        </div>
        <p className="font-black text-slate-400 uppercase tracking-widest text-[10px]">No active buses detected on radar</p>
      </div>
    );
  }

  const filteredBuses = buses.filter(b => 
    b.busNumber.includes(searchQuery) || 
    b.currentVillage?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-in slide-in-from-right-4 duration-500 pb-20">
      <div className="flex justify-between items-end">
        <div>
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Live Mapping</span>
          <h2 className="text-4xl font-black text-slate-900 leading-tight italic tracking-tighter uppercase">Gramin Radar</h2>
        </div>
        <button className="w-12 h-12 bg-white rounded-2xl border border-slate-100 flex items-center justify-center text-slate-500 shadow-sm hover:scale-105 active:scale-95 transition-all">
          <Share2 size={20} />
        </button>
      </div>

      {/* Quick Stats Overlay */}
      <div className="grid grid-cols-3 gap-3">
         {[
           { label: 'Active', value: buses.filter(b => b.status === 'on-road').length, color: 'text-green-600' },
           { label: 'Standby', value: buses.filter(b => b.status === 'stopped').length, color: 'text-slate-400' },
           { label: 'Total', value: buses.length, color: 'text-slate-900' },
         ].map(stat => (
           <div key={stat.label} className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm text-center">
              <p className="text-xl font-black text-slate-800">{stat.value}</p>
              <p className="text-[8px] font-black uppercase text-slate-400 tracking-widest">{stat.label}</p>
           </div>
         ))}
      </div>

      <div className="bg-white rounded-[3rem] border border-slate-100 overflow-hidden shadow-2xl relative">
        <div className="h-[450px]">
          <TrackingMap bus={activeBus} stops={stops} />
        </div>
        
        {/* Floating Controls */}
        <div className="absolute top-6 left-6 right-6 flex flex-col gap-3">
           <div className="relative group">
              <input 
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Bus ID or Village..."
                className="w-full h-14 bg-white/90 backdrop-blur-md rounded-[1.5rem] border border-white shadow-xl px-12 text-sm font-bold focus:outline-none focus:ring-4 focus:ring-green-500/10 transition-all placeholder:text-slate-400"
              />
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
           </div>
        </div>

        {/* ETA Prediction Card */}
        <div className="absolute bottom-6 left-6 right-6">
           <motion.div 
             key={activeBus.id}
             initial={{ y: 20, opacity: 0 }}
             animate={{ y: 0, opacity: 1 }}
             className="bg-slate-900 rounded-[2.5rem] p-6 text-white shadow-2xl relative overflow-hidden"
           >
              <div className="relative z-10 space-y-4">
                 <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                       <div className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center text-green-400 shadow-inner">
                          <Navigation size={20} className="animate-pulse" />
                       </div>
                       <div>
                          <p className="text-[9px] font-black text-white/40 uppercase tracking-widest">Target Asset</p>
                          <h4 className="text-sm font-black italic">Unit {activeBus.busNumber} • {activeBus.currentVillage}</h4>
                       </div>
                    </div>
                    <div className="text-right">
                       <p className="text-[14px] font-black text-green-400 italic">{activeBus.speed || 45} KM/H</p>
                       <p className="text-[8px] font-bold text-white/30 uppercase">Current Velocity</p>
                    </div>
                 </div>

                 <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                       <p className="text-[8px] font-black text-white/30 uppercase tracking-widest mb-1.5 flex items-center gap-2">
                          <Clock size={10} />
                          ETA (Next Stand)
                       </p>
                       <p className="text-lg font-black italic text-white leading-tight">12 MINS</p>
                    </div>
                    <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                       <p className="text-[8px] font-black text-white/30 uppercase tracking-widest mb-1.5 flex items-center gap-2">
                          <MapPin size={10} />
                          Next Station
                       </p>
                       <p className="text-lg font-black italic text-white leading-tight truncate">{activeBus.nextStop}</p>
                    </div>
                 </div>
              </div>
              <div className="absolute top-0 right-0 p-8 opacity-5">
                 <Zap size={140} fill="currentColor" />
              </div>
           </motion.div>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-4">Registry Fleet</h3>
        <div className="space-y-3">
          {filteredBuses.map((bus) => (
            <motion.button
              key={bus.id}
              onClick={() => setSelectedBusId(bus.id)}
              whileTap={{ scale: 0.98 }}
              className={cn(
                "w-full p-4 rounded-[2rem] border transition-all flex items-center justify-between group",
                selectedBusId === bus.id 
                  ? "bg-slate-900 border-slate-900 text-white shadow-xl shadow-slate-900/10" 
                  : "bg-white border-slate-100 text-slate-800 hover:border-green-200"
              )}
            >
              <div className="flex items-center gap-4">
                <div className={cn(
                  "w-12 h-12 rounded-2xl flex items-center justify-center font-black transition-colors",
                  selectedBusId === bus.id ? "bg-white/10 text-green-400" : "bg-slate-50 text-slate-400"
                )}>
                  {bus.busNumber}
                </div>
                <div className="text-left">
                  <p className={cn(
                    "font-black text-sm uppercase italic tracking-tight",
                    selectedBusId === bus.id ? "text-white" : "text-slate-800"
                  )}>
                    {bus.currentVillage}
                  </p>
                  <p className={cn(
                    "text-[9px] font-bold uppercase tracking-widest",
                    selectedBusId === bus.id ? "text-white/40" : "text-slate-440"
                  )}>
                    To {bus.nextStop}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                 <div className="text-right hidden sm:block text-white/50">
                    <p className="text-xs font-black">{bus.speed} KM/H</p>
                    <p className="text-[8px] font-bold uppercase">Tracking</p>
                 </div>
                 <div className={cn(
                   "w-10 h-10 rounded-xl flex items-center justify-center transition-colors",
                   selectedBusId === bus.id ? "bg-green-500 text-white" : "bg-slate-50 text-slate-300"
                 )}>
                    <ChevronRight size={18} />
                 </div>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
}

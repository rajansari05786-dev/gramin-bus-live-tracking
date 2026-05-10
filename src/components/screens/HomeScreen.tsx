import React from 'react';
import { Bus, Stop } from '../../lib/types';
import { BusSearch } from '../BusSearch';
import { BusCard } from '../BusCard';
import { Bus as BusIcon, Route as RouteIcon, ShieldCheck, Clock, Crown, TrendingUp, Sparkles, MapPin } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../../lib/utils';
import { useAuth } from '../../context/AuthContext';

interface HomeScreenProps {
  buses: Bus[];
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onSelectBus: (bus: Bus) => void;
}

export function HomeScreen({ buses, searchQuery, setSearchQuery, onSelectBus }: HomeScreenProps) {
  const { profile } = useAuth();

  const filteredBuses = buses.filter(b => 
    b.busNumber.includes(searchQuery) || 
    b.currentVillage.toLowerCase().includes(searchQuery.toLowerCase()) ||
    b.nextStop.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-center bg-white/40 backdrop-blur-md p-4 rounded-3xl border border-white/50 shadow-sm">
        <div className="space-y-0.5">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Namaste,</p>
          <h2 className="text-xl font-black text-slate-800">{profile?.displayName || 'Gramin Guest'}</h2>
        </div>
        <div className="flex items-center gap-2 bg-green-600 text-white px-3 py-1.5 rounded-2xl shadow-lg shadow-green-600/20">
          <Crown size={14} className="fill-white" />
          <span className="text-[10px] font-black uppercase tracking-tighter">Pro member</span>
        </div>
      </div>

      <div className="space-y-2">
        <h1 className="text-4xl font-black text-slate-900 leading-tight">
          Find your <span className="text-green-600">Gramin</span> bus instantly
        </h1>
        <p className="text-slate-500 font-medium">Real-time tracking for Bairia, Ballia & surrounding villages.</p>
      </div>

      <div className="sticky top-[88px] z-20">
        <BusSearch onSearch={setSearchQuery} />
      </div>

      {/* Hero Slider / Static Banner */}
      <div className="bg-gradient-to-br from-green-600 to-green-700 rounded-[2.5rem] p-8 text-white relative overflow-hidden group shadow-2xl shadow-green-600/20">
        <div className="relative z-10 space-y-4">
          <div className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-full w-fit">
            <span className="text-[10px] font-black uppercase tracking-widest">New Feature</span>
          </div>
          <h3 className="text-3xl font-black italic tracking-tight">Predictive ETA</h3>
          <p className="text-green-50/80 text-sm leading-relaxed max-w-[200px]">
            AI-powered arrival times using live road traffic data.
          </p>
          <button className="bg-white text-green-700 px-6 py-2.5 rounded-2xl font-black text-xs uppercase tracking-widest hover:scale-105 transition-transform">
            Try Now
          </button>
        </div>
        <TrendingUp size={160} className="absolute -right-8 -bottom-8 text-white/10 -rotate-12 group-hover:rotate-0 transition-transform duration-700" />
      </div>

      {/* AI Smart Suggestion */}
      <div className="bg-white rounded-[2.5rem] p-6 border border-slate-100 shadow-sm space-y-4">
         <div className="flex items-center gap-2 text-purple-600">
            <Sparkles size={18} fill="currentColor" className="opacity-20" />
            <h4 className="text-[10px] font-black uppercase tracking-widest">Smart AI Suggestion</h4>
         </div>
         <div className="flex gap-4 items-start">
            <div className="w-12 h-12 rounded-2xl bg-purple-50 flex items-center justify-center text-purple-600 flex-shrink-0">
               <MapPin size={24} />
            </div>
            <div className="space-y-1">
               <p className="text-sm font-black text-slate-800 leading-tight">Fastest route to Ballia found!</p>
               <p className="text-xs text-slate-500 font-medium leading-relaxed">
                  Based on your history, take <span className="text-slate-900 font-bold">Bus 01</span> from Suramanpur at <span className="text-slate-900 font-bold">4:15 PM</span> to save 12 mins.
               </p>
            </div>
         </div>
      </div>

      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h3 className="font-black text-slate-800 flex items-center gap-2.5 uppercase tracking-tighter text-lg">
            <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500">
               <RouteIcon size={18} />
            </div>
            Active Routes
          </h3>
          <div className="flex items-center gap-1.5 bg-green-50 text-green-600 px-3 py-1 rounded-full border border-green-100">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
            <span className="text-[10px] font-black uppercase tracking-widest">Live Now</span>
          </div>
        </div>

        <div className="grid gap-4">
          {filteredBuses.length > 0 ? (
            filteredBuses.map((bus, idx) => (
              <motion.div
                key={bus.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.1 }}
              >
                <BusCard bus={bus} onSelect={onSelectBus} />
              </motion.div>
            ))
          ) : (
            <div className="bg-white rounded-[2rem] p-12 text-center border-2 border-dashed border-slate-100 flex flex-col items-center gap-4">
              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-300">
                <BusIcon size={32} />
              </div>
              <p className="text-slate-400 font-bold">No buses found in this sector</p>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 pb-12">
        <div className="bg-slate-900 rounded-[2rem] p-6 text-white space-y-4">
          <div className="w-10 h-10 bg-white/10 rounded-2xl flex items-center justify-center">
            <ShieldCheck size={20} className="text-green-400" />
          </div>
          <h4 className="font-bold text-sm">Emergency Support</h4>
          <p className="text-[10px] text-slate-400 uppercase tracking-widest font-black">24/7 Active</p>
        </div>
        <div className="bg-white rounded-[2rem] p-6 border border-slate-100 space-y-4 shadow-sm">
          <div className="w-10 h-10 bg-green-100 rounded-2xl flex items-center justify-center text-green-600">
            <Clock size={20} />
          </div>
          <h4 className="font-bold text-sm text-slate-800">History</h4>
          <p className="text-[10px] text-slate-400 uppercase tracking-widest font-black">View Trips</p>
        </div>
      </div>
    </div>
  );
}

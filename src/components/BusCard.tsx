import React, { useState } from 'react';
import { Bus } from '../lib/types';
import { Bus as BusIcon, Users, MapPin, Clock, ArrowRight, BrainCircuit } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface BusCardProps {
  bus: Bus;
  onSelect: (bus: Bus) => void;
}

export const BusCard = React.memo(({ bus, onSelect }: BusCardProps) => {
  const seatsLeft = bus.capacity - bus.occupiedSeats.length;
  const isFull = seatsLeft <= 0;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4, scale: 1.01 }}
      whileTap={{ scale: 0.98 }}
      className="bg-white rounded-[2.5rem] border border-slate-100 p-6 shadow-sm hover:shadow-2xl hover:shadow-slate-200/40 transition-all cursor-pointer group relative overflow-hidden"
      onClick={() => onSelect(bus)}
    >
      <div className="flex justify-between items-start mb-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-green-50 flex items-center justify-center text-green-600 transition-colors group-hover:bg-green-600 group-hover:text-white group-hover:rotate-6">
            <BusIcon size={28} />
          </div>
          <div>
            <h3 className="font-black text-slate-900 text-xl italic tracking-tighter uppercase leading-none">Bus {bus.busNumber}</h3>
            <p className="text-[10px] text-slate-400 font-black tracking-widest uppercase mt-1">{bus.plateNumber}</p>
          </div>
        </div>
        <div className={cn(
          "px-3 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest flex items-center gap-1.5 shadow-sm",
          bus.status === 'on-road' ? "bg-green-50 text-green-700" :
          bus.status === 'stopped' ? "bg-amber-50 text-amber-700" :
          "bg-rose-50 text-rose-700"
        )}>
          <div className={cn("w-1.5 h-1.5 rounded-full", bus.status === 'on-road' ? "bg-green-500 animate-pulse" : "bg-current")}></div>
          {bus.status.replace('-', ' ')}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-y-4 gap-x-6 mb-6">
        <div className="flex items-center gap-2.5 text-slate-500">
          <div className="w-8 h-8 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400">
            <MapPin size={16} />
          </div>
          <div className="space-y-0.5">
            <p className="text-[8px] font-black uppercase tracking-widest opacity-50 leading-none">At</p>
            <p className="text-xs font-black text-slate-800 italic uppercase truncate max-w-[80px]">{bus.currentVillage}</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2.5 text-slate-500">
          <div className="w-8 h-8 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400">
            <Clock size={16} />
          </div>
          <div className="space-y-0.5">
            <p className="text-[8px] font-black uppercase tracking-widest opacity-50 leading-none">Heading To</p>
            <p className="text-xs font-black text-slate-800 italic uppercase truncate max-w-[80px]">{bus.nextStop}</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 text-slate-500 col-span-2">
          <div className="w-8 h-8 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400">
            <Users size={16} />
          </div>
          <div className="space-y-0.5 w-full pr-4">
            <div className="flex justify-between items-end">
              <p className="text-[8px] font-black uppercase tracking-widest opacity-50 leading-none">Availability</p>
              <p className={cn(
                "text-[10px] font-black uppercase tracking-widest",
                seatsLeft < 5 ? "text-rose-600" : "text-green-600"
              )}>
                {isFull ? "No Seats" : `${seatsLeft} Seats Left`}
              </p>
            </div>
            <div className="h-1.5 bg-slate-100 rounded-full mt-1.5 overflow-hidden w-full">
              <div 
                className={cn("h-full transition-all duration-1000", isFull ? "bg-rose-500" : "bg-green-500")}
                style={{ width: `${(1 - seatsLeft / bus.capacity) * 100}%` }}
              ></div>
            </div>
          </div>
        </div>
      </div>

      {/* AI Prediction Badge */}
      <div className="bg-gradient-to-r from-purple-50 to-indigo-50 p-4 rounded-[1.5rem] border border-purple-100 flex items-center gap-4">
         <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-purple-600 shadow-sm">
            <BrainCircuit size={20} />
         </div>
         <div className="flex-1">
            <p className="text-[10px] font-black text-purple-900 uppercase tracking-tight">AI Flight Projection</p>
            <p className="text-[9px] text-purple-600 font-bold opacity-70">High probability of seats at Suramanpur</p>
         </div>
      </div>

      <div className="mt-6 pt-4 border-t border-slate-50 flex justify-between items-center group/btn">
        <div className="flex -space-x-2">
          {[1,2,3].map(i => (
            <div key={i} className="w-6 h-6 rounded-full bg-slate-100 border-2 border-white flex items-center justify-center">
              <div className="w-1 h-1 bg-slate-400 rounded-full"></div>
            </div>
          ))}
          <div className="pl-4">
            <p className="text-[8px] font-black text-slate-300 uppercase tracking-widest">Active Passengers</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-green-600 font-black uppercase tracking-widest text-[10px] transition-all group-hover/btn:gap-4">
          Reserve <ArrowRight size={16} />
        </div>
      </div>
    </motion.div>
  );
});

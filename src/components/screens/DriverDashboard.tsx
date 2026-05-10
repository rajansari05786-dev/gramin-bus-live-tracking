import React, { useState, useEffect } from 'react';
import { Bus as BusType } from '../../lib/types';
import { Bus, MapPin, Play, Square, Users, AlertTriangle, LogOut, Navigation, Settings } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../../lib/utils';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { handleFirestoreError, OperationType } from '../../lib/firestoreErrors';

export function DriverDashboard() {
  const [isTripActive, setIsTripActive] = useState(false);
  const [paxCount, setPaxCount] = useState(12);
  const [speed, setSpeed] = useState(0);
  const busId = 'bus_01'; // Default for demo

  useEffect(() => {
    let interval: any;
    if (isTripActive) {
      interval = setInterval(async () => {
        const newSpeed = Math.floor(Math.random() * 20) + 40;
        setSpeed(newSpeed);
        
        try {
          await updateDoc(doc(db, 'buses', busId), {
            speed: newSpeed,
            lastUpdated: serverTimestamp(),
            status: 'on-road'
          });
        } catch (err) {
          console.error("Failed to sync speed:", err);
        }
      }, 5000);
    } else {
      updateDoc(doc(db, 'buses', busId), {
        speed: 0,
        status: 'stopped',
        lastUpdated: serverTimestamp()
      }).catch(console.error);
    }
    return () => clearInterval(interval);
  }, [isTripActive]);

  const handlePaxChange = async (newCount: number) => {
    setPaxCount(newCount);
    try {
      await updateDoc(doc(db, 'buses', busId), {
        occupiedSeatsCount: newCount // Assuming we added this field or adapting
      });
    } catch (err) {
      console.error("Failed to sync pax:", err);
    }
  };

  return (
    <div className="space-y-8 pb-32 animate-in zoom-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Driver Mode</span>
          <h2 className="text-3xl font-black text-slate-900 leading-tight">Unit #01</h2>
        </div>
        <div className="w-12 h-12 bg-white rounded-2xl border border-slate-100 flex items-center justify-center text-slate-800 shadow-sm">
          <Settings size={20} />
        </div>
      </div>

      {/* Main Status Panel */}
      <div className={cn(
        "rounded-[3rem] p-8 text-white transition-all duration-700 relative overflow-hidden shadow-2xl",
        isTripActive ? "bg-green-600 shadow-green-600/30" : "bg-slate-800 shadow-slate-800/30"
      )}>
        <div className="relative z-10 flex flex-col items-center text-center space-y-6">
          <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center animate-pulse">
            <Bus size={40} />
          </div>
          <div>
            <h3 className="text-4xl font-black uppercase tracking-tight">{isTripActive ? 'ACTIVE' : 'IDLE'}</h3>
            <p className="text-white/60 font-medium text-sm mt-1">
              {isTripActive ? `${speed} km/h • Ballia Route` : 'Ready to start trip?'}
            </p>
          </div>
          
          <button 
            onClick={() => setIsTripActive(!isTripActive)}
            className={cn(
               "w-full h-20 rounded-3xl font-black text-lg uppercase tracking-widest flex items-center justify-center gap-4 transition-all shadow-xl",
               isTripActive ? "bg-white text-green-700 shadow-white/20" : "bg-green-500 text-white shadow-green-500/20"
            )}
          >
            {isTripActive ? (
              <><Square size={24} fill="currentColor" /> End Trip</>
            ) : (
              <><Play size={24} fill="currentColor" /> Start Trip</>
            )}
          </button>
        </div>
        <Navigation size={200} className="absolute -right-16 -top-16 text-white/5 rotate-[15deg]" />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <Users size={20} className="text-blue-600" />
            <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Live</span>
          </div>
          <div>
             <p className="text-4xl font-black text-slate-800 leading-none">{paxCount}</p>
             <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Passengers</p>
          </div>
          <div className="flex gap-2">
             <button onClick={() => handlePaxChange(Math.max(0, paxCount - 1))} className="flex-1 h-10 bg-slate-50 rounded-xl font-bold">-</button>
             <button onClick={() => handlePaxChange(paxCount + 1)} className="flex-1 h-10 bg-slate-50 rounded-xl font-bold">+</button>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-4">
          <div className="flex justify-between items-center">
            <MapPin size={20} className="text-orange-600" />
            <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Next</span>
          </div>
          <div>
             <p className="text-sm font-black text-slate-800 leading-tight">Moon Chapra</p>
             <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Arriving in 4m</p>
          </div>
          <button className="w-full h-10 bg-orange-50 text-orange-600 rounded-xl text-[10px] font-black uppercase tracking-widest">
            Announce
          </button>
        </div>
      </div>

      <div className="space-y-4">
        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-4">Emergency Controls</h4>
        <div className="bg-red-50 p-6 rounded-[2.5rem] border border-red-100 flex items-center justify-between group">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-red-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-red-600/30">
               <AlertTriangle size={24} />
            </div>
            <div>
               <h4 className="font-black text-red-900 text-sm italic">Emergency SOS</h4>
               <p className="text-[10px] font-bold text-red-700/60 uppercase tracking-tight">Active Central Hub</p>
            </div>
          </div>
          <button className="bg-white text-red-600 p-4 rounded-2xl shadow-sm border border-red-100 hover:bg-red-600 hover:text-white transition-all">
             TRIGGER
          </button>
        </div>
      </div>

      <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm">
         <div className="flex justify-between items-center mb-6">
            <h4 className="font-black text-slate-800 text-sm uppercase tracking-tighter">Route Log</h4>
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">May 09, 2026</span>
         </div>
         <div className="space-y-4">
            {[
              { time: '14:20', loc: 'Bairia Stand', status: 'Departed' },
              { time: '14:35', loc: 'Daljeet Tola', status: 'Reached' },
              { time: '14:50', loc: 'Suramanpur', status: 'Delayed' },
            ].map(log => (
              <div key={log.time} className="flex justify-between items-center">
                 <div className="flex items-center gap-3">
                    <p className="text-[10px] font-black text-slate-300">{log.time}</p>
                    <p className="font-bold text-slate-700 text-xs">{log.loc}</p>
                 </div>
                 <span className="text-[9px] font-black uppercase text-slate-400 bg-slate-50 px-2 py-1 rounded-lg">{log.status}</span>
              </div>
            ))}
         </div>
      </div>
    </div>
  );
}

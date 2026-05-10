import React, { useState } from 'react';
import { 
  Bus, 
  Map as MapIcon, 
  Users, 
  DollarSign, 
  TrendingUp, 
  Activity, 
  Search, 
  ArrowUpRight,
  MoreHorizontal,
  LayoutDashboard,
  Truck,
  ShieldCheck,
  BarChart3
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../../lib/utils';
import { FleetManager } from '../admin/FleetManager';
import { UserManager } from '../admin/UserManager';
import { AnalyticsView } from '../admin/AnalyticsView';

type AdminTab = 'overview' | 'fleet' | 'users' | 'analytics';

export function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  const stats = [
    { label: 'Total Revenue', value: '₹ 42,912', icon: DollarSign, color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'Active Buses', value: '18', icon: Bus, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Daily Pax', value: '1,204', icon: Users, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'Load Factor', value: '84%', icon: TrendingUp, color: 'text-orange-600', bg: 'bg-orange-50' },
  ];

  const tabs = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'fleet', label: 'Fleet', icon: Truck },
    { id: 'users', label: 'Network', icon: Users },
    { id: 'analytics', label: 'Stats', icon: BarChart3 },
  ];

  return (
    <div className="space-y-8 pb-32">
      {/* Sub-Navigation for Admin */}
      <div className="flex gap-2 p-1 bg-slate-100 rounded-3xl sticky top-0 z-30">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as AdminTab)}
            className={cn(
              "flex-1 h-12 rounded-2xl flex items-center justify-center gap-2 transition-all text-[10px] font-black uppercase tracking-widest",
              activeTab === tab.id 
                ? "bg-slate-900 text-white shadow-lg shadow-slate-900/20" 
                : "text-slate-400 hover:text-slate-600"
            )}
          >
            <tab.icon size={16} />
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'overview' && (
          <motion.div 
            key="overview"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-8"
          >
            <div className="flex justify-between items-center bg-slate-900 p-6 rounded-[2.5rem] text-white">
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest opacity-60">Admin Console</span>
                <h2 className="text-2xl font-black tracking-tight">Fleet Overview</h2>
              </div>
              <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center text-white">
                <Activity size={24} className="animate-pulse" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {stats.map(stat => (
                <div key={stat.label} className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-4">
                   <div className={cn("w-10 h-10 rounded-2xl flex items-center justify-center", stat.bg, stat.color)}>
                      <stat.icon size={20} />
                   </div>
                   <div>
                      <p className="text-2xl font-black text-slate-800 leading-none">{stat.value}</p>
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-1">{stat.label}</p>
                   </div>
                </div>
              ))}
            </div>

            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-[2.5rem] p-8 text-white relative overflow-hidden shadow-2xl shadow-blue-600/20 group">
               <div className="relative z-10 space-y-4">
                   <h4 className="font-black text-xl italic uppercase tracking-tighter">Global Broadcast</h4>
                   <p className="text-blue-50/80 text-xs leading-relaxed max-w-[200px]">Send push notifications to all passengers or drivers instantly.</p>
                   <button className="bg-white text-blue-700 px-6 py-2.5 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center gap-2 group-hover:gap-4 transition-all">
                      Broadcast Now
                      <ArrowUpRight size={14} />
                   </button>
               </div>
               <MoreHorizontal size={120} className="absolute -right-8 -bottom-8 text-white/5 -rotate-12" />
            </div>
          </motion.div>
        )}

        {activeTab === 'fleet' && (
          <motion.div key="fleet" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <FleetManager />
          </motion.div>
        )}

        {activeTab === 'users' && (
          <motion.div key="users" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <UserManager />
          </motion.div>
        )}

        {activeTab === 'analytics' && (
          <motion.div key="analytics" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <AnalyticsView />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

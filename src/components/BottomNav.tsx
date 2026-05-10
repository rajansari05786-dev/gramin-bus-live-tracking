import React from 'react';
import { Home, Map, BookMarked, User, Bell } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';

export type Tab = 'home' | 'track' | 'bookings' | 'notifications' | 'profile';

interface BottomNavProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
}

export function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  const tabs = [
    { id: 'home', icon: Home, label: 'Home' },
    { id: 'track', icon: Map, label: 'Track' },
    { id: 'bookings', icon: BookMarked, label: 'Bookings' },
    { id: 'notifications', icon: Bell, label: 'Alerts' },
    { id: 'profile', icon: User, label: 'Profile' },
  ] as const;

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-lg bg-white/90 backdrop-blur-2xl border-t border-slate-100 px-4 py-3 pb-8 flex justify-around items-center z-50 rounded-t-[2.5rem] shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.05)]">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={cn(
              "flex flex-col items-center gap-1.5 p-2 rounded-2xl transition-all relative outline-none",
              isActive ? "text-green-600 scale-105" : "text-slate-500 hover:text-slate-700"
            )}
          >
            <div className={cn(
              "w-10 h-10 rounded-2xl flex items-center justify-center transition-all duration-300",
              isActive ? "bg-green-50 shadow-md shadow-green-600/5 rotate-0" : "bg-transparent rotate-0"
            )}>
              <Icon 
                size={22} 
                className={cn("transition-all duration-300", isActive ? "stroke-[2.5px]" : "stroke-[2px]")} 
              />
            </div>
            <span className={cn(
              "text-[8px] font-black uppercase tracking-[0.15em] transition-all duration-300",
              isActive ? "opacity-100 translate-y-0" : "opacity-0 translate-y-1 h-0"
            )}>
              {tab.label}
            </span>
            {isActive && (
              <motion.div 
                layoutId="nav-dot"
                className="w-1 h-1 rounded-full bg-green-600 absolute -bottom-1"
              />
            )}
          </button>
        );
      })}
    </nav>
  );
}

import React from 'react';
import { UserProfile, UserRole } from '../../lib/types';
import { 
  User as UserIcon, 
  Settings, 
  Shield, 
  LogOut, 
  ChevronRight, 
  Languages, 
  Smartphone,
  Wallet,
  Star,
  Users
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../../lib/utils';

export function ProfileScreen() {
  const { profile, logout, updateRole } = useAuth();

  const menuItems = [
    { icon: Wallet, label: 'Gramin Wallet', value: '₹ 124.00', color: 'text-green-600', bg: 'bg-green-50' },
    { icon: UserIcon, label: 'Edit Profile', color: 'text-blue-600', bg: 'bg-blue-50' },
    { icon: Star, label: 'My Saved Routes', color: 'text-orange-600', bg: 'bg-orange-50' },
    { icon: Languages, label: 'Language', value: profile?.language === 'hi' ? 'Hindi' : 'English', color: 'text-purple-600', bg: 'bg-purple-50' },
    { icon: Smartphone, label: 'App Settings', color: 'text-slate-600', bg: 'bg-slate-50' },
  ];

  return (
    <div className="space-y-8 pb-32 animate-in fade-in slide-in-from-right-4 duration-500">
      <div className="text-center pt-8 space-y-4">
        <div className="relative inline-block">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-green-500 to-green-700 border-4 border-white shadow-xl flex items-center justify-center text-white text-3xl font-black">
            {profile?.displayName?.charAt(0) || 'G'}
          </div>
          <div className="absolute bottom-0 right-0 w-8 h-8 bg-white rounded-full shadow-lg flex items-center justify-center border border-slate-100 text-green-600">
            <Shield size={16} fill="currentColor" className="opacity-20" />
          </div>
        </div>
        <div>
          <h2 className="text-3xl font-black text-slate-800 leading-none">{profile?.displayName || 'User'}</h2>
          <p className="text-sm font-medium text-slate-400 mt-2">{profile?.email}</p>
        </div>
      </div>

      {/* Role Switcher (For Demo Purposes) */}
      <div className="bg-slate-900 rounded-[2.5rem] p-6 text-white space-y-4 shadow-xl">
         <div className="flex justify-between items-center">
            <h4 className="text-xs font-black uppercase tracking-widest opacity-60">System Role</h4>
            <span className="bg-green-500 text-[10px] font-black uppercase px-2 py-1 rounded-lg">{profile?.role}</span>
         </div>
         <div className="grid grid-cols-3 gap-2">
            {(['passenger', 'driver', 'admin'] as UserRole[]).map((role) => (
              <button
                key={role}
                onClick={() => updateRole(role)}
                className={cn(
                  "py-2 rounded-xl text-[10px] font-black uppercase tracking-tighter transition-all",
                  profile?.role === role 
                    ? "bg-white text-slate-900 shadow-lg scale-105" 
                    : "bg-white/10 text-white/50 hover:bg-white/20"
                )}
              >
                {role}
              </button>
            ))}
         </div>
      </div>

      <div className="space-y-4">
        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-4">Account Overview</h4>
        <div className="bg-white rounded-[2.5rem] border border-slate-100 overflow-hidden shadow-sm">
          {menuItems.map((item, idx) => (
            <button
              key={item.label}
              className={cn(
                "w-full px-6 py-5 flex justify-between items-center hover:bg-slate-50 transition-colors",
                idx !== menuItems.length - 1 && "border-b border-slate-50"
              )}
            >
              <div className="flex items-center gap-4">
                <div className={cn("w-10 h-10 rounded-2xl flex items-center justify-center", item.bg, item.color)}>
                  <item.icon size={20} />
                </div>
                <span className="font-bold text-slate-700">{item.label}</span>
              </div>
              <div className="flex items-center gap-2">
                {item.value && <span className="text-xs font-black text-slate-400">{item.value}</span>}
                <ChevronRight size={18} className="text-slate-300" />
              </div>
            </button>
          ))}
        </div>
      </div>

      <button
        onClick={logout}
        className="w-full h-16 bg-red-50 text-red-600 rounded-3xl font-black uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-red-100 transition-colors"
      >
        <LogOut size={20} />
        Logout Session
      </button>

      <div className="text-center pt-4">
         <p className="text-[9px] font-black text-slate-300 uppercase tracking-[0.2em]">Gramin Bus v4.2.0 • Build 80733</p>
      </div>
    </div>
  );
}

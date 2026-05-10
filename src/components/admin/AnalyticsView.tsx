import React, { useMemo } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area
} from 'recharts';
import { BookingsScreen } from '../screens/BookingsScreen';
import { Clock, TrendingUp, Users, Wallet } from 'lucide-react';

const mockDailyData = [
  { name: 'Mon', bookings: 45, revenue: 3825 },
  { name: 'Tue', bookings: 52, revenue: 4420 },
  { name: 'Wed', bookings: 38, revenue: 3230 },
  { name: 'Thu', bookings: 65, revenue: 5525 },
  { name: 'Fri', bookings: 88, revenue: 7480 },
  { name: 'Sat', bookings: 120, revenue: 10200 },
  { name: 'Sun', bookings: 95, revenue: 8075 },
];

const mockRouteDensity = [
  { time: '06:00', density: 20 },
  { time: '08:00', density: 85 },
  { time: '10:00', density: 60 },
  { time: '12:00', density: 40 },
  { time: '14:00', density: 55 },
  { time: '16:00', density: 95 },
  { time: '18:00', density: 75 },
  { time: '20:00', density: 30 },
];

export function AnalyticsView() {
  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center px-4">
        <h3 className="font-black text-slate-800 text-lg uppercase tracking-tighter">Performance Hub</h3>
        <div className="flex gap-2">
          <span className="text-[10px] font-black bg-slate-900 text-white px-3 py-1 rounded-full uppercase tracking-widest">Week</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {[
          { label: 'Avg Booking', value: '₹ 85.0', change: '+12%', icon: Wallet, color: 'text-green-600' },
          { label: 'Rush Hour', value: '4PM - 6PM', sub: '95% Load', icon: Clock, color: 'text-orange-600' },
        ].map(stat => (
          <div key={stat.label} className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm">
             <div className="flex justify-between items-start mb-4">
                <div className="w-10 h-10 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400">
                   <stat.icon size={18} />
                </div>
                <span className={stat.color + " text-[9px] font-black"}>{stat.change || stat.sub}</span>
             </div>
             <p className="text-2xl font-black text-slate-800 tracking-tight">{stat.value}</p>
             <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm space-y-6">
        <div className="flex justify-between items-center">
           <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Revenue (Daily)</h4>
           <TrendingUp size={16} className="text-green-600" />
        </div>
        <div className="h-64 w-full">
           <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mockDailyData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 900}} 
                />
                <Tooltip 
                  cursor={{fill: '#f8fafc'}}
                  contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '10px'}}
                />
                <Bar dataKey="revenue" fill="#10b981" radius={[8, 8, 0, 0]} barSize={24} />
              </BarChart>
           </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-slate-900 p-8 rounded-[3rem] shadow-xl space-y-6">
        <div className="flex justify-between items-center text-white/50">
           <h4 className="text-[10px] font-black uppercase tracking-widest">Passenger Load Density</h4>
           <Users size={16} className="text-blue-400" />
        </div>
        <div className="h-48 w-full">
           <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={mockRouteDensity}>
                <defs>
                  <linearGradient id="colorDensity" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <Area 
                  type="monotone" 
                  dataKey="density" 
                  stroke="#3b82f6" 
                  fillOpacity={1} 
                  fill="url(#colorDensity)" 
                  strokeWidth={3}
                />
                <XAxis 
                  dataKey="time" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: 'rgba(255,255,255,0.4)', fontSize: 9, fontWeight: 900}} 
                />
                <Tooltip 
                  contentStyle={{backgroundColor: '#0f172a', border: 'none', borderRadius: '12px', color: '#fff', fontSize: '10px'}}
                />
              </AreaChart>
           </ResponsiveContainer>
        </div>
        <div className="flex justify-center gap-6">
           {['Suramanpur', 'Bairia', 'Reoti'].map(point => (
             <div key={point} className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-500 shadow-lg shadow-blue-500/50"></div>
                <span className="text-[9px] font-black text-white/40 uppercase tracking-widest">{point}</span>
             </div>
           ))}
        </div>
      </div>
    </div>
  );
}

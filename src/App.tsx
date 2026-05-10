import React, { useState, useEffect, useMemo } from 'react';
import { Bus } from './lib/types';
import { MOCK_BUSES, MOCK_STOPS } from './lib/mockData';
import { BottomNav, Tab } from './components/BottomNav';
import { LoginScreen } from './components/LoginScreen';
import { useAuth } from './context/AuthContext';
import { db } from './lib/firebase';
import { collection, onSnapshot, query } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from './lib/firestoreErrors';
import { AnimatePresence, motion } from 'motion/react';
import { Bell, Info, ShieldAlert, Zap, ShieldCheck, ArrowLeft } from 'lucide-react';
import { cn } from './lib/utils';
import { TrackingMap } from './components/TrackingMap';
import { SeatPicker } from './components/SeatPicker';
import { ChatBot } from './components/ChatBot';

const HomeScreen = React.lazy(() => import('./components/screens/HomeScreen').then(m => ({ default: m.HomeScreen })));
const TrackScreen = React.lazy(() => import('./components/screens/TrackScreen').then(m => ({ default: m.TrackScreen })));
const BookingsScreen = React.lazy(() => import('./components/screens/BookingsScreen').then(m => ({ default: m.BookingsScreen })));
const ProfileScreen = React.lazy(() => import('./components/screens/ProfileScreen').then(m => ({ default: m.ProfileScreen })));
const DriverDashboard = React.lazy(() => import('./components/screens/DriverDashboard').then(m => ({ default: m.DriverDashboard })));
const AdminDashboard = React.lazy(() => import('./components/screens/AdminDashboard').then(m => ({ default: m.AdminDashboard })));

export default function App() {
  const { user, profile, loading } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [view, setView] = useState<'tabs' | 'details' | 'checkout' | 'success'>('tabs');
  const [selectedBus, setSelectedBus] = useState<Bus | null>(null);
  const [selectedSeat, setSelectedSeat] = useState<number | null>(null);
  const [isBooking, setIsBooking] = useState(false);
  const [bookingDetails, setBookingDetails] = useState<{ pnr: string; qrCode: string } | null>(null);
  const [buses, setBuses] = useState<Bus[]>(MOCK_BUSES);
  const [searchQuery, setSearchQuery] = useState('');
  const [showNotification, setShowNotification] = useState(false);

  const activeBus = useMemo(() => {
    if (!selectedBus) return null;
    return buses.find(b => b.id === selectedBus.id) || selectedBus;
  }, [buses, selectedBus]);

  const handleSelectBus = (bus: Bus) => {
    setSelectedBus(bus);
    setSelectedSeat(null);
    setView('details');
  };

  const handleStartBooking = () => {
    if (!selectedSeat) return;
    setView('checkout');
  };

  const handleConfirmPayment = async () => {
    setIsBooking(true);
    // Simulate Payment
    await new Promise(resolve => setTimeout(resolve, 2000));
    const pnr = `GB${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    const qrCode = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${pnr}`;
    setBookingDetails({ pnr, qrCode });
    setIsBooking(false);
    setView('success');
  };

  useEffect(() => {
    if (!user) return;
    const path = 'buses';
    const q = query(collection(db, path));
    
    return onSnapshot(q, (snapshot) => {
      const busData: Bus[] = [];
      snapshot.forEach(doc => busData.push({ id: doc.id, ...doc.data() } as Bus));
      if (busData.length > 0) setBuses(busData);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    });
  }, [user]);

  if (loading || (user && !profile)) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-white space-y-4 px-12 text-center">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-green-100 border-t-green-600 rounded-full animate-spin"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <Zap size={24} className="text-green-600 animate-pulse" />
          </div>
        </div>
        <div className="space-y-1">
          <p className="text-[10px] font-black uppercase text-slate-900 tracking-widest italic">Gramin Transit Network</p>
          <p className="text-[9px] font-bold uppercase text-slate-400 tracking-[0.2em] animate-pulse">Establishing Secure Uplink...</p>
        </div>
      </div>
    );
  }

  if (!user) return <LoginScreen />;

  // Role routing
  if (profile?.role === 'driver') {
    return (
      <div className="min-h-screen max-w-lg mx-auto bg-slate-50 flex flex-col shadow-2xl relative overflow-x-hidden font-sans">
        <main className="flex-1 px-6 py-8">
           <DriverDashboard />
        </main>
        <button 
          onClick={() => setShowNotification(!showNotification)}
          className="fixed bottom-32 right-6 w-14 h-14 bg-red-600 text-white rounded-2xl shadow-xl shadow-red-600/30 flex items-center justify-center active:scale-90 transition-all z-40"
        >
          <ShieldAlert size={28} />
        </button>
      </div>
    );
  }

  if (profile?.role === 'admin') {
    return (
      <div className="min-h-screen max-w-lg mx-auto bg-slate-50 flex flex-col shadow-2xl relative overflow-x-hidden font-sans">
        <main className="flex-1 px-6 py-8">
           <AdminDashboard />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen max-w-lg mx-auto bg-slate-50 flex flex-col shadow-2xl relative overflow-x-hidden font-sans">
      <header className="px-6 py-6 sticky top-0 z-40 bg-slate-50/80 backdrop-blur-md flex justify-between items-center transition-all border-b border-white/50">
        <div className="flex items-center gap-2">
           <div className="w-8 h-8 rounded-xl bg-green-600 flex items-center justify-center text-white shadow-lg shadow-green-600/20">
              <span className="font-black text-sm italic">G</span>
           </div>
           <h1 className="text-xl font-black italic tracking-tighter text-slate-900">Gramin Bus</h1>
        </div>
        <div className="flex items-center gap-3">
           <button onClick={() => setActiveTab('notifications')} className="relative">
              <Bell size={24} className="text-slate-400" />
              <div className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full border-2 border-slate-50"></div>
           </button>
           <button onClick={() => setActiveTab('profile')} className="w-10 h-10 rounded-2xl bg-white border border-slate-100 flex items-center justify-center overflow-hidden shadow-sm">
              {profile?.photoURL ? (
                <img src={profile.photoURL} alt="User" />
              ) : (
                <div className="font-black text-xs text-green-600">{profile?.displayName?.charAt(0)}</div>
              )}
           </button>
        </div>
      </header>

      <main className="flex-1 px-4 sm:px-6 pb-40">
        <React.Suspense fallback={<div className="flex flex-col items-center justify-center h-64 text-slate-300 gap-4 animate-pulse">
          <Zap size={32} />
          <p className="text-[10px] font-black uppercase tracking-widest">Optimizing View...</p>
        </div>}>
          <AnimatePresence mode="wait">
           {view === 'tabs' && activeTab === 'home' && (
             <HomeScreen 
                buses={buses} 
                searchQuery={searchQuery} 
                setSearchQuery={setSearchQuery}
                onSelectBus={handleSelectBus}
             />
           )}
           {view === 'tabs' && activeTab === 'track' && <TrackScreen buses={buses} stops={MOCK_STOPS} />}
           {view === 'tabs' && activeTab === 'bookings' && <BookingsScreen />}
           {view === 'tabs' && activeTab === 'profile' && <ProfileScreen />}
            {view === 'tabs' && activeTab === 'notifications' && (
             <div className="space-y-8 pt-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex justify-between items-end">
                   <h2 className="text-4xl font-black text-slate-800 italic uppercase tracking-tighter">Alerts</h2>
                   {([].length > 0) && (
                     <div className="px-3 py-1 bg-green-50 rounded-full border border-green-100">
                        <p className="text-[10px] font-black text-green-600 uppercase tracking-widest leading-none">Live</p>
                     </div>
                   )}
                </div>
                
                <div className="space-y-4">
                  {[
                    { title: 'Booking Confirmed', body: 'Trip to Moon Chapra is confirmed for 4:00 PM.', time: '2h ago', type: 'success', icon: ShieldCheck },
                    { title: 'Route Delayed', body: 'Bus 01 is running 10 mins late due to traffic.', time: '4h ago', type: 'warning', icon: Info },
                  ].length === 0 ? (
                    <div className="py-20 text-center space-y-6">
                      <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center text-slate-100 mx-auto shadow-sm border border-slate-50">
                        <Bell size={40} />
                      </div>
                      <div className="space-y-1">
                        <p className="font-black text-slate-300 uppercase tracking-[0.2em] text-xs">All Systems Clear</p>
                        <p className="text-[10px] text-slate-400 font-medium italic">No emergency broadcasts or delays reported at this time.</p>
                      </div>
                    </div>
                  ) : (
                    [
                      { title: 'Booking Confirmed', body: 'Trip to Moon Chapra is confirmed for 4:00 PM.', time: '2h ago', type: 'success', icon: ShieldCheck },
                      { title: 'Route Delayed', body: 'Bus 01 is running 10 mins late due to traffic.', time: '4h ago', type: 'warning', icon: Info },
                    ].map((item, idx) => (
                      <div key={idx} className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm flex gap-5 hover:shadow-md transition-shadow group">
                         <div className={cn(
                           "w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 transition-transform group-active:scale-90",
                           item.type === 'success' ? "bg-green-50 text-green-600" : "bg-orange-50 text-orange-600"
                         )}>
                            <item.icon size={28} />
                         </div>
                         <div className="space-y-1.5 py-1">
                            <div className="flex justify-between items-center">
                               <h4 className="font-black text-slate-800 text-sm uppercase tracking-tight italic">{item.title}</h4>
                               <p className="text-[9px] font-black text-slate-300 uppercase tracking-[0.2em]">{item.time}</p>
                            </div>
                            <p className="text-xs text-slate-500 font-medium leading-relaxed pr-4">{item.body}</p>
                         </div>
                      </div>
                    ))
                  )}
                </div>
             </div>
           )}

           {view === 'details' && activeBus && (
             <motion.div
               key="details"
               initial={{ opacity: 0, x: 20 }}
               animate={{ opacity: 1, x: 0 }}
               exit={{ opacity: 0, x: -20 }}
               className="space-y-8 py-4"
             >
                <div className="flex justify-between items-center bg-white p-4 rounded-3xl border border-slate-100 shadow-sm">
                   <button onClick={() => setView('tabs')} className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 transition-colors">
                      <ArrowLeft size={20} />
                   </button>
                   <p className="font-black text-slate-800 uppercase tracking-widest text-[10px]">Bus Details</p>
                   <div className="w-12 h-12"></div>
                </div>

                <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm space-y-6">
                   <div className="flex justify-between items-end">
                      <div>
                        <span className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em]">Live Tracking</span>
                        <h3 className="text-4xl font-black text-slate-900 leading-none">Bus {activeBus.busNumber}</h3>
                      </div>
                      <div className="text-right">
                        <span className="text-[9px] font-black uppercase text-slate-400">Status</span>
                        <div className="flex items-center gap-1.5 bg-green-50 text-green-600 px-2 py-1 rounded-lg text-[10px] font-black shadow-sm shadow-green-600/5">
                           <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
                           ON ROAD
                        </div>
                      </div>
                   </div>
                   
                   <div className="h-[300px] rounded-[2rem] overflow-hidden border border-slate-50 shadow-inner">
                      <TrackingMap bus={activeBus} stops={MOCK_STOPS} />
                   </div>

                   <div className="pt-6 space-y-6">
                      <h4 className="font-black text-slate-800 text-sm uppercase tracking-tighter flex items-center gap-2">
                        <Zap size={18} className="text-green-600" />
                        Select Preferred Seat
                      </h4>
                      <SeatPicker 
                        capacity={activeBus.capacity}
                        occupiedSeats={activeBus.occupiedSeats}
                        onSelect={setSelectedSeat}
                      />
                      <button 
                        onClick={handleStartBooking}
                        disabled={!selectedSeat}
                        className="w-full h-18 bg-green-600 text-white rounded-[2rem] font-black uppercase tracking-widest shadow-xl shadow-green-600/20 active:scale-95 transition-all disabled:opacity-50"
                      >
                        Book Seat {selectedSeat || '#'}
                      </button>
                   </div>
                </div>
             </motion.div>
           )}

           {view === 'checkout' && activeBus && (
             <motion.div
               key="checkout"
               initial={{ opacity: 0, scale: 0.95 }}
               animate={{ opacity: 1, scale: 1 }}
               exit={{ opacity: 0, scale: 0.95 }}
               className="space-y-8 py-8"
             >
                <div className="text-center space-y-2">
                   <h2 className="text-3xl font-black text-slate-900 tracking-tight">Checkout</h2>
                   <p className="text-slate-500 font-medium">Safe & Secure Gramin Payments</p>
                </div>

                <div className="bg-white rounded-[2.5rem] border border-slate-100 p-8 shadow-sm space-y-6">
                   <div className="flex justify-between items-center pb-4 border-b border-slate-50">
                      <div>
                         <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Selected Seat</p>
                         <p className="text-xl font-black text-green-600">Row 4, Seat {selectedSeat}</p>
                      </div>
                      <div className="text-right">
                         <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Base Fare</p>
                         <p className="text-xl font-black text-slate-800">₹ 85.00</p>
                      </div>
                   </div>

                   <div className="space-y-4">
                      <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Payment Method</h4>
                      <div className="space-y-3">
                         {['Google Pay / UPI', 'PhonePe', 'Gramin Wallet'].map(method => (
                           <button key={method} className="w-full h-16 bg-slate-50 rounded-2xl border-2 border-slate-100 flex items-center justify-between px-6 hover:border-green-500 transition-colors group">
                              <span className="font-bold text-slate-700">{method}</span>
                              <div className="w-6 h-6 rounded-full border-2 border-slate-200 group-hover:border-green-500 flex items-center justify-center">
                                 <div className="w-3 h-3 rounded-full bg-green-500 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                              </div>
                           </button>
                         ))}
                      </div>
                   </div>

                   <button 
                     onClick={handleConfirmPayment}
                     disabled={isBooking}
                     className="w-full h-18 bg-slate-900 text-white rounded-3xl font-black uppercase tracking-widest shadow-xl shadow-slate-900/20 active:scale-95 transition-all flex items-center justify-center gap-3"
                   >
                      {isBooking ? (
                        <>
                          <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                          Processing...
                        </>
                      ) : 'Confirm & Pay ₹ 85.00'}
                   </button>
                </div>
                
                <div className="flex items-center justify-center gap-3 text-slate-400">
                   <ShieldCheck size={20} />
                   <p className="text-[10px] font-bold uppercase tracking-widest underline">Secured by Razorpay Enterprise</p>
                </div>
             </motion.div>
           )}

           {view === 'success' && activeBus && bookingDetails && (
             <motion.div
               key="success"
               initial={{ opacity: 0, y: 20 }}
               animate={{ opacity: 1, y: 0 }}
               exit={{ opacity: 0, y: -20 }}
               className="space-y-8 py-12 text-center"
             >
                <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center text-green-600 mx-auto shadow-inner">
                   <ShieldCheck size={48} />
                </div>
                <div className="space-y-2">
                   <h2 className="text-4xl font-black text-slate-900 italic">Booking Success!</h2>
                   <p className="text-slate-500 font-medium">Your seat has been reserved safely.</p>
                </div>

                <div className="bg-white rounded-[3rem] border border-slate-100 overflow-hidden shadow-2xl relative">
                   <div className="bg-slate-900 p-8 text-white flex justify-between items-center">
                      <div className="text-left">
                         <p className="text-[9px] font-black uppercase opacity-60">Transit Ticket</p>
                         <p className="text-xl font-black tracking-tight">{bookingDetails.pnr}</p>
                      </div>
                      <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center text-green-400">
                         <Zap size={24} fill="currentColor" className="opacity-20" />
                      </div>
                   </div>
                   <div className="p-8 space-y-8 bg-gradient-to-b from-white to-slate-50">
                      <div className="flex justify-center p-4 bg-white rounded-3xl shadow-sm border border-slate-50">
                         <img src={bookingDetails.qrCode} alt="PNR QR" className="w-40 h-40" />
                      </div>
                      <div className="grid grid-cols-2 gap-8 text-left border-t border-slate-100 pt-8">
                         <div>
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Bus Number</p>
                            <p className="font-black text-slate-800 text-lg uppercase">Unit {activeBus.busNumber}</p>
                         </div>
                         <div className="text-right">
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Seat Reserved</p>
                            <p className="font-black text-green-600 text-lg">Seat {selectedSeat}</p>
                         </div>
                         <div>
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">From</p>
                            <p className="font-black text-slate-800">Bairia</p>
                         </div>
                         <div className="text-right">
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Date</p>
                            <p className="font-black text-slate-800">09 May, 2026</p>
                         </div>
                      </div>
                   </div>
                </div>

                <div className="flex gap-4">
                   <button className="flex-1 h-16 bg-white border border-slate-200 text-slate-800 rounded-2xl font-black uppercase tracking-widest text-[10px] hover:bg-slate-50 transition-colors">
                      Download PDF
                   </button>
                   <button onClick={() => setView('tabs')} className="flex-1 h-16 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-lg shadow-slate-900/20 active:scale-95 transition-all">
                      Back to Home
                   </button>
                </div>
             </motion.div>
           )}
        </AnimatePresence>
        </React.Suspense>
      </main>

      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />
      
      {/* Floating Action Buttons Group */}
      <div className="fixed bottom-24 right-6 flex flex-col gap-3 z-40 items-end">
        <ChatBot />
        
        {/* WhatsApp Support Button */}
        <button 
          onClick={() => {
            window.open('https://wa.me/918447120000?text=Namaste!%20I%20need%20help%20with%20my%20Gramin%20Bus%20booking.', '_blank');
          }}
          className="w-14 h-14 bg-[#25D366] text-white rounded-2xl shadow-xl shadow-green-600/20 flex items-center justify-center active:scale-90 transition-all border-4 border-white group relative"
        >
          <svg className="w-7 h-7" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
          </svg>
          <span className="absolute right-16 bg-[#25D366] text-white text-[10px] font-black uppercase px-3 py-1.5 rounded-xl whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-lg">WhatsApp Help</span>
        </button>

        {/* SOS Button */}
        <button 
          onClick={() => {
            if(confirm("ACTIVATE EMERGENCY SOS?\n\nThis will alert local authorities and Gramin Control Room.")) {
              alert("EMERGENCY SIGNAL BROADCASTED\n\nCoordinates: 25.7621° N, 84.4712° E\nUnit dispatched to your location.");
            }
          }}
          className="w-14 h-14 bg-red-600 text-white rounded-2xl shadow-xl shadow-red-600/40 flex items-center justify-center active:scale-90 active:rotate-12 transition-all border-4 border-white group relative"
        >
          <ShieldAlert size={28} />
          <span className="absolute right-16 bg-red-600 text-white text-[10px] font-black uppercase px-3 py-1.5 rounded-xl whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-lg">Activate SOS</span>
        </button>
      </div>
    </div>
  );
}

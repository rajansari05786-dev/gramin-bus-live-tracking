import React, { useState, useEffect } from 'react';
import { BookMarked, QrCode, Clock, MapPin, ChevronRight, XCircle, AlertTriangle, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../../lib/utils';
import { collection, query, where, onSnapshot, doc, updateDoc, serverTimestamp, orderBy } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useAuth } from '../../context/AuthContext';
import { handleFirestoreError, OperationType } from '../../lib/firestoreErrors';
import { Booking } from '../../lib/types';

export function BookingsScreen() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [showConfirm, setShowConfirm] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'active' | 'archive'>('active');

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'bookings'),
      where('userId', '==', user.uid),
      orderBy('timestamp', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Booking[];
      setBookings(docs);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'bookings');
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const activeBookings = bookings.filter(b => b.status === 'confirmed');
  const archivedBookings = bookings.filter(b => b.status === 'cancelled' || b.status === 'completed');

  const handleCancel = async (bookingId: string) => {
    setCancellingId(bookingId);
    try {
      await updateDoc(doc(db, 'bookings', bookingId), {
        status: 'cancelled',
        updatedAt: serverTimestamp()
      });
      setShowConfirm(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `bookings/${bookingId}`);
    } finally {
      setCancellingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-12 space-y-4 h-[60vh]">
        <div className="relative">
          <Loader2 className="w-12 h-12 text-green-600 animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center">
            <BookMarked size={20} className="text-green-600 animate-pulse" />
          </div>
        </div>
        <p className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em]">Synchronizing Vault...</p>
      </div>
    );
  }

  const displayBookings = activeTab === 'active' ? activeBookings : archivedBookings;

  return (
    <div className="space-y-8 pb-32 animate-in slide-in-from-left-4 duration-500">
      <div className="flex justify-between items-end px-2">
        <div className="space-y-1">
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">My Smart Wallet</span>
          <h2 className="text-3xl font-black text-slate-900 leading-tight italic tracking-tighter uppercase">Pass Center</h2>
        </div>
        <div className="flex bg-slate-100 p-1.5 rounded-2xl border border-slate-200">
           <button 
             onClick={() => setActiveTab('active')}
             className={cn(
               "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
               activeTab === 'active' ? "bg-white text-slate-900 shadow-sm" : "text-slate-400"
             )}
           >
             Active
           </button>
           <button 
             onClick={() => setActiveTab('archive')}
             className={cn(
               "px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
               activeTab === 'archive' ? "bg-white text-slate-900 shadow-sm" : "text-slate-400"
             )}
           >
             Past
           </button>
        </div>
      </div>

      {displayBookings.length === 0 ? (
        <div className="bg-white rounded-[3rem] p-16 border border-slate-100 text-center space-y-6 shadow-sm border-dashed border-2">
          <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center text-slate-200 mx-auto border border-slate-100">
            <QrCode size={40} />
          </div>
          <div className="space-y-2">
            <p className="font-black text-slate-800 uppercase tracking-widest text-xs">No {activeTab} Records</p>
            <p className="text-[10px] text-slate-400 font-medium">Any bus tickets you purchase will appear here in the pass center.</p>
          </div>
        </div>
      ) : (
        <div className="space-y-6 px-1">
          {displayBookings.map((booking, idx) => (
            <motion.div 
              key={booking.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="group"
            >
              <div className="bg-white rounded-[2.5rem] border border-slate-100 overflow-hidden shadow-sm hover:shadow-xl hover:shadow-slate-200/40 transition-all relative">
                 <div className={cn(
                   "px-6 py-4 flex justify-between items-center",
                   booking.status === 'confirmed' ? "bg-green-50" : "bg-red-50"
                 )}>
                    <div className="flex items-center gap-2">
                      <span className={cn(
                        "text-[10px] font-black uppercase tracking-widest",
                        booking.status === 'confirmed' ? "text-green-700" : "text-red-700"
                      )}>
                        {booking.status}
                      </span>
                      <div className={cn("w-1 h-1 rounded-full", booking.status === 'confirmed' ? "bg-green-500" : "bg-red-500")}></div>
                    </div>
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">PNR: {booking.pnr}</span>
                 </div>
                 
                 <div className="p-8 space-y-6 relative">
                    <div className="flex justify-between items-center">
                       <div className="space-y-1">
                          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">From</p>
                          <p className="text-lg font-black text-slate-800">{booking.from}</p>
                       </div>
                       <div className="flex-1 border-t-2 border-dashed border-slate-100 mx-4 mt-4 relative">
                          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-2">
                             <Clock size={16} className="text-slate-300" />
                          </div>
                       </div>
                       <div className="space-y-1 text-right">
                          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">To</p>
                          <p className="text-lg font-black text-slate-800">{booking.to}</p>
                       </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-50">
                       <div className="space-y-1 text-left">
                          <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Seat Number</p>
                          <p className="font-black text-green-600 text-xl">#{booking.seatNumber}</p>
                       </div>
                       <div className="space-y-1 text-right">
                          <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Trip Date</p>
                          <p className="font-black text-slate-800">
                            {booking.timestamp && typeof booking.timestamp !== 'string' && 'toDate' in booking.timestamp 
                              ? booking.timestamp.toDate().toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) 
                              : 'Today'}
                          </p>
                       </div>
                    </div>

                    <div className="flex gap-3 pt-2">
                      {booking.status === 'confirmed' && (
                        <>
                          <button className="flex-1 h-14 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] flex items-center justify-center gap-3 active:scale-95 transition-all">
                             <QrCode size={18} />
                             Boarding Pass
                          </button>
                          <button 
                            onClick={() => setShowConfirm(booking.id)}
                            className="w-14 h-14 bg-slate-50 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-2xl flex items-center justify-center transition-all border border-slate-100 hover:border-red-100"
                          >
                            <XCircle size={20} />
                          </button>
                        </>
                      )}
                    </div>
                    
                    {booking.status === 'cancelled' && (
                      <div className="flex items-center gap-2 justify-center text-red-600 bg-red-50 p-4 rounded-2xl">
                         <XCircle size={16} />
                         <span className="text-[10px] font-black uppercase">Refund processed (100%)</span>
                      </div>
                    )}
                 </div>

                 {/* Cancel Confirmation Overlay */}
                 <AnimatePresence>
                   {showConfirm === booking.id && (
                     <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-white/95 backdrop-blur-sm z-20 flex flex-col items-center justify-center p-8 text-center"
                     >
                        <div className="w-16 h-16 bg-red-50 text-red-600 rounded-full flex items-center justify-center mb-4">
                           <AlertTriangle size={32} />
                        </div>
                        <h4 className="text-xl font-black text-slate-900 italic">Cancel Trip?</h4>
                        <p className="text-xs text-slate-500 font-medium mt-2 mb-8 leading-relaxed px-4">
                          Are you sure you want to cancel this booking? Full refund will be credited to Gramin Wallet.
                        </p>
                        <div className="flex w-full gap-4">
                           <button 
                             onClick={() => setShowConfirm(null)}
                             className="flex-1 h-14 bg-slate-100 text-slate-600 rounded-2xl font-black uppercase tracking-widest text-[10px]"
                           >
                             Dismiss
                           </button>
                           <button 
                             onClick={() => handleCancel(booking.id)}
                             disabled={cancellingId === booking.id}
                             className="flex-1 h-14 bg-red-600 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] flex items-center justify-center gap-2"
                           >
                             {cancellingId === booking.id ? (
                               <Loader2 className="w-4 h-4 animate-spin" />
                             ) : 'Cancel Trip'}
                           </button>
                        </div>
                     </motion.div>
                   )}
                 </AnimatePresence>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <div className="bg-slate-50 rounded-[2rem] p-8 border border-slate-100 flex flex-col items-center gap-4 text-center">
         <div className="w-16 h-16 bg-white rounded-full shadow-lg flex items-center justify-center text-slate-300">
            <BookMarked size={32} />
         </div>
         <div className="space-y-1">
           <h4 className="font-bold text-slate-800">Looking for older trips?</h4>
           <p className="text-xs text-slate-400 font-medium">Archived bookings can be found in the analytics section.</p>
         </div>
         <button className="flex items-center gap-1.5 text-[10px] font-black text-green-600 uppercase tracking-widest">
            View Archive <ChevronRight size={14} />
         </button>
      </div>
    </div>
  );
}

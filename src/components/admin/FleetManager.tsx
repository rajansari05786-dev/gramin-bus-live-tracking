import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, doc, updateDoc, deleteDoc, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { Bus, UserProfile } from '../../lib/types';
import { Bus as BusIcon, Plus, Edit2, Trash2, X, Check, Loader2 } from 'lucide-react';
import { handleFirestoreError, OperationType } from '../../lib/firestoreErrors';
import { cn } from '../../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export function FleetManager() {
  const [buses, setBuses] = useState<Bus[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    busNumber: '',
    plateNumber: '',
    capacity: 40,
    driverId: '',
  });

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'buses'), (snapshot) => {
      setBuses(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Bus[]);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'buses');
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateDoc(doc(db, 'buses', editingId), formData);
      } else {
        await addDoc(collection(db, 'buses'), {
          ...formData,
          status: 'stopped',
          lastUpdated: serverTimestamp(),
          currentLocation: { lat: 25.7621, lng: 84.4712 },
          occupiedSeats: [],
          speed: 0,
          currentVillage: 'Depot'
        });
      }
      setIsAdding(false);
      setEditingId(null);
      setFormData({ busNumber: '', plateNumber: '', capacity: 40, driverId: '' });
    } catch (err) {
      console.error(err);
    }
  };

  const handleEdit = (bus: Bus) => {
    setFormData({
      busNumber: bus.busNumber,
      plateNumber: bus.plateNumber,
      capacity: bus.capacity,
      driverId: bus.driverId || '',
    });
    setEditingId(bus.id);
    setIsAdding(true);
  };

  if (loading) return <div className="flex justify-center p-12"><Loader2 className="animate-spin text-green-600" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="font-black text-slate-800 text-lg uppercase tracking-tighter">Fleet Assets</h3>
        <button 
          onClick={() => setIsAdding(true)}
          className="bg-green-600 text-white p-3 rounded-2xl shadow-lg shadow-green-600/20 active:scale-95 transition-all"
        >
          <Plus size={20} />
        </button>
      </div>

      <AnimatePresence>
        {isAdding && (
          <motion.form 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            onSubmit={handleSubmit}
            className="bg-white rounded-[2rem] border border-slate-100 p-6 space-y-4 overflow-hidden shadow-xl"
          >
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-slate-400 ml-2">Bus Number</label>
                <input 
                  required
                  value={formData.busNumber}
                  onChange={e => setFormData({...formData, busNumber: e.target.value})}
                  className="w-full h-12 bg-slate-50 rounded-xl px-4 text-sm font-bold border border-slate-100" 
                  placeholder="e.g. 01"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-slate-400 ml-2">Plate Number</label>
                <input 
                  required
                  value={formData.plateNumber}
                  onChange={e => setFormData({...formData, plateNumber: e.target.value})}
                  className="w-full h-12 bg-slate-50 rounded-xl px-4 text-sm font-bold border border-slate-100" 
                  placeholder="UP60-X XXXX"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-slate-400 ml-2">Capacity</label>
                <input 
                  type="number"
                  required
                  value={formData.capacity}
                  onChange={e => setFormData({...formData, capacity: parseInt(e.target.value)})}
                  className="w-full h-12 bg-slate-50 rounded-xl px-4 text-sm font-bold border border-slate-100" 
                />
              </div>
              <div className="flex items-end gap-2">
                <button 
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="flex-1 h-12 bg-slate-100 text-slate-500 rounded-xl font-bold text-xs uppercase"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 h-12 bg-slate-900 text-white rounded-xl font-black text-xs uppercase shadow-lg shadow-slate-900/20"
                >
                  {editingId ? 'Update' : 'Save Asset'}
                </button>
              </div>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      <div className="space-y-4">
        {buses.map(bus => (
          <div key={bus.id} className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm flex justify-between items-center group">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 group-hover:text-green-600 transition-colors">
                <BusIcon size={24} />
              </div>
              <div>
                <h4 className="font-black text-slate-800 uppercase tracking-tighter">Bus {bus.busNumber}</h4>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{bus.plateNumber}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => handleEdit(bus)}
                className="w-10 h-10 rounded-xl bg-slate-50 text-slate-400 flex items-center justify-center hover:bg-slate-100 transition-colors"
              >
                <Edit2 size={16} />
              </button>
              <button 
                onClick={async () => {
                  if(confirm('Delete Bus?')) await deleteDoc(doc(db, 'buses', bus.id));
                }}
                className="w-10 h-10 rounded-xl bg-slate-50 text-red-400 flex items-center justify-center hover:bg-red-50 transition-colors"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

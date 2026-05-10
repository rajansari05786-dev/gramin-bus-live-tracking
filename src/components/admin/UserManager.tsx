import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, doc, updateDoc, deleteDoc, query, where, orderBy } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { UserProfile } from '../../lib/types';
import { Users, ShieldCheck, User as UserIcon, Trash2, Loader2, Star, Check, X } from 'lucide-react';
import { handleFirestoreError, OperationType } from '../../lib/firestoreErrors';
import { cn } from '../../lib/utils';

export function UserManager() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [roleUpdating, setRoleUpdating] = useState<string | null>(null);

  useEffect(() => {
    const q = query(collection(db, 'users'), orderBy('displayName', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setUsers(snapshot.docs.map(doc => ({ uid: doc.id, ...doc.data() })) as UserProfile[]);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'users');
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const changeRole = async (userId: string, newRole: 'passenger' | 'driver' | 'admin') => {
    setRoleUpdating(userId);
    try {
      await updateDoc(doc(db, 'users', userId), { role: newRole });
    } catch (err) {
      console.error(err);
    } finally {
      setRoleUpdating(userId);
      setTimeout(() => setRoleUpdating(null), 1000);
    }
  };

  if (loading) return <div className="flex justify-center p-12"><Loader2 className="animate-spin text-green-600" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center px-2">
        <h3 className="font-black text-slate-800 text-lg uppercase tracking-tighter">Network Directory</h3>
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{users.length} Total Users</span>
      </div>

      <div className="space-y-4">
        {users.map(user => (
          <div key={user.uid} className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm flex justify-between items-center">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400 border border-slate-100 overflow-hidden">
                {user.photoURL ? (
                  <img src={user.photoURL} alt={user.displayName} className="w-full h-full object-cover" />
                ) : (
                  <UserIcon size={20} />
                )}
              </div>
              <div>
                <h4 className="font-black text-slate-800 tracking-tight">{user.displayName || 'Anonymous'}</h4>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{user.email}</p>
              </div>
            </div>
            
            <div className="relative group">
              <select 
                value={user.role}
                disabled={roleUpdating === user.uid}
                onChange={(e) => changeRole(user.uid, e.target.value as any)}
                className={cn(
                  "appearance-none h-10 px-4 pr-10 rounded-xl font-bold text-[10px] uppercase tracking-widest cursor-pointer transition-all border outline-none",
                  user.role === 'admin' ? 'bg-indigo-50 border-indigo-100 text-indigo-600' :
                  user.role === 'driver' ? 'bg-purple-50 border-purple-100 text-purple-600' :
                  'bg-slate-50 border-slate-100 text-slate-500'
                )}
              >
                <option value="passenger">Passenger</option>
                <option value="driver">Driver</option>
                <option value="admin">Admin</option>
              </select>
              <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                {roleUpdating === user.uid ? (
                  <Loader2 size={12} className="animate-spin text-slate-400" />
                ) : (
                  <ShieldCheck size={14} className="opacity-40" />
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

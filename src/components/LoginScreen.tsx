import React, { useState, useEffect } from 'react';
import { LogIn, Shield, Smartphone, Globe, ArrowRight, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'motion/react';
import { RecaptchaVerifier, signInWithPhoneNumber, ConfirmationResult } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { cn } from '../lib/utils';

export function LoginScreen() {
  const { login } = useAuth();
  const [mode, setMode] = useState<'initial' | 'phone' | 'otp'>('initial');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (mode === 'phone') {
      const initRecaptcha = () => {
        if (window.recaptchaVerifier) {
          try {
            window.recaptchaVerifier.clear();
          } catch (e) {}
        }
        window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
          'size': 'invisible',
          'callback': () => {}
        });
      };
      initRecaptcha();
    }
    return () => {
      if (window.recaptchaVerifier && mode === 'phone') {
        try {
          window.recaptchaVerifier.clear();
        } catch (e) {}
      }
    };
  }, [mode]);

  const handleSendOtp = async () => {
    if (!phoneNumber) return;
    setLoading(true);
    setError(null);
    try {
      const appVerifier = window.recaptchaVerifier;
      const result = await signInWithPhoneNumber(auth, phoneNumber, appVerifier);
      setConfirmationResult(result);
      setMode('otp');
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to send OTP. check phone number format (e.g. +91...)');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp || !confirmationResult) return;
    setLoading(true);
    setError(null);
    try {
      await confirmationResult.confirm(otp);
    } catch (err: any) {
      console.error(err);
      setError('Invalid OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center p-8 space-y-12 animate-in fade-in duration-1000">
      <div id="recaptcha-container"></div>
      
      <div className="text-center space-y-4">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-24 h-24 bg-green-600 rounded-[2.5rem] mx-auto flex items-center justify-center text-white shadow-2xl relative shadow-green-600/40"
        >
          <Globe size={40} className="relative z-10" />
        </motion.div>
        <div className="space-y-1">
          <h1 className="text-4xl font-black text-slate-900 italic tracking-tighter">Gramin Bus</h1>
          <p className="text-slate-400 font-bold uppercase text-[10px] tracking-[0.3em]">Rural Network v4.0</p>
        </div>
      </div>

      <div className="w-full max-w-sm">
        <AnimatePresence mode="wait">
          {mode === 'initial' && (
            <motion.div
              key="initial"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <button 
                onClick={login}
                className="w-full h-18 bg-white border-2 border-slate-100 rounded-3xl flex items-center justify-between px-6 hover:bg-slate-50 transition-all group active:scale-95 shadow-sm"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-[#4285F4] rounded-2xl flex items-center justify-center text-white shadow-lg">
                     <span className="font-bold">G</span>
                  </div>
                  <span className="font-black text-slate-700 text-sm uppercase tracking-tight">Sign in with Google</span>
                </div>
                <ArrowRight size={18} className="text-slate-300 group-hover:translate-x-1 transition-transform" />
              </button>

              <button 
                onClick={() => setMode('phone')}
                className="w-full h-18 bg-slate-900 rounded-3xl flex items-center justify-between px-6 hover:bg-slate-800 transition-all group shadow-xl"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-white/10 rounded-2xl flex items-center justify-center text-white">
                     <Smartphone size={20} />
                  </div>
                  <span className="font-black text-white text-sm uppercase tracking-tight">Phone OTP Login</span>
                </div>
                <ArrowRight size={18} className="text-white/30 group-hover:translate-x-1 transition-transform" />
              </button>
            </motion.div>
          )}

          {mode === 'phone' && (
            <motion.div
              key="phone"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <button 
                onClick={() => setMode('initial')}
                className="flex items-center gap-2 text-slate-400 font-black uppercase text-[10px] tracking-widest hover:text-slate-600 transition-colors"
              >
                <ArrowLeft size={14} /> Back
              </button>
              <div className="space-y-4">
                <h2 className="text-2xl font-black text-slate-800">Enter Phone Number</h2>
                <div className="space-y-2">
                  <input 
                    type="tel"
                    placeholder="+91 91234 56789"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="w-full h-16 bg-slate-50 border-2 border-slate-100 rounded-2xl px-6 font-bold text-lg focus:border-green-500 focus:outline-none transition-colors"
                  />
                  <p className="text-[10px] font-bold text-slate-400 uppercase ml-2">Include country code (+91)</p>
                </div>
                {error && <p className="text-red-500 text-[10px] font-black uppercase ml-2">{error}</p>}
                <button 
                  onClick={handleSendOtp}
                  disabled={loading || !phoneNumber}
                  className="w-full h-16 bg-green-600 text-white rounded-2xl font-black uppercase tracking-widest shadow-lg shadow-green-600/20 active:scale-95 transition-all disabled:opacity-50"
                >
                  {loading ? 'Sending...' : 'Send OTP'}
                </button>
              </div>
            </motion.div>
          )}

          {mode === 'otp' && (
            <motion.div
              key="otp"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <button 
                onClick={() => setMode('phone')}
                className="flex items-center gap-2 text-slate-400 font-black uppercase text-[10px] tracking-widest hover:text-slate-600 transition-colors"
              >
                <ArrowLeft size={14} /> Change Number
              </button>
              <div className="space-y-4">
                <div className="space-y-1">
                  <h2 className="text-2xl font-black text-slate-800">Verify OTP</h2>
                  <p className="text-slate-400 text-xs font-medium">OTP sent to {phoneNumber}</p>
                </div>
                <input 
                  type="text"
                  placeholder="6-digit code"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  maxLength={6}
                  className="w-full h-16 bg-slate-50 border-2 border-slate-100 rounded-2xl px-6 font-black text-2xl tracking-[0.5em] text-center focus:border-green-500 focus:outline-none transition-colors"
                />
                {error && <p className="text-red-500 text-[10px] font-black uppercase ml-2 text-center">{error}</p>}
                <button 
                  onClick={handleVerifyOtp}
                  disabled={loading || otp.length < 6}
                  className="w-full h-16 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest shadow-lg shadow-slate-900/20 active:scale-95 transition-all disabled:opacity-50"
                >
                  {loading ? 'Verifying...' : 'Complete Login'}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="text-center pt-8">
        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest px-8">
          By continuing you agree to the <br/>
          <span className="text-green-600 underline">Terms</span> & <span className="text-green-600 underline">Privacy</span>
        </p>
      </div>
    </div>
  );
}

declare global {
  interface Window {
    recaptchaVerifier: any;
  }
}

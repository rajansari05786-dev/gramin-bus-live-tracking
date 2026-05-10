import React, { useState } from 'react';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';
import { CheckCircle2 } from 'lucide-react';

interface SeatPickerProps {
  capacity: number;
  occupiedSeats: number[];
  onSelect: (seat: number) => void;
}

export const SeatPicker: React.FC<SeatPickerProps> = ({ capacity, occupiedSeats, onSelect }) => {
  const [selectedSeat, setSelectedSeat] = useState<number | null>(null);

  const handleSelect = (seat: number) => {
    if (occupiedSeats.includes(seat)) return;
    setSelectedSeat(seat);
    onSelect(seat);
  };

  const rows = Math.ceil(capacity / 4);

  return (
    <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100">
      <div className="flex justify-between items-center mb-6">
        <h3 className="font-bold text-slate-800">Select Your Seat</h3>
        <div className="flex gap-4">
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded bg-white border border-slate-200"></div>
            <span className="text-[10px] uppercase font-bold text-slate-400">Avail</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded bg-slate-300"></div>
            <span className="text-[10px] uppercase font-bold text-slate-400">Booked</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded bg-green-500"></div>
            <span className="text-[10px] uppercase font-bold text-slate-400">Selected</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4 max-h-[400px] overflow-y-auto px-2">
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <div key={rowIndex} className="flex justify-between items-center px-4">
            <div className="flex gap-2">
              {[1, 2].map(offset => {
                const seatNum = rowIndex * 4 + offset;
                if (seatNum > capacity) return null;
                const isOccupied = occupiedSeats.includes(seatNum);
                const isSelected = selectedSeat === seatNum;
                
                return (
                  <button
                    key={seatNum}
                    disabled={isOccupied}
                    onClick={() => handleSelect(seatNum)}
                    className={cn(
                      "w-10 h-10 rounded-lg text-xs font-bold transition-all relative flex items-center justify-center",
                      isOccupied ? "bg-slate-200 text-slate-400 cursor-not-allowed" :
                      isSelected ? "bg-green-600 text-white shadow-lg scale-110 z-10" :
                      "bg-white border border-slate-200 text-slate-600 hover:border-green-400 hover:text-green-600"
                    )}
                  >
                    {seatNum}
                    {isSelected && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute -top-1 -right-1 bg-white rounded-full text-green-600"
                      >
                        <CheckCircle2 size={12} fill="currentColor" className="text-white" />
                      </motion.div>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center">
              <div className="w-1 h-full bg-slate-200"></div>
            </div>

            <div className="flex gap-2">
              {[3, 4].map(offset => {
                const seatNum = rowIndex * 4 + offset;
                if (seatNum > capacity) return null;
                const isOccupied = occupiedSeats.includes(seatNum);
                const isSelected = selectedSeat === seatNum;
                
                return (
                  <button
                    key={seatNum}
                    disabled={isOccupied}
                    onClick={() => handleSelect(seatNum)}
                    className={cn(
                      "w-10 h-10 rounded-lg text-xs font-bold transition-all relative flex items-center justify-center",
                      isOccupied ? "bg-slate-200 text-slate-400 cursor-not-allowed" :
                      isSelected ? "bg-green-600 text-white shadow-lg scale-110 z-10" :
                      "bg-white border border-slate-200 text-slate-600 hover:border-green-400 hover:text-green-600"
                    )}
                  >
                    {seatNum}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

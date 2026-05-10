import React, { useState } from 'react';
import { Search, Bus as BusIcon } from 'lucide-react';

interface BusSearchProps {
  onSearch: (busNumber: string) => void;
}

export const BusSearch: React.FC<BusSearchProps> = ({ onSearch }) => {
  const [query, setQuery] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(query);
  };

  return (
    <form onSubmit={handleSubmit} className="relative w-full">
      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
        <BusIcon size={20} />
      </div>
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Enter Bus Number (e.g. 01, 12, 34)"
        className="w-full bg-white border border-slate-200 h-14 rounded-2xl pl-12 pr-28 text-slate-900 font-medium focus:ring-4 focus:ring-green-500/10 focus:border-green-500 transition-all shadow-sm outline-none placeholder:text-slate-400"
      />
      <button
        type="submit"
        className="absolute right-2 top-1/2 -translate-y-1/2 bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 rounded-xl font-bold flex items-center gap-2 transition-colors shadow-lg shadow-green-600/20"
      >
        <Search size={18} />
        <span>Track</span>
      </button>
    </form>
  );
};

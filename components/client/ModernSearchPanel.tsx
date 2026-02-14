'use client';

import { useState } from 'react';
import { Search, MapPin, Clock, X } from 'lucide-react';
import { Button } from '../ui/Button';

interface ModernSearchPanelProps {
  onDestinationSelect: (address: string) => void;
  recentSearches: string[];
}

const ModernSearchPanel = ({ onDestinationSelect, recentSearches }: ModernSearchPanelProps) => {
  const [searchValue, setSearchValue] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  return (
    <div className="px-6 py-8">
      {/* Handle bar */}
      <div className="w-12 h-1 bg-white/20 rounded-full mx-auto mb-8"></div>
      
      {/* Search input */}
      <div className="mb-8">
        <div className={`relative transition-all duration-300 ${isFocused ? 'scale-[1.02]' : ''}`}>
          <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
            <Search className="w-5 h-5 text-white/60" />
          </div>
          
          <input
            type="text"
            placeholder="Où allez-vous ?"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            className="w-full pl-12 pr-4 py-4 bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl text-white placeholder-white/40 focus:outline-none focus:border-white/30 focus:bg-white/10 transition-all duration-300"
          />
          
          {searchValue && (
            <button
              onClick={() => setSearchValue('')}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 text-white/40 hover:text-white/60"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Recent searches */}
      {recentSearches.length > 0 && (
        <div className="mb-8">
          <div className="flex items-center space-x-2 mb-4">
            <Clock className="w-4 h-4 text-white/60" />
            <h3 className="text-white/80 font-light">Récent</h3>
          </div>
          
          <div className="space-y-2">
            {recentSearches.map((search, index) => (
              <button
                key={index}
                onClick={() => onDestinationSelect(search)}
                className="w-full flex items-center space-x-3 p-3 rounded-xl hover:bg-white/5 transition-colors duration-200"
              >
                <MapPin className="w-4 h-4 text-white/40" />
                <span className="text-white/80 text-left">{search}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Quick actions */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => onDestinationSelect('Domicile')}
          className="p-4 bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl hover:bg-white/10 transition-all duration-300 hover:scale-[1.02]"
        >
          <div className="flex flex-col items-center space-y-2">
            <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center">
              <MapPin className="w-4 h-4 text-white/60" />
            </div>
            <span className="text-white/80 text-sm font-light">Domicile</span>
          </div>
        </button>
        
        <button
          onClick={() => onDestinationSelect('Travail')}
          className="p-4 bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl hover:bg-white/10 transition-all duration-300 hover:scale-[1.02]"
        >
          <div className="flex flex-col items-center space-y-2">
            <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center">
              <MapPin className="w-4 h-4 text-white/60" />
            </div>
            <span className="text-white/80 text-sm font-light">Travail</span>
          </div>
        </button>
      </div>
    </div>
  );
};

export { ModernSearchPanel };

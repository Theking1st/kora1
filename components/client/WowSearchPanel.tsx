'use client';

import { useState } from 'react';
import { Search, MapPin, Clock, Home, Briefcase, Star, X } from 'lucide-react';
import { Button } from '../ui/Button';
import { useTheme } from '../../hooks/useTheme';

interface WowSearchPanelProps {
  onDestinationSelect: (address: string) => void;
  recentSearches: string[];
}

const WowSearchPanel = ({ onDestinationSelect, recentSearches }: WowSearchPanelProps) => {
  const [searchValue, setSearchValue] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const { theme } = useTheme();

  return (
    <div className="fixed inset-0 z-40 pointer-events-none">
      {/* Background gradient overlay */}
      <div className={`absolute inset-0 ${
        theme === 'dark' 
          ? 'bg-gradient-to-t from-gray-950 via-gray-950/90 to-transparent' 
          : 'bg-gradient-to-t from-white via-white/90 to-transparent'
      }`}></div>
      
      {/* Main floating card */}
      <div className="absolute bottom-0 left-0 right-0 pointer-events-auto">
        <div className="mx-4 mb-4">
          {/* Premium glassmorphism card */}
          <div className={`backdrop-blur-2xl border rounded-3xl shadow-2xl overflow-hidden ${
            theme === 'dark' 
              ? 'bg-gray-900/80 border-gray-700/50 shadow-black/40' 
              : 'bg-white/80 border-gray-200/50 shadow-gray-400/40'
          }`}>
            {/* Handle bar */}
            <div className={`w-12 h-1 rounded-full mx-auto mt-3 mb-6 ${
              theme === 'dark' ? 'bg-gray-600' : 'bg-gray-300'
            }`}></div>
            
            <div className="px-6 pb-8">
              {/* Premium search input */}
              <div className="mb-8">
                <div className={`relative transition-all duration-300 ${isFocused ? 'scale-[1.01]' : ''}`}>
                  <div className={`absolute left-4 top-1/2 transform -translate-y-1/2 z-10 ${
                    theme === 'dark' ? 'text-yellow-400' : 'text-yellow-600'
                  }`}>
                    <Search className="w-6 h-6" />
                  </div>
                  
                  <input
                    type="text"
                    placeholder="Où allez-vous ?"
                    value={searchValue}
                    onChange={(e) => setSearchValue(e.target.value)}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    className={`w-full pl-14 pr-12 py-5 backdrop-blur-sm border-2 rounded-2xl font-medium text-lg transition-all duration-300 ${
                      theme === 'dark'
                        ? 'bg-gray-800/50 border-gray-700/50 text-white placeholder-gray-400 focus:border-yellow-500/50 focus:bg-gray-800/70'
                        : 'bg-gray-100/50 border-gray-300/50 text-gray-900 placeholder-gray-500 focus:border-yellow-500/50 focus:bg-gray-200/70'
                    }`}
                  />
                  
                  {searchValue && (
                    <button
                      onClick={() => setSearchValue('')}
                      className={`absolute right-4 top-1/2 transform -translate-y-1/2 transition-colors z-10 ${
                        theme === 'dark' 
                          ? 'text-gray-400 hover:text-white' 
                          : 'text-gray-500 hover:text-gray-900'
                      }`}
                    >
                      <X className="w-5 h-5" />
                    </button>
                  )}

                  {/* Focus glow effect */}
                  {isFocused && (
                    <div className={`absolute inset-0 rounded-2xl pointer-events-none ${
                      theme === 'dark' ? 'bg-yellow-500/5' : 'bg-yellow-500/10'
                    }`}></div>
                  )}
                </div>
              </div>

              {/* Quick access favorites */}
              <div className="mb-8">
                <div className="flex items-center space-x-2 mb-4">
                  <Star className="w-5 h-5 text-yellow-400" />
                  <h3 className={`font-semibold text-lg ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Accès rapide</h3>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={() => onDestinationSelect('Domicile')}
                    className="group relative overflow-hidden bg-gradient-to-br from-yellow-500/10 to-yellow-600/10 border border-yellow-500/30 rounded-2xl p-4 hover:border-yellow-500/50 transition-all duration-300 hover:scale-[1.02] hover:shadow-lg hover:shadow-yellow-500/20"
                  >
                    <div className="relative z-10 flex flex-col items-center space-y-3">
                      <div className="w-12 h-12 bg-yellow-500/20 rounded-2xl flex items-center justify-center group-hover:bg-yellow-500/30 transition-colors">
                        <Home className="w-6 h-6 text-yellow-400" />
                      </div>
                      <span className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Domicile</span>
                    </div>
                    
                    {/* Hover gradient overlay */}
                    <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/0 to-yellow-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  </button>
                  
                  <button
                    onClick={() => onDestinationSelect('Travail')}
                    className="group relative overflow-hidden bg-gradient-to-br from-blue-500/10 to-blue-600/10 border border-blue-500/30 rounded-2xl p-4 hover:border-blue-500/50 transition-all duration-300 hover:scale-[1.02] hover:shadow-lg hover:shadow-blue-500/20"
                  >
                    <div className="relative z-10 flex flex-col items-center space-y-3">
                      <div className="w-12 h-12 bg-blue-500/20 rounded-2xl flex items-center justify-center group-hover:bg-blue-500/30 transition-colors">
                        <Briefcase className="w-6 h-6 text-blue-400" />
                      </div>
                      <span className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Travail</span>
                    </div>
                    
                    {/* Hover gradient overlay */}
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-500/0 to-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  </button>
                </div>
              </div>

              {/* Recent searches */}
              {recentSearches.length > 0 && (
                <div>
                  <div className="flex items-center space-x-2 mb-4">
                    <Clock className={`w-5 h-5 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`} />
                    <h3 className={`font-semibold text-lg ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>Récent</h3>
                  </div>
                  
                  <div className="space-y-3">
                    {recentSearches.map((search, index) => (
                      <button
                        key={index}
                        onClick={() => onDestinationSelect(search)}
                        className={`group w-full flex items-center space-x-4 p-4 backdrop-blur-sm border rounded-2xl transition-all duration-300 hover:scale-[1.01] ${
                          theme === 'dark'
                            ? 'bg-gray-800/30 border-gray-700/30 hover:border-gray-600/50 hover:bg-gray-800/50'
                            : 'bg-gray-100/30 border-gray-300/30 hover:border-gray-400/50 hover:bg-gray-200/50'
                        }`}
                      >
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                          theme === 'dark'
                            ? 'bg-gray-700/50 group-hover:bg-yellow-500/20'
                            : 'bg-gray-200/50 group-hover:bg-yellow-500/20'
                        }`}>
                          <MapPin className={`w-5 h-5 transition-colors ${
                            theme === 'dark' ? 'text-gray-400 group-hover:text-yellow-400' : 'text-gray-500 group-hover:text-yellow-600'
                          }`} />
                        </div>
                        <div className="flex-1 text-left">
                          <span className={`font-medium text-lg ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{search}</span>
                        </div>
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-3 ${
                          theme === 'dark' ? 'bg-yellow-500/10' : 'bg-yellow-500/20'
                        }`}>
                          <MapPin className={`w-4 h-4 ${theme === 'dark' ? 'text-yellow-400' : 'text-yellow-600'}`} />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export { WowSearchPanel };

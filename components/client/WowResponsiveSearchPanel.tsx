'use client';

import { useState, useEffect } from 'react';
import { Search, MapPin, Clock, Home, Briefcase, Star, X } from 'lucide-react';
import { Button } from '../ui/Button';
import { useTheme } from '../../hooks/useTheme';

interface WowResponsiveSearchPanelProps {
  onDestinationSelect: (address: string) => void;
  recentSearches: string[];
}

const WowResponsiveSearchPanel = ({ onDestinationSelect, recentSearches }: WowResponsiveSearchPanelProps) => {
  const [searchValue, setSearchValue] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const { theme } = useTheme();
  const [screenSize, setScreenSize] = useState<'mobile' | 'tablet' | 'desktop'>('desktop');

  // Détection de la taille d'écran
  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      if (width < 768) {
        setScreenSize('mobile');
      } else if (width < 1024) {
        setScreenSize('tablet');
      } else {
        setScreenSize('desktop');
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Classes responsive selon la taille d'écran
  const getResponsiveClasses = () => {
    switch (screenSize) {
      case 'mobile':
        return {
          container: 'mx-2 mb-2',
          card: 'rounded-2xl',
          padding: 'px-4 pb-6',
          handleBar: 'w-10 h-1 mb-4',
          searchInput: 'py-4 px-4 text-base',
          searchIcon: 'w-5 h-5',
          quickAccessGrid: 'grid-cols-2 gap-3',
          quickAccessCard: 'p-3',
          quickAccessIcon: 'w-10 h-10',
          quickAccessIconSize: 'w-5 h-5',
          quickAccessText: 'text-sm',
          recentSearchCard: 'p-3',
          recentSearchIcon: 'w-8 h-8',
          recentSearchIconSize: 'w-4 h-4',
          recentSearchText: 'text-base',
          spacing: 'mb-6'
        };
      case 'tablet':
        return {
          container: 'mx-4 mb-4',
          card: 'rounded-3xl',
          padding: 'px-6 pb-8',
          handleBar: 'w-12 h-1 mb-6',
          searchInput: 'py-5 px-5 text-lg',
          searchIcon: 'w-6 h-6',
          quickAccessGrid: 'grid-cols-2 gap-4',
          quickAccessCard: 'p-4',
          quickAccessIcon: 'w-12 h-12',
          quickAccessIconSize: 'w-6 h-6',
          quickAccessText: 'text-base',
          recentSearchCard: 'p-4',
          recentSearchIcon: 'w-10 h-10',
          recentSearchIconSize: 'w-5 h-5',
          recentSearchText: 'text-lg',
          spacing: 'mb-8'
        };
      case 'desktop':
      default:
        return {
          container: 'mx-4 mb-4',
          card: 'rounded-3xl',
          padding: 'px-6 pb-8',
          handleBar: 'w-12 h-1 mb-6',
          searchInput: 'py-5 pl-14 pr-12 text-lg',
          searchIcon: 'w-6 h-6',
          quickAccessGrid: 'grid-cols-2 gap-4',
          quickAccessCard: 'p-4',
          quickAccessIcon: 'w-12 h-12',
          quickAccessIconSize: 'w-6 h-6',
          quickAccessText: 'text-base',
          recentSearchCard: 'p-4',
          recentSearchIcon: 'w-10 h-10',
          recentSearchIconSize: 'w-5 h-5',
          recentSearchText: 'text-lg',
          spacing: 'mb-8'
        };
    }
  };

  const responsive = getResponsiveClasses();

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
        <div className={responsive.container}>
          {/* Premium glassmorphism card */}
          <div className={`backdrop-blur-2xl border shadow-2xl overflow-hidden ${
            theme === 'dark' 
              ? 'bg-gray-900/80 border-gray-700/50 shadow-black/40' 
              : 'bg-white/80 border-gray-200/50 shadow-gray-400/40'
          } ${responsive.card}`}>
            {/* Handle bar */}
            <div className={`rounded-full mx-auto mt-3 ${
              theme === 'dark' ? 'bg-gray-600' : 'bg-gray-300'
            } ${responsive.handleBar}`}></div>
            
            <div className={responsive.padding}>
              {/* Premium search input */}
              <div className={responsive.spacing}>
                <div className={`relative transition-all duration-300 ${isFocused ? 'scale-[1.01]' : ''}`}>
                  <div className={`absolute top-1/2 transform -translate-y-1/2 z-10 ${
                    theme === 'dark' ? 'text-yellow-400' : 'text-yellow-600'
                  } ${screenSize === 'mobile' ? 'left-3' : 'left-4'}`}>
                    <Search className={responsive.searchIcon} />
                  </div>
                  
                  <input
                    type="text"
                    placeholder="Où allez-vous ?"
                    value={searchValue}
                    onChange={(e) => setSearchValue(e.target.value)}
                    onFocus={() => setIsFocused(true)}
                    onBlur={() => setIsFocused(false)}
                    className={`w-full backdrop-blur-sm border-2 rounded-2xl font-medium transition-all duration-300 ${
                      theme === 'dark'
                        ? 'bg-gray-800/50 border-gray-700/50 text-white placeholder-gray-400 focus:border-yellow-500/50 focus:bg-gray-800/70'
                        : 'bg-gray-100/50 border-gray-300/50 text-gray-900 placeholder-gray-500 focus:border-yellow-500/50 focus:bg-gray-200/70'
                    } ${responsive.searchInput} ${screenSize === 'mobile' ? 'pl-12 pr-10' : ''}`}
                  />
                  
                  {searchValue && (
                    <button
                      onClick={() => setSearchValue('')}
                      className={`absolute top-1/2 transform -translate-y-1/2 transition-colors z-10 ${
                        theme === 'dark' 
                          ? 'text-gray-400 hover:text-white' 
                          : 'text-gray-500 hover:text-gray-900'
                      } ${screenSize === 'mobile' ? 'right-3' : 'right-4'}`}
                    >
                      <X className={responsive.searchIcon} />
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
              <div className={responsive.spacing}>
                <div className="flex items-center space-x-2 mb-4">
                  <Star className="w-5 h-5 text-yellow-400" />
                  <h3 className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'} ${
                    screenSize === 'mobile' ? 'text-base' : 'text-lg'
                  }`}>Accès rapide</h3>
                </div>
                
                <div className={`grid ${responsive.quickAccessGrid}`}>
                  <button
                    onClick={() => onDestinationSelect('Domicile')}
                    className={`group relative overflow-hidden bg-gradient-to-br from-yellow-500/10 to-yellow-600/10 border border-yellow-500/30 rounded-2xl transition-all duration-300 hover:scale-[1.02] hover:shadow-lg hover:shadow-yellow-500/20 ${responsive.quickAccessCard}`}
                  >
                    <div className="relative z-10 flex flex-col items-center space-y-2">
                      <div className={`rounded-xl flex items-center justify-center group-hover:bg-yellow-500/30 transition-colors ${responsive.quickAccessIcon}`}>
                        <Home className={`${responsive.quickAccessIconSize} text-yellow-400`} />
                      </div>
                      <span className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'} ${responsive.quickAccessText}`}>Domicile</span>
                    </div>
                    
                    {/* Hover gradient overlay */}
                    <div className="absolute inset-0 bg-gradient-to-br from-yellow-500/0 to-yellow-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl"></div>
                  </button>
                  
                  <button
                    onClick={() => onDestinationSelect('Travail')}
                    className={`group relative overflow-hidden bg-gradient-to-br from-blue-500/10 to-blue-600/10 border border-blue-500/30 rounded-2xl transition-all duration-300 hover:scale-[1.02] hover:shadow-lg hover:shadow-blue-500/20 ${responsive.quickAccessCard}`}
                  >
                    <div className="relative z-10 flex flex-col items-center space-y-2">
                      <div className={`rounded-xl flex items-center justify-center group-hover:bg-blue-500/30 transition-colors ${responsive.quickAccessIcon}`}>
                        <Briefcase className={`${responsive.quickAccessIconSize} text-blue-400`} />
                      </div>
                      <span className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'} ${responsive.quickAccessText}`}>Travail</span>
                    </div>
                    
                    {/* Hover gradient overlay */}
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-500/0 to-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl"></div>
                  </button>
                </div>
              </div>

              {/* Recent searches */}
              {recentSearches.length > 0 && (
                <div>
                  <div className="flex items-center space-x-2 mb-4">
                    <Clock className={`w-5 h-5 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`} />
                    <h3 className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'} ${
                      screenSize === 'mobile' ? 'text-base' : 'text-lg'
                    }`}>Récent</h3>
                  </div>
                  
                  <div className="space-y-3">
                    {recentSearches.slice(0, screenSize === 'mobile' ? 3 : 5).map((search, index) => (
                      <button
                        key={index}
                        onClick={() => onDestinationSelect(search)}
                        className={`group w-full flex items-center space-x-3 backdrop-blur-sm border rounded-2xl transition-all duration-300 hover:scale-[1.01] ${
                          theme === 'dark'
                            ? 'bg-gray-800/30 border-gray-700/30 hover:border-gray-600/50 hover:bg-gray-800/50'
                            : 'bg-gray-100/30 border-gray-300/30 hover:border-gray-400/50 hover:bg-gray-200/50'
                        } ${responsive.recentSearchCard}`}
                      >
                        <div className={`rounded-xl flex items-center justify-center transition-colors ${
                          theme === 'dark'
                            ? 'bg-gray-700/50 group-hover:bg-yellow-500/20'
                            : 'bg-gray-200/50 group-hover:bg-yellow-500/20'
                        } ${responsive.recentSearchIcon}`}>
                          <MapPin className={`transition-colors ${
                            theme === 'dark' ? 'text-gray-400 group-hover:text-yellow-400' : 'text-gray-500 group-hover:text-yellow-600'
                          } ${responsive.recentSearchIconSize}`} />
                        </div>
                        <div className="flex-1 text-left">
                          <span className={`font-medium ${theme === 'dark' ? 'text-white' : 'text-gray-900'} ${responsive.recentSearchText}`}>{search}</span>
                        </div>
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 ${
                          theme === 'dark' ? 'bg-yellow-500/10' : 'bg-yellow-500/20'
                        } ${screenSize === 'mobile' ? 'w-5 h-5' : 'w-8 h-8'}`}>
                          <MapPin className={`${screenSize === 'mobile' ? 'w-3 h-3' : 'w-4 h-4'} ${
                            theme === 'dark' ? 'text-yellow-400' : 'text-yellow-600'
                          }`} />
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

export { WowResponsiveSearchPanel };

'use client';

import { useState } from 'react';
import { Search, MapPin, Clock, Home, Briefcase, Star, Navigation } from 'lucide-react';
import { Button } from '../ui/Button';
import { Card, CardContent } from '../ui/Card';

interface SearchPanelProps {
  onDestinationSelect: (address: string) => void;
  recentSearches?: string[];
  favoritePlaces?: Array<{ name: string; address: string; icon: React.ReactNode }>;
}

const SearchPanel = ({ onDestinationSelect, recentSearches = [], favoritePlaces = [] }: SearchPanelProps) => {
  const [searchValue, setSearchValue] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  const defaultFavorites = [
    { name: 'Domicile', address: 'Plateau, Abidjan', icon: <Home className="w-5 h-5" /> },
    { name: 'Travail', address: 'Cocody, Abidjan', icon: <Briefcase className="w-5 h-5" /> },
  ];

  const favorites = favoritePlaces.length > 0 ? favoritePlaces : defaultFavorites;

  return (
    <div className="relative">
      {/* Search input principal */}
      <Card variant="glass" className="border-amber-500/30 hover:border-amber-400/60 transition-all duration-300">
        <CardContent className="p-4">
          <div className="relative">
            {/* Search icon */}
            <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
              <Search className="w-5 h-5 text-amber-400" />
            </div>
            
            {/* Input */}
            <input
              type="text"
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setTimeout(() => setIsFocused(false), 200)}
              placeholder="Où allez-vous ?"
              className="w-full pl-12 pr-12 py-4 bg-transparent text-white placeholder-gray-400 focus:outline-none text-lg"
            />
            
            {/* Current location button */}
            <Button
              variant="ghost"
              size="sm"
              className="absolute right-2 top-1/2 transform -translate-y-1/2 text-amber-400 hover:bg-amber-400/20"
            >
              <Navigation className="w-5 h-5" />
            </Button>
          </div>
          
          {/* Animated underline */}
          <div className={`h-0.5 bg-gradient-to-r from-amber-400 to-amber-600 transition-all duration-300 ${isFocused ? 'w-full' : 'w-0'}`}></div>
        </CardContent>
      </Card>

      {/* Suggestions dropdown */}
      {isFocused && (
        <Card variant="glass" className="absolute top-full left-0 right-0 mt-2 border-amber-500/30 max-h-96 overflow-y-auto">
          <CardContent className="p-4">
            {/* Recent searches */}
            {recentSearches.length > 0 && (
              <div className="mb-6">
                <h3 className="text-amber-300 font-medium text-sm mb-3 flex items-center">
                  <Clock className="w-4 h-4 mr-2" />
                  Recherches récentes
                </h3>
                <div className="space-y-2">
                  {recentSearches.map((search, index) => (
                    <button
                      key={index}
                      onClick={() => {
                        setSearchValue(search);
                        onDestinationSelect(search);
                        setIsFocused(false);
                      }}
                      className="w-full text-left p-3 rounded-lg hover:bg-white/10 transition-colors flex items-center space-x-3"
                    >
                      <Clock className="w-4 h-4 text-gray-400" />
                      <span className="text-white">{search}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Favorite places */}
            <div>
              <h3 className="text-amber-300 font-medium text-sm mb-3 flex items-center">
                <Star className="w-4 h-4 mr-2" />
                Lieux favoris
              </h3>
              <div className="grid grid-cols-1 gap-2">
                {favorites.map((place, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      setSearchValue(place.address);
                      onDestinationSelect(place.address);
                      setIsFocused(false);
                    }}
                    className="w-full text-left p-3 rounded-lg hover:bg-amber-400/10 transition-colors flex items-center space-x-3 group"
                  >
                    <div className="w-8 h-8 bg-amber-400/20 rounded-lg flex items-center justify-center text-amber-400 group-hover:bg-amber-400/30 transition-colors">
                      {place.icon}
                    </div>
                    <div className="text-left">
                      <p className="text-white font-medium">{place.name}</p>
                      <p className="text-gray-400 text-sm">{place.address}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export { SearchPanel };

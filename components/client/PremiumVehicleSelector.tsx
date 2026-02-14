'use client';

import { useState } from 'react';
import { Car, Users, Zap, Leaf, Clock, Shield, MapPin } from 'lucide-react';
import { Button } from '../ui/Button';

interface VehicleOption {
  id: 'taxi' | 'moto' | 'covoiturage';
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  estimatedTime: number;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  bgColor: string;
  features: string[];
  savings?: number;
}

interface PremiumVehicleSelectorProps {
  selectedVehicle: 'taxi' | 'moto' | 'covoiturage';
  onVehicleSelect: (vehicle: 'taxi' | 'moto' | 'covoiturage') => void;
  destination: string;
}

const PremiumVehicleSelector = ({ 
  selectedVehicle, 
  onVehicleSelect, 
  destination 
}: PremiumVehicleSelectorProps) => {
  const [hoveredVehicle, setHoveredVehicle] = useState<string | null>(null);

  const vehicles: VehicleOption[] = [
    {
      id: 'taxi',
      name: 'Kora Taxi',
      description: 'Comfort et sécurité',
      price: 2500,
      estimatedTime: 8,
      icon: Car,
      color: 'from-orange-500 to-orange-600',
      bgColor: 'bg-orange-500/10',
      features: ['4 places', 'Climatisé', 'Bagages']
    },
    {
      id: 'moto',
      name: 'Kora Express',
      description: 'Rapide et agile',
      price: 1200,
      estimatedTime: 5,
      icon: Zap,
      color: 'from-green-500 to-green-600',
      bgColor: 'bg-green-500/10',
      features: ['1 place', 'Anti-embouteillage', 'Économique']
    },
    {
      id: 'covoiturage',
      name: 'Kora Share',
      description: 'Économique et écologique',
      price: 1800,
      originalPrice: 2500,
      estimatedTime: 10,
      icon: Users,
      color: 'from-emerald-500 to-emerald-600',
      bgColor: 'bg-emerald-500/10',
      features: ['2-3 places', 'Écologique', '-30% de CO₂'],
      savings: 28
    }
  ];

  return (
    <div className="absolute bottom-0 left-0 right-0 z-30">
      {/* Background blur effect */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
      
      {/* Main card */}
      <div className="relative bg-black/60 backdrop-blur-2xl border border-white/10 rounded-t-3xl">
        {/* Handle bar */}
        <div className="w-12 h-1 bg-white/20 rounded-full mx-auto mt-3"></div>
        
        <div className="p-6 pb-8">
          {/* Header */}
          <div className="mb-6">
            <h2 className="text-white text-xl font-semibold mb-2">Choisissez votre trajet</h2>
            <div className="flex items-center space-x-2">
              <MapPin className="w-4 h-4 text-white/60" />
              <span className="text-white/60 text-sm">{destination}</span>
            </div>
          </div>

          {/* Vehicle options */}
          <div className="space-y-3">
            {vehicles.map((vehicle) => {
              const Icon = vehicle.icon;
              const isSelected = selectedVehicle === vehicle.id;
              const isHovered = hoveredVehicle === vehicle.id;
              const savings = vehicle.savings;

              return (
                <button
                  key={vehicle.id}
                  onClick={() => onVehicleSelect(vehicle.id)}
                  onMouseEnter={() => setHoveredVehicle(vehicle.id)}
                  onMouseLeave={() => setHoveredVehicle(null)}
                  className={`
                    w-full relative overflow-hidden rounded-2xl border transition-all duration-300
                    ${isSelected 
                      ? 'border-orange-500/50 bg-gradient-to-r from-orange-500/10 to-orange-600/10' 
                      : 'border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10'
                    }
                    ${isHovered && !isSelected ? 'transform scale-[1.02]' : ''}
                  `}
                >
                  <div className="p-4">
                    <div className="flex items-center space-x-4">
                      {/* Vehicle icon */}
                      <div className={`w-14 h-14 ${vehicle.bgColor} rounded-2xl flex items-center justify-center border-2 ${isSelected ? 'border-orange-500/50' : 'border-white/20'} transition-all duration-300`}>
                        <Icon className={`w-7 h-7 ${isSelected ? 'text-orange-400' : 'text-white'}`} />
                      </div>

                      {/* Vehicle info */}
                      <div className="flex-1 text-left">
                        <div className="flex items-center space-x-2 mb-1">
                          <h3 className={`font-semibold ${isSelected ? 'text-orange-400' : 'text-white'}`}>
                            {vehicle.name}
                          </h3>
                          {savings && (
                            <div className="bg-green-500/20 border border-green-500/30 rounded-full px-2 py-0.5">
                              <span className="text-green-400 text-xs font-medium">-{savings}%</span>
                            </div>
                          )}
                        </div>
                        <p className="text-white/60 text-sm mb-2">{vehicle.description}</p>
                        
                        {/* Features */}
                        <div className="flex items-center space-x-3 text-white/40 text-xs">
                          {vehicle.features.map((feature, index) => (
                            <span key={index}>{feature}</span>
                          ))}
                          {vehicle.features.map((_, index) => (
                            <span key={`sep-${index}`} className="text-white/20">•</span>
                          ))}
                        </div>
                      </div>

                      {/* Price and time */}
                      <div className="text-right">
                        <div className="flex items-baseline space-x-1 mb-1">
                          <span className={`text-xl font-bold ${isSelected ? 'text-orange-400' : 'text-white'}`}>
                            {vehicle.price}
                          </span>
                          <span className="text-white/60 text-sm">FCFA</span>
                        </div>
                        {vehicle.originalPrice && (
                          <p className="text-white/40 text-xs line-through">{vehicle.originalPrice} FCFA</p>
                        )}
                        <div className="flex items-center space-x-1 mt-1">
                          <Clock className="w-3 h-3 text-white/40" />
                          <span className="text-white/40 text-xs">{vehicle.estimatedTime} min</span>
                        </div>
                      </div>
                    </div>

                    {/* Special features for covoiturage */}
                    {vehicle.id === 'covoiturage' && (
                      <div className="mt-3 pt-3 border-t border-white/10 flex items-center space-x-2">
                        <Leaf className="w-3 h-3 text-green-400" />
                        <span className="text-green-400 text-xs font-medium">Option écologique -30% d'émissions CO₂</span>
                      </div>
                    )}

                    {/* Selection indicator */}
                    {isSelected && (
                      <div className="absolute top-4 right-4 w-6 h-6 bg-orange-500 rounded-full flex items-center justify-center">
                        <div className="w-2 h-2 bg-white rounded-full"></div>
                      </div>
                    )}
                  </div>

                  {/* Hover effect overlay */}
                  {isHovered && !isSelected && (
                    <div className="absolute inset-0 bg-gradient-to-r from-white/5 to-transparent pointer-events-none"></div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Trust indicators */}
          <div className="mt-6 flex items-center justify-center space-x-6 text-white/40 text-xs">
            <div className="flex items-center space-x-1">
              <Shield className="w-3 h-3" />
              <span>Prix fixe garanti</span>
            </div>
            <div className="flex items-center space-x-1">
              <Clock className="w-3 h-3" />
              <span>Temps estimé précis</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export { PremiumVehicleSelector };

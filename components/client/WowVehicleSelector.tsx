'use client';

import { useState } from 'react';
import { Car, Users, Zap, Leaf, Clock, Shield, MapPin } from 'lucide-react';
import { Button } from '../ui/Button';
import { useTheme } from '../../hooks/useTheme';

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
  borderColor: string;
  features: string[];
  savings?: number;
  badge?: string;
}

interface WowVehicleSelectorProps {
  selectedVehicle: 'taxi' | 'moto' | 'covoiturage';
  onVehicleSelect: (vehicle: 'taxi' | 'moto' | 'covoiturage') => void;
  destination: string;
}

const WowVehicleSelector = ({ 
  selectedVehicle, 
  onVehicleSelect, 
  destination 
}: WowVehicleSelectorProps) => {
  const { theme } = useTheme();
  const [hoveredVehicle, setHoveredVehicle] = useState<string | null>(null);

  const vehicles: VehicleOption[] = [
    {
      id: 'taxi',
      name: 'Kora Taxi',
      description: 'Comfort et sécurité',
      price: 2500,
      estimatedTime: 8,
      icon: Car,
      color: 'from-yellow-400 to-yellow-500',
      bgColor: 'bg-yellow-500/10',
      borderColor: 'border-yellow-500/30',
      features: ['4 places', 'Climatisé', 'Bagages'],
      badge: 'POPULAIRE'
    },
    {
      id: 'moto',
      name: 'Kora Express',
      description: 'Rapide et agile',
      price: 1200,
      estimatedTime: 5,
      icon: Zap,
      color: 'from-blue-400 to-blue-500',
      bgColor: 'bg-blue-500/10',
      borderColor: 'border-blue-500/30',
      features: ['1 place', 'Anti-embouteillage', 'Économique'],
      badge: 'RAPIDE'
    },
    {
      id: 'covoiturage',
      name: 'Kora Share',
      description: 'Économique et écologique',
      price: 1800,
      originalPrice: 2500,
      estimatedTime: 10,
      icon: Users,
      color: 'from-green-400 to-green-500',
      bgColor: 'bg-green-500/10',
      borderColor: 'border-green-500/30',
      features: ['2-3 places', 'Écologique', '-30% de CO₂'],
      savings: 28,
      badge: 'ÉCO'
    }
  ];

  return (
    <div className="fixed inset-0 z-40 pointer-events-none">
      {/* Background gradient overlay */}
      <div className={`absolute inset-0 bg-gradient-to-t ${
        theme === 'dark' 
          ? 'from-gray-950 via-gray-950/90 to-transparent' 
          : 'from-gray-100 via-gray-100/90 to-transparent'
      }`}></div>
      
      {/* Main floating card */}
      <div className="absolute bottom-0 left-0 right-0 pointer-events-auto">
        <div className="mx-4 mb-4">
          {/* Premium glassmorphism card */}
          <div className={`backdrop-blur-2xl border rounded-3xl shadow-2xl overflow-hidden ${
            theme === 'dark' 
              ? 'bg-gray-900/80 border-gray-700/50 shadow-black/40' 
              : 'bg-white/95 border-gray-200/50 shadow-gray-900/10'
          }`}>
            {/* Handle bar */}
            <div className={`w-12 h-1 rounded-full mx-auto mt-3 mb-6 ${
              theme === 'dark' ? 'bg-gray-600' : 'bg-gray-300'
            }`}></div>
            
            <div className="px-6 pb-8">
              {/* Header */}
              <div className="mb-6">
                <h2 className={`text-2xl font-bold mb-2 ${
                  theme === 'dark' ? 'text-white' : 'text-gray-900'
                }`}>Choisissez votre trajet</h2>
                <div className="flex items-center space-x-3">
                  <MapPin className={`w-5 h-5 ${
                    theme === 'dark' ? 'text-yellow-400' : 'text-yellow-600'
                  }`} />
                  <span className={`text-lg font-medium ${
                    theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
                  }`}>{destination}</span>
                </div>
              </div>

              {/* Vehicle options */}
              <div className="space-y-4">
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
                        w-full relative overflow-hidden rounded-3xl border-2 transition-all duration-300
                        ${isSelected 
                          ? `${vehicle.borderColor} ${vehicle.bgColor} shadow-xl shadow-black/20` 
                          : theme === 'dark'
                            ? 'border-gray-700/50 bg-gray-800/30 hover:border-gray-600/50 hover:bg-gray-800/50'
                            : 'border-gray-200/50 bg-gray-50/30 hover:border-gray-300/50 hover:bg-gray-100/50'
                        }
                        ${isHovered && !isSelected ? 'transform scale-[1.02] shadow-lg' : ''}
                      `}
                    >
                      <div className="p-5">
                        {/* Badge */}
                        {vehicle.badge && (
                          <div className="absolute top-4 right-4">
                            <div className={`px-3 py-1 rounded-full text-xs font-bold ${
                              vehicle.id === 'taxi' ? 'bg-yellow-500 text-black' :
                              vehicle.id === 'moto' ? 'bg-blue-500 text-white' :
                              'bg-green-500 text-white'
                            }`}>
                              {vehicle.badge}
                            </div>
                          </div>
                        )}

                        <div className="flex items-center space-x-5">
                          {/* Vehicle icon */}
                          <div className={`w-16 h-16 ${vehicle.bgColor} rounded-2xl flex items-center justify-center border-2 ${
                            isSelected ? vehicle.borderColor : theme === 'dark' ? 'border-gray-700/50' : 'border-gray-200/50'
                          } transition-all duration-300`}>
                            <Icon className={`w-8 h-8 ${isSelected ? 'text-white' : vehicle.id === 'taxi' ? 'text-yellow-400' : vehicle.id === 'moto' ? 'text-blue-400' : 'text-green-400'}`} />
                          </div>

                          {/* Vehicle info */}
                          <div className="flex-1 text-left">
                            <div className="flex items-center space-x-3 mb-2">
                              <h3 className={`text-xl font-bold ${isSelected ? 'text-white' : vehicle.id === 'taxi' ? 'text-yellow-400' : vehicle.id === 'moto' ? 'text-blue-400' : 'text-green-400'}`}>
                                {vehicle.name}
                              </h3>
                              {savings && (
                                <div className="bg-green-500/20 border border-green-500/30 rounded-full px-3 py-1">
                                  <span className="text-green-400 text-sm font-bold">-{savings}%</span>
                                </div>
                              )}
                            </div>
                            <p className={`text-sm mb-3 ${
                              theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                            }`}>{vehicle.description}</p>
                            
                            {/* Features */}
                            <div className="flex flex-wrap gap-2">
                              {vehicle.features.map((feature, index) => (
                                <span key={index} className={`text-xs px-2 py-1 rounded-lg ${
                                  theme === 'dark' 
                                    ? 'text-gray-500 bg-gray-800/50' 
                                    : 'text-gray-600 bg-gray-100/50'
                                }`}>
                                  {feature}
                                </span>
                              ))}
                            </div>
                          </div>

                          {/* Price and time */}
                          <div className="text-right">
                            <div className="flex items-baseline space-x-1 mb-2">
                              <span className={`text-3xl font-black ${
                                isSelected ? 'text-white' : theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                              }`}>
                                {vehicle.price}
                              </span>
                              <span className={`text-sm mb-1 ${
                                theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                              }`}>FCFA</span>
                            </div>
                            {vehicle.originalPrice && (
                              <p className={`text-sm line-through mb-1 ${
                                theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                              }`}>{vehicle.originalPrice} FCFA</p>
                            )}
                            <div className="flex items-center space-x-1">
                              <Clock className={`w-4 h-4 ${
                                theme === 'dark' ? 'text-gray-500' : 'text-gray-600'
                              }`} />
                              <span className={`text-sm ${
                                theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                              }`}>{vehicle.estimatedTime} min</span>
                            </div>
                          </div>
                        </div>

                        {/* Special features for covoiturage */}
                        {vehicle.id === 'covoiturage' && (
                          <div className={`mt-4 pt-4 border-t flex items-center space-x-2 ${
                            theme === 'dark' ? 'border-gray-700/50' : 'border-gray-200/50'
                          }`}>
                            <Leaf className="w-4 h-4 text-green-400" />
                            <span className="text-green-400 text-sm font-medium">Option écologique -30% d'émissions CO₂</span>
                          </div>
                        )}

                        {/* Selection indicator */}
                        {isSelected && (
                          <div className="absolute top-5 left-5 w-8 h-8 bg-gradient-to-r from-yellow-400 to-yellow-500 rounded-full flex items-center justify-center shadow-lg">
                            <div className="w-3 h-3 bg-black rounded-full"></div>
                          </div>
                        )}

                        {/* Hover effect overlay */}
                        {isHovered && !isSelected && (
                          <div className="absolute inset-0 bg-gradient-to-r from-white/5 to-transparent pointer-events-none"></div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Trust indicators */}
              <div className="mt-8 flex items-center justify-center space-x-8 text-gray-400 text-sm">
                <div className="flex items-center space-x-2">
                  <Shield className="w-4 h-4" />
                  <span className="font-medium">Prix fixe garanti</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Clock className="w-4 h-4" />
                  <span className="font-medium">Temps estimé précis</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export { WowVehicleSelector };

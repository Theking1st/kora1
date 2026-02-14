'use client';

import { useState, useEffect } from 'react';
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

interface WowResponsiveVehicleSelectorProps {
  selectedVehicle: 'taxi' | 'moto' | 'covoiturage';
  onVehicleSelect: (vehicle: 'taxi' | 'moto' | 'covoiturage') => void;
  destination: string;
}

const WowResponsiveVehicleSelector = ({ 
  selectedVehicle, 
  onVehicleSelect, 
  destination 
}: WowResponsiveVehicleSelectorProps) => {
  const { theme } = useTheme();
  const [screenSize, setScreenSize] = useState<'mobile' | 'tablet' | 'desktop'>('desktop');
  const [hoveredVehicle, setHoveredVehicle] = useState<string | null>(null);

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
          container: 'absolute bottom-0 left-0 right-0 z-20',
          card: 'mx-2 mb-2',
          header: 'text-xl font-bold mb-2',
          destination: 'text-base font-medium',
          vehicleCard: 'p-3 rounded-xl',
          vehicleIcon: 'w-8 h-8',
          vehicleTitle: 'text-base font-bold',
          vehiclePrice: 'text-lg font-bold',
          vehicleDescription: 'text-xs',
          vehicleFeatures: 'text-xs',
          badge: 'text-xs px-2 py-1',
          savings: 'text-sm'
        };
      case 'tablet':
        return {
          container: 'absolute bottom-0 left-0 right-0 z-20',
          card: 'mx-4 mb-4',
          header: 'text-xl font-bold mb-2',
          destination: 'text-base font-medium',
          vehicleCard: 'p-4 rounded-2xl',
          vehicleIcon: 'w-10 h-10',
          vehicleTitle: 'text-lg font-bold',
          vehiclePrice: 'text-xl font-bold',
          vehicleDescription: 'text-sm',
          vehicleFeatures: 'text-sm',
          badge: 'text-sm px-3 py-1',
          savings: 'text-base'
        };
      case 'desktop':
      default:
        return {
          container: 'absolute bottom-0 left-0 right-0 z-20 max-w-4xl mx-auto',
          card: 'mb-4',
          header: 'text-2xl font-bold mb-2',
          destination: 'text-lg font-medium',
          vehicleCard: 'p-4 rounded-2xl',
          vehicleIcon: 'w-12 h-12',
          vehicleTitle: 'text-lg font-bold',
          vehiclePrice: 'text-xl font-bold',
          vehicleDescription: 'text-sm',
          vehicleFeatures: 'text-sm',
          badge: 'text-sm px-3 py-1',
          savings: 'text-base'
        };
    }
  };

  const vehicles: VehicleOption[] = [
    {
      id: 'taxi',
      name: 'KoraGo Taxi',
      description: 'Comfort et sécurité',
      price: 2000,  // Prix adapté au marché camerounais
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
      name: 'KoraGo Express',
      description: 'Rapide et agile',
      price: 1000,  // Prix adapté au marché camerounais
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
      name: 'KoraGo Share',
      description: 'Économique et écologique',
      price: 1500,  // Prix adapté au marché camerounais
      originalPrice: 2000,
      estimatedTime: 10,
      icon: Users,
      color: 'from-green-400 to-green-500',
      bgColor: 'bg-green-500/10',
      borderColor: 'border-green-500/30',
      features: ['2-3 places', 'Écologique', '-30% de CO₂'],
      savings: 25,
      badge: 'ÉCO'
    }
  ];

  const responsive = getResponsiveClasses();

  return (
    <div className={responsive.container}>
      {/* Premium glassmorphism card */}
      <div className={responsive.card}>
        <div className={`backdrop-blur-2xl border rounded-3xl shadow-2xl overflow-hidden ${
          theme === 'dark' 
            ? 'bg-gray-900/80 border-gray-700/50 shadow-black/40' 
            : 'bg-white/95 border-gray-200/50 shadow-gray-900/10'
        }`}>
          {/* Handle bar */}
          <div className={`w-12 h-1 rounded-full mx-auto mt-3 mb-4 ${
            theme === 'dark' ? 'bg-gray-600' : 'bg-gray-300'
          }`}></div>
          
          <div className={`px-4 pb-6 ${screenSize === 'mobile' ? 'px-3' : 'px-6'}`}>
            {/* Header */}
            <div className="mb-4">
              <h2 className={`${responsive.header} ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>Choisissez votre trajet</h2>
              <div className="flex items-center space-x-2">
                <MapPin className={`w-4 h-4 ${
                  theme === 'dark' ? 'text-yellow-400' : 'text-yellow-600'
                }`} />
                <span className={`${responsive.destination} ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
                }`}>{destination}</span>
              </div>
            </div>

            {/* Vehicle options */}
            <div className={`${screenSize === 'mobile' ? 'space-y-3' : 'space-y-4'}`}>
              {vehicles.map((vehicle) => {
                const Icon = vehicle.icon;
                const isSelected = selectedVehicle === vehicle.id;
                const isHovered = hoveredVehicle === vehicle.id;
                const savings = vehicle.savings;

                return (
                  <div
                    key={vehicle.id}
                    onClick={() => onVehicleSelect(vehicle.id)}
                    onMouseEnter={() => setHoveredVehicle(vehicle.id)}
                    onMouseLeave={() => setHoveredVehicle(null)}
                    className={`
                      ${responsive.vehicleCard} 
                      ${vehicle.bgColor} 
                      ${vehicle.borderColor} 
                      border-2 
                      cursor-pointer 
                      transition-all 
                      duration-300 
                      transform
                      ${isSelected ? 'ring-2 ring-white/50 scale-[1.02]' : ''}
                      ${isHovered ? 'scale-[1.02] shadow-lg' : ''}
                      ${theme === 'dark' 
                        ? 'hover:bg-gray-800/50' 
                        : 'hover:bg-gray-50/80'
                      }
                    `}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        {/* Icon */}
                        <div className={`p-2 rounded-xl bg-gradient-to-br ${vehicle.color}`}>
                          <Icon className={`${responsive.vehicleIcon} text-white`} />
                        </div>

                        {/* Info */}
                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            <h3 className={`${responsive.vehicleTitle} ${
                            theme === 'dark' ? 'text-white' : 'text-gray-900'
                          }`}>{vehicle.name}</h3>
                            {vehicle.badge && (
                              <span className={`
                                ${responsive.badge}
                                ${vehicle.color}
                                text-white 
                                rounded-full 
                                font-bold
                              `}>
                                {vehicle.badge}
                              </span>
                            )}
                          </div>
                          <p className={`${responsive.vehicleDescription} mb-2 ${
                            theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                          }`}>
                            {vehicle.description}
                          </p>
                          <div className="flex items-center space-x-4">
                            <div className="flex items-center space-x-1">
                              <Clock className={`w-3 h-3 ${
                                theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                              }`} />
                              <span className={`${responsive.vehicleFeatures} ${
                                theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                              }`}>
                                {vehicle.estimatedTime} min
                              </span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Users className={`w-3 h-3 ${
                                theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                              }`} />
                              <span className={`${responsive.vehicleFeatures} ${
                                theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                              }`}>
                                {vehicle.features[0]}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Price */}
                      <div className="text-right">
                        <div className="flex items-center space-x-2">
                            {vehicle.originalPrice && (
                              <span className={`line-through text-sm ${
                                theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                              }`}>
                                {vehicle.originalPrice} FCFA
                              </span>
                            )}
                            <div className={`${responsive.vehiclePrice} ${
                              theme === 'dark' ? 'text-white' : 'text-gray-900'
                            }`}>
                            {vehicle.price} FCFA
                          </div>
                        </div>
                        {savings && (
                          <div className={`text-green-400 ${responsive.savings} font-medium`}>
                            -{savings}%
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Features */}
                    <div className="mt-3 flex items-center space-x-3">
                        {vehicle.features.slice(1).map((feature, index) => (
                          <span key={index} className={`${responsive.vehicleFeatures} ${
                            theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                          }`}>
                          {feature}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Continue button */}
            <div className="mt-6">
              <Button
                className="w-full bg-gradient-to-r from-yellow-400 to-yellow-500 text-gray-900 font-bold py-3 rounded-xl hover:from-yellow-500 hover:to-yellow-600 transition-all duration-300 transform hover:scale-[1.02]"
                onClick={() => {
                  // Handle continue
                }}
              >
                Continuer avec {vehicles.find(v => v.id === selectedVehicle)?.name}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export { WowResponsiveVehicleSelector };

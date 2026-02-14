'use client';

import { useState } from 'react';
import { Car, Users, Zap, Leaf, Clock, Shield, Star, ChevronDown, ChevronUp, Check, MapPin } from 'lucide-react';
import { Button } from '../ui/Button';

interface WowRideCardProps {
  vehicleType: 'taxi' | 'moto' | 'covoiturage';
  price: number;
  originalPrice?: number;
  estimatedTime: number;
  driverName: string;
  driverRating: number;
  driverVerified: boolean;
  plateNumber: string;
  destination: string;
  onConfirm: () => void;
  isConfirming?: boolean;
}

const WowRideCard = ({ 
  vehicleType, 
  price, 
  originalPrice, 
  estimatedTime, 
  driverName, 
  driverRating, 
  driverVerified, 
  plateNumber, 
  destination, 
  onConfirm,
  isConfirming = false 
}: WowRideCardProps) => {
  const [showPricingBreakdown, setShowPricingBreakdown] = useState(false);
  const savings = originalPrice ? originalPrice - price : 0;
  const savingsPercentage = originalPrice ? Math.round((savings / originalPrice) * 100) : 0;

  const getVehicleInfo = () => {
    switch (vehicleType) {
      case 'taxi':
        return { 
          icon: Car, 
          name: 'Kora Taxi', 
          color: 'from-yellow-400 to-yellow-500', 
          bgColor: 'bg-yellow-500/10',
          borderColor: 'border-yellow-500/30',
          textColor: 'text-yellow-400'
        };
      case 'moto':
        return { 
          icon: Zap, 
          name: 'Kora Express', 
          color: 'from-blue-400 to-blue-500', 
          bgColor: 'bg-blue-500/10',
          borderColor: 'border-blue-500/30',
          textColor: 'text-blue-400'
        };
      case 'covoiturage':
        return { 
          icon: Users, 
          name: 'Kora Share', 
          color: 'from-green-400 to-green-500', 
          bgColor: 'bg-green-500/10',
          borderColor: 'border-green-500/30',
          textColor: 'text-green-400'
        };
    }
  };

  const vehicleInfo = getVehicleInfo();
  const Icon = vehicleInfo.icon;

  return (
    <div className="fixed inset-0 z-40 pointer-events-none">
      {/* Background gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-gray-950 via-gray-950/50 to-transparent"></div>
      
      {/* Main floating card */}
      <div className="absolute bottom-0 left-0 right-0 pointer-events-auto">
        <div className="mx-4 mb-4">
          {/* Premium glassmorphism card */}
          <div className="bg-gray-900/80 backdrop-blur-2xl border border-gray-700/50 rounded-3xl shadow-2xl shadow-black/40 overflow-hidden">
            {/* Handle bar */}
            <div className="w-12 h-1 bg-gray-600 rounded-full mx-auto mt-3 mb-4"></div>
            
            <div className="p-6 pb-8">
              {/* Destination header */}
              <div className="mb-6">
                <div className="flex items-center space-x-3 mb-3">
                  <div className="w-10 h-10 bg-yellow-500/10 rounded-full flex items-center justify-center border border-yellow-500/30">
                    <MapPin className="w-5 h-5 text-yellow-400" />
                  </div>
                  <div className="flex-1">
                    <p className="text-gray-400 text-xs font-medium mb-1">DESTINATION</p>
                    <p className="text-white font-medium text-lg">{destination}</p>
                  </div>
                </div>
                
                {/* ETA Badge */}
                <div className="inline-flex items-center space-x-2 bg-yellow-500/10 backdrop-blur-sm border border-yellow-500/30 rounded-full px-4 py-2">
                  <Clock className="w-4 h-4 text-yellow-400" />
                  <span className="text-yellow-400 text-sm font-semibold">ARRIVÉE ~{estimatedTime} MIN</span>
                </div>
              </div>

              {/* Driver info card */}
              <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700/30 rounded-2xl p-4 mb-6">
                <div className="flex items-center space-x-4">
                  <div className="relative">
                    <div className={`w-16 h-16 ${vehicleInfo.bgColor} rounded-2xl flex items-center justify-center border-2 ${vehicleInfo.borderColor} shadow-lg`}>
                      <Icon className="w-8 h-8 text-white" />
                    </div>
                    {driverVerified && (
                      <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center border-2 border-gray-900 shadow-lg">
                        <Shield className="w-3 h-3 text-white" />
                      </div>
                    )}
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <h3 className="text-white font-semibold text-lg">{driverName}</h3>
                      {driverVerified && (
                        <div className="bg-blue-500/20 border border-blue-500/30 rounded-full px-2 py-1">
                          <span className="text-blue-400 text-xs font-semibold">VÉRIFIÉ</span>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center space-x-3 text-gray-400 text-sm">
                      <div className="flex items-center space-x-1">
                        <Star className="w-4 h-4 text-yellow-400 fill-current" />
                        <span className="font-medium">{driverRating}</span>
                      </div>
                      <span>•</span>
                      <span>{plateNumber}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Premium pricing section */}
              <div className={`bg-gradient-to-r ${vehicleInfo.color} rounded-2xl p-6 mb-6 shadow-xl shadow-black/20`}>
                {/* Main price display */}
                <div className="flex items-end justify-between mb-4">
                  <div>
                    <p className="text-white/80 text-sm font-medium mb-2">PRIX TOTAL</p>
                    <div className="flex items-baseline space-x-2">
                      <span className="text-5xl font-black text-white">{price}</span>
                      <span className="text-white/80 text-lg mb-2 font-medium">FCFA</span>
                    </div>
                  </div>
                  
                  {savings > 0 && (
                    <div className="text-right">
                      <div className="bg-white/20 backdrop-blur-sm border border-white/30 rounded-full px-3 py-2 mb-2">
                        <span className="text-white text-sm font-bold">-{savingsPercentage}%</span>
                      </div>
                      <p className="text-white/60 text-sm line-through">{originalPrice} FCFA</p>
                    </div>
                  )}
                </div>

                {/* Trust indicators */}
                <div className="flex items-center space-x-4 text-white/90 text-sm font-medium">
                  <div className="flex items-center space-x-2">
                    <Shield className="w-4 h-4" />
                    <span>PRIX FIXE GARANTI</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Check className="w-4 h-4" />
                    <span>COURSE SÉCURISÉE</span>
                  </div>
                </div>

                {/* Collapsible pricing breakdown */}
                <button
                  onClick={() => setShowPricingBreakdown(!showPricingBreakdown)}
                  className="flex items-center space-x-2 text-white/80 text-sm mt-4 hover:text-white transition-colors"
                >
                  <span className="font-medium">Voir le détail du prix</span>
                  {showPricingBreakdown ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>

                {showPricingBreakdown && (
                  <div className="mt-4 pt-4 border-t border-white/20 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-white/80">Course de base</span>
                      <span className="text-white font-medium">{Math.round(price * 0.7)} FCFA</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-white/80">Temps (est. {estimatedTime} min)</span>
                      <span className="text-white font-medium">{Math.round(price * 0.2)} FCFA</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-white/80">Service Kora</span>
                      <span className="text-white font-medium">{Math.round(price * 0.1)} FCFA</span>
                    </div>
                    {savings > 0 && (
                      <div className="flex justify-between text-sm text-green-300 font-medium">
                        <span>Réduction Kora Share</span>
                        <span>-{savings} FCFA</span>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Premium confirm button */}
              <button
                onClick={onConfirm}
                disabled={isConfirming}
                className={`
                  w-full relative overflow-hidden
                  bg-gradient-to-r ${vehicleInfo.color}
                  text-white font-bold text-xl
                  rounded-2xl py-5
                  transform transition-all duration-300
                  hover:scale-[1.02] hover:shadow-2xl hover:shadow-black/30
                  active:scale-[0.98]
                  disabled:opacity-50 disabled:cursor-not-allowed
                  ${isConfirming ? 'animate-pulse' : ''}
                `}
              >
                <div className="flex items-center justify-center space-x-3">
                  {isConfirming ? (
                    <>
                      <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin"></div>
                      <span>CONFIRMATION...</span>
                    </>
                  ) : (
                    <>
                      <Icon className="w-6 h-6" />
                      <span>CONFIRMER {vehicleInfo.name.toUpperCase()}</span>
                      <span className="font-black text-2xl">{price}</span>
                    </>
                  )}
                </div>
              </button>

              {/* Alternative options */}
              <div className="flex items-center justify-center space-x-6 mt-4">
                <button className="text-gray-400 text-sm hover:text-white transition-colors font-medium">
                  Changer de véhicule
                </button>
                <span className="text-gray-600">•</span>
                <button className="text-gray-400 text-sm hover:text-white transition-colors font-medium">
                  Annuler
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export { WowRideCard };

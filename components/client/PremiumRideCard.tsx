'use client';

import { useState } from 'react';
import { Car, Users, Clock, MapPin, Shield, Star, ChevronDown, ChevronUp, Check } from 'lucide-react';
import { Button } from '../ui/Button';

interface PremiumRideCardProps {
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

const PremiumRideCard = ({ 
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
}: PremiumRideCardProps) => {
  const [showPricingBreakdown, setShowPricingBreakdown] = useState(false);
  const savings = originalPrice ? originalPrice - price : 0;
  const savingsPercentage = originalPrice ? Math.round((savings / originalPrice) * 100) : 0;

  const getVehicleInfo = () => {
    switch (vehicleType) {
      case 'taxi':
        return { icon: Car, name: 'Kora Taxi', color: 'from-orange-500 to-orange-600', bgColor: 'bg-orange-500/10' };
      case 'moto':
        return { icon: Car, name: 'Kora Express', color: 'from-green-500 to-green-600', bgColor: 'bg-green-500/10' };
      case 'covoiturage':
        return { icon: Users, name: 'Kora Share', color: 'from-emerald-500 to-emerald-600', bgColor: 'bg-emerald-500/10' };
    }
  };

  const vehicleInfo = getVehicleInfo();
  const Icon = vehicleInfo.icon;

  return (
    <div className="absolute bottom-0 left-0 right-0 z-30">
      {/* Background blur effect */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
      
      {/* Main card */}
      <div className="relative bg-black/60 backdrop-blur-2xl border border-white/10 rounded-t-3xl">
        {/* Handle bar */}
        <div className="w-12 h-1 bg-white/20 rounded-full mx-auto mt-3"></div>
        
        <div className="p-6 pb-8">
          {/* Header with destination */}
          <div className="mb-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center">
                <MapPin className="w-5 h-5 text-white/80" />
              </div>
              <div className="flex-1">
                <p className="text-white/60 text-xs font-medium mb-1">Destination</p>
                <p className="text-white font-medium">{destination}</p>
              </div>
            </div>
            
            {/* ETA Badge */}
            <div className="inline-flex items-center space-x-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-3 py-1.5">
              <Clock className="w-3 h-3 text-white/60" />
              <span className="text-white text-xs font-medium">Arrivée ~{estimatedTime} min</span>
            </div>
          </div>

          {/* Driver info card */}
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-4 mb-6">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <div className={`w-14 h-14 ${vehicleInfo.bgColor} rounded-full flex items-center justify-center border-2 border-white/20`}>
                  <Icon className="w-7 h-7 text-white" />
                </div>
                {driverVerified && (
                  <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center border-2 border-black/60">
                    <Shield className="w-3 h-3 text-white" />
                  </div>
                )}
              </div>
              
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-1">
                  <h3 className="text-white font-medium">{driverName}</h3>
                  {driverVerified && (
                    <div className="bg-blue-500/20 border border-blue-500/30 rounded px-2 py-0.5">
                      <span className="text-blue-400 text-xs font-medium">Vérifié</span>
                    </div>
                  )}
                </div>
                <div className="flex items-center space-x-3 text-white/60 text-sm">
                  <div className="flex items-center space-x-1">
                    <Star className="w-3 h-3 text-yellow-400 fill-current" />
                    <span>{driverRating}</span>
                  </div>
                  <span>•</span>
                  <span>{plateNumber}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Pricing section */}
          <div className="bg-gradient-to-r from-orange-500/10 to-orange-600/10 border border-orange-500/20 rounded-2xl p-4 mb-6">
            {/* Main price display */}
            <div className="flex items-end justify-between mb-4">
              <div>
                <p className="text-white/60 text-xs font-medium mb-1">Prix total</p>
                <div className="flex items-baseline space-x-2">
                  <span className="text-4xl font-bold text-white">{price}</span>
                  <span className="text-white/60 text-sm mb-1">FCFA</span>
                </div>
              </div>
              
              {savings > 0 && (
                <div className="text-right">
                  <div className="bg-green-500/20 border border-green-500/30 rounded-full px-3 py-1.5 mb-2">
                    <span className="text-green-400 text-xs font-medium">-{savingsPercentage}%</span>
                  </div>
                  <p className="text-white/40 text-xs line-through">{originalPrice} FCFA</p>
                </div>
              )}
            </div>

            {/* Trust indicators */}
            <div className="flex items-center space-x-4 text-white/60 text-xs">
              <div className="flex items-center space-x-1">
                <Shield className="w-3 h-3" />
                <span>Prix fixe</span>
              </div>
              <div className="flex items-center space-x-1">
                <Check className="w-3 h-3" />
                <span>Course sécurisée</span>
              </div>
            </div>

            {/* Collapsible pricing breakdown */}
            <button
              onClick={() => setShowPricingBreakdown(!showPricingBreakdown)}
              className="flex items-center space-x-2 text-white/60 text-xs mt-3 hover:text-white/80 transition-colors"
            >
              <span>Détail du prix</span>
              {showPricingBreakdown ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>

            {showPricingBreakdown && (
              <div className="mt-3 pt-3 border-t border-white/10 space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-white/60">Course de base</span>
                  <span className="text-white/80">{Math.round(price * 0.7)} FCFA</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-white/60">Temps (est. {estimatedTime} min)</span>
                  <span className="text-white/80">{Math.round(price * 0.2)} FCFA</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-white/60">Service Kora</span>
                  <span className="text-white/80">{Math.round(price * 0.1)} FCFA</span>
                </div>
                {savings > 0 && (
                  <div className="flex justify-between text-xs text-green-400">
                    <span>Réduction Kora Share</span>
                    <span>-{savings} FCFA</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Confirm button */}
          <Button
            size="lg"
            fullWidth
            onClick={onConfirm}
            disabled={isConfirming}
            className={`
              relative overflow-hidden
              bg-gradient-to-r ${vehicleInfo.color}
              text-white font-semibold text-lg
              rounded-2xl py-4
              transform transition-all duration-300
              hover:scale-[1.02] hover:shadow-xl
              active:scale-[0.98]
              disabled:opacity-50 disabled:cursor-not-allowed
              ${isConfirming ? 'animate-pulse' : ''}
            `}
          >
            <div className="flex items-center justify-center space-x-3">
              {isConfirming ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  <span>Confirmation...</span>
                </>
              ) : (
                <>
                  <Icon className="w-5 h-5" />
                  <span>Confirmer {vehicleInfo.name}</span>
                  <span className="font-bold">{price} FCFA</span>
                </>
              )}
            </div>
          </Button>

          {/* Alternative options */}
          <div className="flex items-center justify-center space-x-4 mt-4">
            <button className="text-white/60 text-sm hover:text-white/80 transition-colors">
              Changer de véhicule
            </button>
            <span className="text-white/30">•</span>
            <button className="text-white/60 text-sm hover:text-white/80 transition-colors">
              Annuler
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export { PremiumRideCard };

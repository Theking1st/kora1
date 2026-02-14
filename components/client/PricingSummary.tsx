'use client';

import { Receipt, Percent, Clock, MapPin, Zap } from 'lucide-react';
import { Card, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';

interface PricingSummaryProps {
  basePrice: number;
  finalPrice: number;
  covoiturage: boolean;
  discount?: number;
  estimatedTime?: string;
  distance?: string;
  onConfirm: () => void;
  loading?: boolean;
}

const PricingSummary = ({ 
  basePrice, 
  finalPrice, 
  covoiturage, 
  discount = 30,
  estimatedTime = '5 min',
  distance = '2.3 km',
  onConfirm,
  loading = false
}: PricingSummaryProps) => {
  const savings = basePrice - finalPrice;

  return (
    <Card variant="glass" className="border-amber-500/30">
      <CardContent className="p-6">
        {/* Route info */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2 text-gray-300 text-sm">
            <MapPin className="w-4 h-4" />
            <span>{distance}</span>
          </div>
          <div className="flex items-center space-x-2 text-amber-300 text-sm">
            <Clock className="w-4 h-4" />
            <span>{estimatedTime}</span>
          </div>
        </div>

        {/* Pricing details */}
        <div className="space-y-3 mb-6">
          {/* Base price */}
          <div className="flex items-center justify-between">
            <span className="text-gray-400">Tarif de base</span>
            <span className="text-white font-medium">{basePrice} FCFA</span>
          </div>

          {/* Discount */}
          {covoiturage && savings > 0 && (
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 text-green-400">
                <Percent className="w-4 h-4" />
                <span className="text-sm">Covoiturage (-{discount}%)</span>
              </div>
              <span className="text-green-400 font-medium">-{savings} FCFA</span>
            </div>
          )}

          {/* Divider */}
          <div className="h-px bg-gradient-to-r from-transparent via-amber-400/30 to-transparent"></div>

          {/* Final price */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Receipt className="w-4 h-4 text-amber-400" />
              <span className="text-white font-semibold">Prix total</span>
            </div>
            <div className="flex items-center space-x-2">
              {covoiturage && (
                <div className="bg-green-400/20 px-2 py-1 rounded-full">
                  <span className="text-green-300 text-xs font-medium">
                    Économie {savings} FCFA
                  </span>
                </div>
              )}
              <span className="text-2xl font-bold text-amber-400">
                {finalPrice} FCFA
              </span>
            </div>
          </div>
        </div>

        {/* Confirm button */}
        <Button
          variant="primary"
          size="lg"
          fullWidth
          onClick={onConfirm}
          loading={loading}
          icon={<Zap className="w-5 h-5" />}
          className="shadow-lg hover:shadow-amber-500/25 transform active:scale-95"
        >
          {covoiturage ? 'Confirmer le covoiturage' : 'Confirmer la course'}
        </Button>

        {/* Trust indicators */}
        <div className="flex items-center justify-center space-x-4 mt-4 text-xs text-gray-400">
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-green-400 rounded-full"></div>
            <span>Prix fixe</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-amber-400 rounded-full"></div>
            <span>Chauffeur vérifié</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
            <span>Annulation gratuite</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export { PricingSummary };

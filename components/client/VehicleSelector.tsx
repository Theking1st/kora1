'use client';

import { Car, Users, Clock, Zap } from 'lucide-react';
import { VehicleType } from '../../types/index';
import { Card, CardContent } from '../ui/Card';

interface VehicleSelectorProps {
  selectedType: VehicleType;
  onTypeChange: (type: VehicleType) => void;
  estimatedTime?: { taxi: string; moto: string };
  estimatedPrice?: { taxi: number; moto: number };
}

const VehicleSelector = ({ 
  selectedType, 
  onTypeChange, 
  estimatedTime = { taxi: '5 min', moto: '3 min' },
  estimatedPrice = { taxi: 2500, moto: 1500 }
}: VehicleSelectorProps) => {
  const vehicles = [
    {
      type: 'taxi' as VehicleType,
      name: 'Taxi',
      description: 'Confortable et spacieux',
      icon: <Car className="w-6 h-6" />,
      capacity: '4 places',
      time: estimatedTime.taxi,
      price: estimatedPrice.taxi,
      color: 'from-amber-400 to-amber-600',
      borderColor: 'border-amber-500/30',
      hoverBorder: 'hover:border-amber-400/60'
    },
    {
      type: 'moto' as VehicleType,
      name: 'Moto',
      description: 'Rapide et économique',
      icon: <span className="text-2xl">🏍️</span>,
      capacity: '1 place',
      time: estimatedTime.moto,
      price: estimatedPrice.moto,
      color: 'from-emerald-400 to-emerald-600',
      borderColor: 'border-emerald-500/30',
      hoverBorder: 'hover:border-emerald-400/60'
    }
  ];

  return (
    <div className="grid grid-cols-2 gap-4">
      {vehicles.map((vehicle) => (
        <Card
          key={vehicle.type}
          variant="glass"
          className={`
            cursor-pointer transition-all duration-300 transform hover:scale-105
            ${vehicle.borderColor} ${vehicle.hoverBorder}
            ${selectedType === vehicle.type 
              ? 'ring-2 ring-amber-400 shadow-amber-400/20' 
              : 'hover:shadow-lg'
            }
          `}
          onClick={() => onTypeChange(vehicle.type)}
        >
          <CardContent className="p-4">
            <div className="flex flex-col items-center text-center space-y-3">
              {/* Icon with gradient background */}
              <div className={`
                w-14 h-14 rounded-xl flex items-center justify-center
                bg-gradient-to-br ${vehicle.color}
                shadow-lg
              `}>
                <div className="text-white">
                  {vehicle.icon}
                </div>
              </div>
              
              {/* Vehicle info */}
              <div>
                <h3 className="text-white font-semibold text-lg">{vehicle.name}</h3>
                <p className="text-gray-400 text-xs">{vehicle.description}</p>
              </div>
              
              {/* Specs */}
              <div className="space-y-2 w-full">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-1 text-gray-300">
                    <Users className="w-3 h-3" />
                    <span>{vehicle.capacity}</span>
                  </div>
                  <div className="flex items-center space-x-1 text-amber-300">
                    <Clock className="w-3 h-3" />
                    <span>{vehicle.time}</span>
                  </div>
                </div>
                
                {/* Price */}
                <div className="flex items-center justify-center">
                  <div className="bg-amber-400/20 px-3 py-1 rounded-full">
                    <span className="text-amber-300 font-bold text-sm">
                      {vehicle.price} FCFA
                    </span>
                  </div>
                </div>
              </div>
              
              {/* Selected indicator */}
              {selectedType === vehicle.type && (
                <div className="flex items-center justify-center">
                  <div className="w-6 h-6 bg-amber-400 rounded-full flex items-center justify-center">
                    <Zap className="w-3 h-3 text-black" />
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export { VehicleSelector };

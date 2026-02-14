'use client';

import { useState } from 'react';
import { Menu, User, Bell } from 'lucide-react';
import { Button } from '../ui/Button';
import { ThemeToggle } from './ThemeToggle';

interface ModernClientHeaderProps {
  user: {
    nom: string;
    prenom: string;
    photo_profil_url: string | null;
  };
  onMenuClick: () => void;
}

const ModernClientHeader = ({ user, onMenuClick }: ModernClientHeaderProps) => {
  const [showNotifications, setShowNotifications] = useState(false);

  return (
    <div className="absolute top-0 left-0 right-0 z-20">
      {/* Background minimaliste */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/80 to-transparent"></div>
      
      <div className="relative px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo et menu */}
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={onMenuClick}
              className="text-white/80 hover:text-white hover:bg-white/10"
            >
              <Menu className="w-5 h-5" />
            </Button>
            
            <div>
              <h1 className="text-xl font-light text-white tracking-wide">Kora</h1>
              <p className="text-xs text-white/60 font-light">Mobilité</p>
            </div>
          </div>
          
          {/* Profil minimaliste */}
          <div className="flex items-center space-x-4">
            {/* Theme Toggle */}
            <ThemeToggle />
            
            {/* Notifications */}
            <div className="relative">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowNotifications(!showNotifications)}
                className="text-white/80 hover:text-white hover:bg-white/10"
              >
                <Bell className="w-5 h-5" />
              </Button>
              
              {/* Badge notification */}
              <div className="absolute -top-1 -right-1 w-2 h-2 bg-blue-400 rounded-full"></div>
            </div>
            
            {/* Avatar */}
            <div className="flex items-center space-x-3">
              <div className="text-right hidden sm:block">
                <p className="text-white font-light text-sm">
                  {user.prenom}
                </p>
                <p className="text-white/50 text-xs font-light">
                  {user.nom}
                </p>
              </div>
              
              <div className="w-10 h-10 bg-white/10 backdrop-blur-sm rounded-full flex items-center justify-center border border-white/20">
                <span className="text-white font-light">
                  {user.prenom?.[0]?.toUpperCase()}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export { ModernClientHeader };

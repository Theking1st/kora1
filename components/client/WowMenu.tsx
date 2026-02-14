'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  X, 
  User, 
  History, 
  CreditCard, 
  Settings, 
  HelpCircle, 
  Star, 
  Phone, 
  Shield, 
  LogOut,
  ChevronRight,
  Sun,
  Moon
} from 'lucide-react';
import { Button } from '../ui/Button';
import { useTheme } from '../../hooks/useTheme';

interface WowMenuProps {
  isOpen: boolean;
  onClose: () => void;
  user: {
    nom: string;
    prenom: string;
    photo_profil_url: string | null;
    telephone: string;
  };
}

const WowMenu = ({ isOpen, onClose, user }: WowMenuProps) => {
  const router = useRouter();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const { theme, toggleTheme, isRefreshing } = useTheme();

  const handleLogout = () => {
    setShowLogoutConfirm(true);
  };

  const confirmLogout = () => {
    // Nettoyer localStorage
    localStorage.removeItem('userData');
    localStorage.removeItem('isAuthenticated');
    localStorage.removeItem('userRole');
    
    // Rediriger vers la page de connexion
    router.push('/auth/login/client');
  };

  const menuItems = [
    {
      icon: User,
      label: 'Mon profil',
      description: 'Gérer mes informations',
      color: 'blue',
      action: () => router.push('/client/profile')
    },
    {
      icon: History,
      label: 'Historique',
      description: 'Voir mes courses',
      color: 'green',
      action: () => router.push('/client/history')
    },
    {
      icon: CreditCard,
      label: 'Paiements',
      description: 'Moyens de paiement',
      color: 'purple',
      action: () => router.push('/client/payments')
    },
    {
      icon: Star,
      label: 'Mes avis',
      description: 'Voir mes notations',
      color: 'yellow',
      action: () => router.push('/client/reviews')
    },
    {
      icon: Phone,
      label: 'Support',
      description: 'Aide et contact 24/7',
      color: 'red',
      action: () => router.push('/client/support')
    },
    {
      icon: Settings,
      label: 'Paramètres',
      description: 'Préférences',
      color: 'gray',
      action: () => router.push('/client/settings')
    },
    {
      icon: HelpCircle,
      label: 'Aide',
      description: 'FAQ et tutoriels',
      color: 'indigo',
      action: () => router.push('/client/help')
    }
  ];

  const getColorClasses = (color: string) => {
    const colors = {
      blue: theme === 'dark' ? 'bg-blue-500/20 border-blue-500/30 text-blue-400' : 'bg-blue-100/50 border-blue-200/50 text-blue-600',
      green: theme === 'dark' ? 'bg-green-500/20 border-green-500/30 text-green-400' : 'bg-green-100/50 border-green-200/50 text-green-600',
      purple: theme === 'dark' ? 'bg-purple-500/20 border-purple-500/30 text-purple-400' : 'bg-purple-100/50 border-purple-200/50 text-purple-600',
      yellow: theme === 'dark' ? 'bg-yellow-500/20 border-yellow-500/30 text-yellow-400' : 'bg-yellow-100/50 border-yellow-200/50 text-yellow-600',
      red: theme === 'dark' ? 'bg-red-500/20 border-red-500/30 text-red-400' : 'bg-red-100/50 border-red-200/50 text-red-600',
      gray: theme === 'dark' ? 'bg-gray-500/20 border-gray-500/30 text-gray-400' : 'bg-gray-100/50 border-gray-200/50 text-gray-600',
      indigo: theme === 'dark' ? 'bg-indigo-500/20 border-indigo-500/30 text-indigo-400' : 'bg-indigo-100/50 border-indigo-200/50 text-indigo-600'
    };
    return colors[color as keyof typeof colors] || colors.gray;
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Background overlay */}
      <div className="fixed inset-0 z-50 pointer-events-auto">
        <div 
          className={`absolute inset-0 transition-opacity duration-300 ${
            theme === 'dark' ? 'bg-black/60' : 'bg-black/40'
          }`}
          onClick={onClose}
        />
        
        {/* Menu panel */}
        <div className={`absolute top-0 left-0 h-full w-80 transition-transform duration-300 transform ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}>
          <div className={`h-full backdrop-blur-2xl border-r shadow-2xl ${
            theme === 'dark' 
              ? 'bg-gray-900/90 border-gray-800/50 shadow-black/40' 
              : 'bg-white/90 border-gray-200/50 shadow-gray-400/40'
          }`}>
            {/* Header */}
            <div className={`p-6 border-b ${
              theme === 'dark' ? 'border-gray-800/50' : 'border-gray-200/50'
            }`}>
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-lg ${
                    theme === 'dark' 
                      ? 'bg-gradient-to-br from-yellow-400 to-yellow-500 shadow-yellow-500/30' 
                      : 'bg-gradient-to-br from-yellow-500 to-yellow-600 shadow-yellow-600/30'
                  }`}>
                    <span className="text-black font-bold text-sm">K</span>
                  </div>
                  <div>
                    <h2 className={`font-bold text-lg ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>KoraGo</h2>
                    <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>Menu</p>
                  </div>
                </div>
                
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onClose}
                  className={`transition-colors ${
                    theme === 'dark' 
                      ? 'text-gray-400 hover:text-white hover:bg-gray-800/50' 
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100/50'
                  }`}
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>
              
              {/* User profile */}
              <div className="flex items-center space-x-4">
                <div className="relative">
                  <div className={`w-16 h-16 rounded-2xl flex items-center justify-center border-2 shadow-lg ${
                    theme === 'dark' 
                      ? 'bg-gradient-to-br from-gray-700 to-gray-800 border-gray-600' 
                      : 'bg-gradient-to-br from-gray-100 to-gray-200 border-gray-300'
                  }`}>
                    <span className={`font-bold text-xl ${
                      theme === 'dark' ? 'text-white' : 'text-gray-900'
                    }`}>
                      {user.prenom?.[0]?.toUpperCase()}
                    </span>
                  </div>
                  
                  {/* Online status */}
                  <div className={`absolute bottom-0 right-0 w-4 h-4 rounded-full border-2 shadow-lg ${
                    theme === 'dark' 
                      ? 'bg-green-400 border-gray-900 shadow-green-400/50' 
                      : 'bg-green-500 border-white shadow-green-500/50'
                  }`}></div>
                </div>
                
                <div className="flex-1">
                  <h3 className={`font-semibold text-lg ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    {user.prenom} {user.nom}
                  </h3>
                  <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                    {user.telephone}
                  </p>
                </div>
              </div>
            </div>

            {/* Menu items */}
            <div className="flex-1 overflow-y-auto p-4">
              <div className="space-y-2">
                {menuItems.map((item, index) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={index}
                      onClick={item.action}
                      className={`group w-full flex items-center space-x-4 p-4 rounded-2xl transition-all duration-200 hover:scale-[1.02] ${
                        theme === 'dark'
                          ? 'hover:bg-gray-800/50'
                          : 'hover:bg-gray-100/50'
                      }`}
                    >
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center border transition-colors ${getColorClasses(item.color)}`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      
                      <div className="flex-1 text-left">
                        <h4 className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                          {item.label}
                        </h4>
                        <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                          {item.description}
                        </p>
                      </div>
                      
                      <ChevronRight className={`w-5 h-5 transition-colors ${
                        theme === 'dark' ? 'text-gray-500 group-hover:text-gray-300' : 'text-gray-400 group-hover:text-gray-600'
                      }`} />
                    </button>
                  );
                })}
              </div>
              
              {/* Theme toggle */}
              <div className={`mt-6 p-4 rounded-2xl border ${
                theme === 'dark' ? 'border-gray-800/50' : 'border-gray-200/50'
              }`}>
                <button
                  onClick={toggleTheme}
                  disabled={isRefreshing}
                  className={`w-full flex items-center space-x-4 transition-colors ${
                    theme === 'dark' ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-900'
                  } ${isRefreshing ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center border ${
                    theme === 'dark' 
                      ? 'bg-gray-800 border-gray-700' 
                      : 'bg-gray-100 border-gray-300'
                  }`}>
                    {isRefreshing ? (
                      <div className="w-6 h-6 animate-spin rounded-full border-2 border-current border-t-transparent"></div>
                    ) : theme === 'dark' ? (
                      <Sun className="w-6 h-6 text-yellow-400" />
                    ) : (
                      <Moon className="w-6 h-6 text-gray-600" />
                    )}
                  </div>
                  
                  <div className="flex-1 text-left">
                    <h4 className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                      {theme === 'dark' ? 'Mode clair' : 'Mode sombre'}
                    </h4>
                    <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                      Changer le thème
                    </p>
                  </div>
                  
                  <ChevronRight className={`w-5 h-5 ${
                    theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                  }`} />
                </button>
              </div>
            </div>

            {/* Footer */}
            <div className={`p-4 border-t ${
              theme === 'dark' ? 'border-gray-800/50' : 'border-gray-200/50'
            }`}>
              <button
                onClick={handleLogout}
                className={`w-full flex items-center space-x-4 p-4 rounded-2xl transition-all duration-200 hover:scale-[1.02] ${
                  theme === 'dark'
                    ? 'bg-red-500/10 border-red-500/30 text-red-400 hover:bg-red-500/20'
                    : 'bg-red-100/50 border-red-200/50 text-red-600 hover:bg-red-200/70'
                }`}
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center border ${
                  theme === 'dark' 
                    ? 'bg-red-500/20 border-red-500/30' 
                    : 'bg-red-200/50 border-red-300/50'
                }`}>
                  <LogOut className="w-6 h-6" />
                </div>
                
                <div className="flex-1 text-left">
                  <h4 className="font-semibold">Déconnexion</h4>
                  <p className="text-sm opacity-80">Quitter votre session</p>
                </div>
                
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Logout confirmation modal */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className={`backdrop-blur-2xl border rounded-3xl p-6 max-w-sm w-full shadow-2xl ${
            theme === 'dark' 
              ? 'bg-gray-900/90 border-gray-700/50 shadow-black/40' 
              : 'bg-white/90 border-gray-200/50 shadow-gray-400/40'
          }`}>
            <div className="text-center">
              <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${
                theme === 'dark' ? 'bg-red-500/20' : 'bg-red-100/50'
              }`}>
                <LogOut className={`w-8 h-8 ${theme === 'dark' ? 'text-red-400' : 'text-red-600'}`} />
              </div>
              
              <h3 className={`text-xl font-bold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Déconnexion
              </h3>
              
              <p className={`mb-6 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                Êtes-vous sûr de vouloir vous déconnecter ?
              </p>
              
              <div className="space-y-3">
                <Button
                  variant="danger"
                  size="lg"
                  fullWidth
                  onClick={confirmLogout}
                  className="bg-red-500 hover:bg-red-600 text-white"
                >
                  Se déconnecter
                </Button>
                
                <Button
                  variant="ghost"
                  size="lg"
                  fullWidth
                  onClick={() => setShowLogoutConfirm(false)}
                  className={theme === 'dark' ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900'}
                >
                  Annuler
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export { WowMenu };

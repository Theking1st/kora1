'use client';

import { useState } from 'react';
import { 
  X, 
  User, 
  History, 
  CreditCard, 
  Settings, 
  HelpCircle, 
  ChevronLeft,
  Star,
  Phone,
  Shield,
  LogOut
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Card, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';

interface ClientMenuProps {
  isOpen: boolean;
  onClose: () => void;
  user: {
    nom: string;
    prenom: string;
    photo_profil_url: string | null;
    telephone: string;
  };
}

const ClientMenu = ({ isOpen, onClose, user }: ClientMenuProps) => {
  const router = useRouter();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const handleLogout = () => {
    setShowLogoutConfirm(true);
  };

  const confirmLogout = () => {
    router.push('/');
  };

  const menuItems = [
    {
      icon: <User className="w-5 h-5" />,
      label: 'Mon profil',
      description: 'Gérer mes informations',
      color: 'text-amber-400',
      hoverColor: 'bg-amber-400/20',
      action: () => {
        // Navigation vers profil
        console.log('Navigation vers profil');
        onClose();
      }
    },
    {
      icon: <History className="w-5 h-5" />,
      label: 'Historique',
      description: 'Voir mes courses',
      color: 'text-blue-400',
      hoverColor: 'bg-blue-400/20',
      action: () => {
        // Navigation vers historique
        console.log('Navigation vers historique');
        onClose();
      }
    },
    {
      icon: <CreditCard className="w-5 h-5" />,
      label: 'Paiements',
      description: 'Moyens de paiement',
      color: 'text-green-400',
      hoverColor: 'bg-green-400/20',
      action: () => {
        // Navigation vers paiements
        console.log('Navigation vers paiements');
        onClose();
      }
    },
    {
      icon: <Star className="w-5 h-5" />,
      label: 'Mes avis',
      description: 'Voir mes notations',
      color: 'text-purple-400',
      hoverColor: 'bg-purple-400/20',
      action: () => {
        // Navigation vers avis
        console.log('Navigation vers avis');
        onClose();
      }
    },
    {
      icon: <Phone className="w-5 h-5" />,
      label: 'Support',
      description: 'Aide et contact',
      color: 'text-cyan-400',
      hoverColor: 'bg-cyan-400/20',
      action: () => {
        // Navigation vers support
        console.log('Navigation vers support');
        onClose();
      }
    },
    {
      icon: <Settings className="w-5 h-5" />,
      label: 'Paramètres',
      description: 'Préférences',
      color: 'text-gray-400',
      hoverColor: 'bg-gray-400/20',
      action: () => {
        // Navigation vers paramètres
        console.log('Navigation vers paramètres');
        onClose();
      }
    },
    {
      icon: <HelpCircle className="w-5 h-5" />,
      label: 'Aide',
      description: 'FAQ et tutoriels',
      color: 'text-orange-400',
      hoverColor: 'bg-orange-400/20',
      action: () => {
        // Navigation vers aide
        console.log('Navigation vers aide');
        onClose();
      }
    }
  ];

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div 
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
        onClick={onClose}
      />

      {/* Menu latéral */}
      <div className="fixed inset-y-0 left-0 z-50 w-80">
        <Card variant="glass" className="h-full border-amber-500/30">
          <CardContent className="p-0 h-full flex flex-col">
            {/* Header */}
            <div className="p-6 border-b border-white/20">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-white">Menu</h2>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onClose}
                  className="text-gray-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>

              {/* Profil utilisateur */}
              <div className="flex items-center space-x-4 p-4 bg-white/5 rounded-xl">
                <div className="relative">
                  <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-amber-600 rounded-full flex items-center justify-center shadow-lg">
                    <span className="text-black font-bold text-lg">
                      {user.prenom?.[0]?.toUpperCase()}
                    </span>
                  </div>
                  {/* Status indicator */}
                  <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 rounded-full border-2 border-black"></div>
                </div>
                
                <div className="flex-1">
                  <p className="text-white font-medium">
                    {user.prenom} {user.nom}
                  </p>
                  <p className="text-gray-400 text-sm">{user.telephone}</p>
                </div>
              </div>
            </div>

            {/* Menu items */}
            <div className="flex-1 overflow-y-auto p-4">
              <div className="space-y-2">
                {menuItems.map((item, index) => (
                  <button
                    key={index}
                    onClick={item.action}
                    className={`w-full flex items-center space-x-4 p-4 rounded-xl transition-all duration-300 hover:scale-[1.02] ${item.hoverColor}`}
                  >
                    <div className={`w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center ${item.color}`}>
                      {item.icon}
                    </div>
                    <div className="flex-1 text-left">
                      <p className="text-white font-medium">{item.label}</p>
                      <p className="text-gray-400 text-sm">{item.description}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-white/20">
              {/* Logout button */}
              {!showLogoutConfirm ? (
                <Button
                  variant="ghost"
                  size="lg"
                  fullWidth
                  onClick={handleLogout}
                  className="text-red-400 hover:bg-red-400/20 hover:text-red-300"
                  icon={<LogOut className="w-5 h-5" />}
                >
                  Déconnexion
                </Button>
              ) : (
                <div className="space-y-3">
                  <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4">
                    <div className="flex items-center space-x-3 text-red-400">
                      <Shield className="w-5 h-5" />
                      <div>
                        <p className="font-medium">Confirmer la déconnexion ?</p>
                        <p className="text-sm opacity-75">Vous devrez vous reconnecter</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex space-x-3">
                    <Button
                      variant="ghost"
                      size="lg"
                      fullWidth
                      onClick={() => setShowLogoutConfirm(false)}
                      className="text-gray-400 hover:text-white"
                    >
                      Annuler
                    </Button>
                    <Button
                      variant="danger"
                      size="lg"
                      fullWidth
                      onClick={confirmLogout}
                      icon={<LogOut className="w-5 h-5" />}
                    >
                      Se déconnecter
                    </Button>
                  </div>
                </div>
              )}

              {/* App version */}
              <div className="text-center pt-4 border-t border-white/20">
                <p className="text-gray-500 text-xs">KoraGO v1.0.0</p>
                <p className="text-gray-600 text-xs">© 2026 Kora</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Logout confirmation modal */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <Card variant="glass" className="w-full max-w-sm border-red-500/30">
            <CardContent className="p-6">
              <div className="text-center">
                <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <LogOut className="w-8 h-8 text-red-400" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">
                  Déconnexion
                </h3>
                <p className="text-gray-300 mb-6">
                  Êtes-vous sûr de vouloir vous déconnecter ?
                </p>
                <div className="flex space-x-3">
                  <Button
                    variant="ghost"
                    size="lg"
                    fullWidth
                    onClick={() => setShowLogoutConfirm(false)}
                    className="text-gray-400 hover:text-white"
                  >
                    Annuler
                  </Button>
                  <Button
                    variant="danger"
                    size="lg"
                    fullWidth
                    onClick={confirmLogout}
                    icon={<LogOut className="w-5 h-5" />}
                  >
                    Se déconnecter
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </>
  );
};

export { ClientMenu };

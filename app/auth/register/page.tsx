'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '../../../components/ui/Button';
import { useTheme } from '../../../hooks/useTheme';

type UserRole = 'client' | 'chauffeur' | 'admin';

export default function RegisterPage() {
  const router = useRouter();
  const { theme } = useTheme();
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const roles = [
    {
      type: 'client' as UserRole,
      title: 'Client',
      description: 'Réservez vos courses VTC en quelques clics',
      icon: '👤',
      color: 'blue'
    },
    {
      type: 'chauffeur' as UserRole,
      title: 'Chauffeur',
      description: 'Rejoignez notre équipe de chauffeurs VTC',
      icon: '🚗',
      color: 'green'
    },
    {
      type: 'admin' as UserRole,
      title: 'Administrateur',
      description: 'Gérez la plateforme KoraGo',
      icon: '⚙️',
      color: 'purple'
    }
  ];

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
  };

  const handleBack = () => {
    setSelectedRole(null);
  };

  if (selectedRole) {
    // Rediriger vers le formulaire spécifique
    const formPath = `/auth/register/${selectedRole}`;
    return (
      <div className={`min-h-screen ${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'} flex items-center justify-center p-4`}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className={`text-lg ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
            Chargement du formulaire {selectedRole}...
          </p>
          <script>
            {`window.location.href = "${formPath}"`}
          </script>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'} flex items-center justify-center p-4`}>
      <div className="max-w-4xl w-full">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className={`text-4xl font-bold mb-4 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            Rejoignez KoraGo
          </h1>
          <p className={`text-xl ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
            Choisissez votre type de compte pour commencer
          </p>
        </div>

        {/* Rôles Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          {roles.map((role) => (
            <div
              key={role.type}
              onClick={() => handleRoleSelect(role.type)}
              className={`relative p-8 rounded-2xl border-2 cursor-pointer transition-all duration-300 hover:scale-105 ${
                theme === 'dark'
                  ? 'bg-gray-800 border-gray-700 hover:border-blue-500'
                  : 'bg-white border-gray-200 hover:border-blue-500'
              }`}
            >
              {/* Icon */}
              <div className="text-6xl mb-4 text-center">{role.icon}</div>
              
              {/* Title */}
              <h3 className={`text-2xl font-bold text-center mb-3 ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>
                {role.title}
              </h3>
              
              {/* Description */}
              <p className={`text-center mb-6 ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
              }`}>
                {role.description}
              </p>
              
              {/* Button */}
              <Button
                className="w-full"
                variant={role.color === 'blue' ? 'primary' : role.color === 'green' ? 'primary' : 'primary'}
              >
                S'inscrire comme {role.title}
              </Button>
            </div>
          ))}
        </div>

        {/* Login Link */}
        <div className="text-center">
          <p className={`${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
            Vous avez déjà un compte ?{' '}
            <button
              onClick={() => router.push('/auth/login')}
              className="text-blue-600 hover:text-blue-700 font-semibold"
            >
              Connectez-vous
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}

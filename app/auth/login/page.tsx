'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { UserRole } from '../../../types';
import { ArrowLeft, Eye, EyeOff, Phone, Lock, User, Car, Shield } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [role, setRole] = useState<UserRole>('client');
  const [telephone, setTelephone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const roleParam = searchParams.get('role') as UserRole;
    if (roleParam && ['client', 'chauffeur', 'admin'].includes(roleParam)) {
      setRole(roleParam);
    }
  }, [searchParams]);

  const getRoleInfo = () => {
    switch (role) {
      case 'client':
        return {
          icon: User,
          color: 'from-yellow-400 to-yellow-600',
          bgColor: 'bg-yellow-50',
          borderColor: 'border-yellow-200',
          title: 'Connexion Client',
          subtitle: 'Accédez à votre espace KoraGO'
        };
      case 'chauffeur':
        return {
          icon: Car,
          color: 'from-green-400 to-green-600',
          bgColor: 'bg-green-50',
          borderColor: 'border-green-200',
          title: 'Connexion Chauffeur',
          subtitle: 'Gérez vos courses et vos revenus'
        };
      case 'admin':
        return {
          icon: Shield,
          color: 'from-purple-400 to-purple-600',
          bgColor: 'bg-purple-50',
          borderColor: 'border-purple-200',
          title: 'Connexion Admin',
          subtitle: 'Panneau d\'administration'
        };
    }
  };

  const roleInfo = getRoleInfo();
  const Icon = roleInfo.icon;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    // Validation basique
    if (!telephone || !password) {
      setError('Veuillez remplir tous les champs');
      setIsLoading(false);
      return;
    }

    try {
      // Console logs pour debugging
      console.log('🔍 Tentative de connexion...');
      console.log('📞 Téléphone:', telephone.replace(/\s/g, ''));
      console.log('🔑 Mot de passe:', password ? '***' : 'vide');
      console.log('👤 Rôle:', role);
      
      // Choisir l'URL selon le rôle pour éviter les conflits
      const apiUrl = role === 'admin' ? '/api/auth/login/admin' : '/api/auth/login';
      console.log('🌐 URL API:', apiUrl);
      console.log('🎯 URL forcée:', apiUrl);
      
      // Appel API pour la connexion
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          telephone: telephone.replace(/\s/g, ''),
          password,
          role
        }),
      });

      console.log('📡 Status réponse:', response.status);
      console.log('📡 URL appelée:', response.url);
      
      const data = await response.json();
      console.log('📦 Données reçues:', data);

      if (response.ok && data.success) {
        // Vérification spéciale pour les chauffeurs
        if (role === 'chauffeur') {
          // Vérifier le statut du chauffeur
          const statusResponse = await fetch('/api/chauffeur/status', {
            headers: {
              'Authorization': `Bearer ${data.token}`
            }
          });
          
          const statusData = await statusResponse.json();
          
          if (statusData.success) {
            const chauffeurVerified = statusData.verified;
            
            if (!chauffeurVerified) {
              // Rediriger vers la page d'attente
              router.push('/chauffeur/en-attente');
              return;
            }
            // Si verified = true, continuer normalement vers le dashboard
          } else {
            // En cas d'erreur de vérification de statut, bloquer par sécurité
            setError('Impossible de vérifier votre statut. Contactez le support.');
            return;
          }
        }

        // Stocker le token et les infos utilisateur
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));

        // Redirection selon le rôle
        switch (role) {
          case 'client':
            router.push('/client/dashboard');
            break;
          case 'chauffeur':
            router.push('/chauffeur/dashboard');
            break;
          case 'admin':
            router.push('/admin/dashboard');
            break;
        }
      } else {
        console.log('❌ Erreur réponse API:', response.status);
        console.log('❌ Message erreur:', data.error);
        setError(data.error || 'Identifiants incorrects');
      }
    } catch (err: any) {
      console.error('💥 Erreur complète:', err);
      console.error('💥 Message:', err.message);
      console.error('💥 Stack:', err.stack);
      setError('Erreur de connexion. Veuillez réessayer.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    router.push('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-yellow-900 relative overflow-hidden">
      {/* Effet de flou et dégradé en arrière-plan */}
      <div className="absolute inset-0 bg-black/20 backdrop-blur-sm"></div>
      
      {/* Particules décoratives */}
      <div className="absolute inset-0">
        <div className="absolute top-20 left-20 w-72 h-72 bg-yellow-400/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-yellow-300/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
      </div>

      {/* Contenu principal */}
      <div className="relative z-10 flex flex-col min-h-screen">
        {/* Header */}
        <div className="p-6">
          <button
            onClick={handleBack}
            className="flex items-center space-x-2 text-white/80 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Retour</span>
          </button>
        </div>

        {/* Formulaire */}
        <div className="flex-1 flex items-center justify-center px-6 pb-12">
          <div className="w-full max-w-md">
            {/* Logo et titre */}
            <div className="text-center mb-8">
              <div className={`w-20 h-20 mx-auto bg-gradient-to-br ${roleInfo.color} rounded-3xl flex items-center justify-center shadow-2xl mb-6`}>
                <Icon className="w-10 h-10 text-white" />
              </div>
              <h1 className="text-3xl font-bold text-white mb-2">
                {roleInfo.title}
              </h1>
              <p className="text-gray-300">
                {roleInfo.subtitle}
              </p>
            </div>

            {/* Formulaire de connexion */}
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Champ téléphone */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Numéro de téléphone
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Phone className="w-5 h-5 text-gray-400" />
                  </div>
                  <input
                    type="tel"
                    value={telephone}
                    onChange={(e) => setTelephone(e.target.value)}
                    placeholder="+225 07 89 45 61 23"
                    className={`w-full pl-12 pr-4 py-4 bg-white/10 backdrop-blur-md border ${roleInfo.borderColor} rounded-2xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-transparent transition-all duration-300`}
                    disabled={isLoading}
                  />
                </div>
              </div>

              {/* Champ mot de passe */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Mot de passe
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Lock className="w-5 h-5 text-gray-400" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className={`w-full pl-12 pr-12 py-4 bg-white/10 backdrop-blur-md border ${roleInfo.borderColor} rounded-2xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-transparent transition-all duration-300`}
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-4 flex items-center"
                    disabled={isLoading}
                  >
                    {showPassword ? (
                      <EyeOff className="w-5 h-5 text-gray-400 hover:text-gray-300 transition-colors" />
                    ) : (
                      <Eye className="w-5 h-5 text-gray-400 hover:text-gray-300 transition-colors" />
                    )}
                  </button>
                </div>
              </div>

              {/* Message d'erreur */}
              {error && (
                <div className="p-4 bg-red-500/20 border border-red-500/50 rounded-xl">
                  <p className="text-red-300 text-sm">{error}</p>
                </div>
              )}

              {/* Bouton de connexion */}
              <button
                type="submit"
                disabled={isLoading}
                className={`w-full py-4 bg-gradient-to-r ${roleInfo.color} text-white font-semibold rounded-2xl hover:shadow-lg transform hover:scale-[1.02] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none`}
              >
                {isLoading ? (
                  <div className="flex items-center justify-center space-x-2">
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Connexion en cours...</span>
                  </div>
                ) : (
                  'Se connecter'
                )}
              </button>
            </form>

            {/* Liens additionnels */}
            <div className="mt-8 text-center">
              <div className="space-y-3">
                <button
                  className="text-gray-300 hover:text-white transition-colors text-sm"
                  disabled={isLoading}
                >
                  Mot de passe oublié ?
                </button>
                {role === 'chauffeur' && (
                  <div>
                    <p className="text-gray-400 text-sm mb-2">
                      Vous n'avez pas de compte ?
                    </p>
                    <button
                      className="text-green-400 hover:text-green-300 transition-colors text-sm font-medium"
                      disabled={isLoading}
                    >
                      Devenir chauffeur Kora
                    </button>
                  </div>
                )}
                {role === 'client' && (
                  <div>
                    <p className="text-gray-400 text-sm mb-2">
                      Nouveau sur Kora ?
                    </p>
                    <button
                      className="text-yellow-400 hover:text-yellow-300 transition-colors text-sm font-medium"
                      disabled={isLoading}
                    >
                      Créer un compte
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Infos de démo */}
            <div className="mt-8 p-4 bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl">
              <p className="text-gray-400 text-xs text-center mb-2">
                Comptes de démo :
              </p>
              <div className="space-y-1 text-xs">
                <p className="text-gray-500">Client: +2250789456123 / client123</p>
                <p className="text-gray-500">Chauffeur: +2250789456124 / chauffeur123</p>
                <p className="text-gray-500">Admin: +2250789456125 / admin123</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

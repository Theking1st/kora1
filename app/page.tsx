'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { UserRole } from '../types/index';
import { User, Car, Shield, ArrowRight, Sparkles, Zap, ShieldCheck, Users, TrendingUp, MapPin } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card, CardContent } from '../components/ui/Card';
import KoraChatbot from '../components/chat/KoraChatbot';

interface HomeStats {
  users: {
    by_role: Array<{ role: string; count: number; verified: boolean }>;
    total: number;
  };
  chauffeurs: {
    total_chauffeurs: number;
    verified_chauffeurs: number;
    pending_chauffeurs: number;
    avg_note: number;
  };
  courses: {
    total_courses: number;
    completed_courses: number;
    active_courses: number;
    today_courses: number;
  };
  recent_users: Array<{ nom: string; prenom: string; role: string; created_at: string; verified: boolean }>;
  vehicules: Array<{ type: string; count: number }>;
  last_updated: string;
}

export default function Home() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [stats, setStats] = useState<HomeStats | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);

  // Charger les statistiques depuis la base de données
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch('/api/home/stats');
        const data = await response.json();
        if (data.success) {
          setStats(data.data);
        }
      } catch (error) {
        console.error('Erreur chargement statistiques:', error);
      } finally {
        setStatsLoading(false);
      }
    };

    fetchStats();
  }, []);

  const handleRoleSelection = async (role: UserRole) => {
    setIsLoading(true);
    await new Promise(resolve => setTimeout(resolve, 300));
    // Rediriger vers la page de connexion spécifique au rôle
    router.push(`/auth/login/${role}`);
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-black">
      {/* Background sophistiqué */}
      <div className="absolute inset-0">
        {/* Gradient principal */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-black to-amber-900/20"></div>
        
        {/* Overlay de texture */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_50%,rgba(251,191,36,0.1),transparent_50%)]"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_80%,rgba(251,191,36,0.05),transparent_50%)]"></div>
        
        {/* Particules animées */}
        <div className="absolute top-0 left-0 w-full h-full">
          <div className="absolute top-20 left-20 w-96 h-96 bg-amber-400/10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-20 right-20 w-[500px] h-[500px] bg-yellow-300/5 rounded-full blur-3xl animate-pulse delay-1000"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-amber-400/5 rounded-full blur-3xl animate-pulse delay-500"></div>
        </div>
        
        {/* Grid subtil */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:50px_50px]"></div>
      </div>

      {/* Contenu principal */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-6 py-12">
        {/* Logo et titre avec animation */}
        <div className="text-center mb-12">
          <div className="mb-8 relative">
            {/* Effet de glow */}
            <div className="absolute inset-0 bg-amber-400/20 rounded-3xl blur-xl animate-pulse"></div>
            <div className="relative w-32 h-32 mx-auto bg-gradient-to-br from-amber-400 via-amber-500 to-amber-600 rounded-3xl flex items-center justify-center shadow-2xl transform hover:scale-105 transition-all duration-500 hover:shadow-amber-500/25">
              <span className="text-5xl font-black text-black tracking-tighter">K</span>
              {/* Sparkle effect */}
              <Sparkles className="absolute -top-2 -right-2 w-6 h-6 text-amber-300 animate-pulse" />
            </div>
          </div>
          
          <div className="space-y-4">
            <h1 className="text-6xl md:text-7xl font-black text-white mb-2 tracking-tight">
              KORA
            </h1>
            <div className="flex items-center justify-center space-x-2">
              <div className="w-12 h-px bg-amber-400"></div>
              <p className="text-xl md:text-2xl text-amber-300 font-light tracking-wider">
                VTC Douala - La mobilité intelligente
              </p>
              <div className="w-12 h-px bg-amber-400"></div>
            </div>
          </div>
        </div>

        {/* Statistiques dynamiques */}
        {!statsLoading && stats && (
          <div className="w-full max-w-6xl mb-12">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                <div className="flex items-center justify-between mb-2">
                  <Users className="w-5 h-5 text-amber-400" />
                  <span className="text-xs text-amber-400">+12%</span>
                </div>
                <div className="text-2xl font-bold text-white">{stats.users.total}</div>
                <div className="text-xs text-gray-300">Utilisateurs</div>
              </div>
              
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                <div className="flex items-center justify-between mb-2">
                  <Car className="w-5 h-5 text-emerald-400" />
                  <span className="text-xs text-emerald-400">{stats.chauffeurs.verified_chauffeurs}</span>
                </div>
                <div className="text-2xl font-bold text-white">{stats.chauffeurs.total_chauffeurs}</div>
                <div className="text-xs text-gray-300">Chauffeurs</div>
              </div>
              
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                <div className="flex items-center justify-between mb-2">
                  <MapPin className="w-5 h-5 text-blue-400" />
                  <span className="text-xs text-blue-400">{stats.courses.today_courses}</span>
                </div>
                <div className="text-2xl font-bold text-white">{stats.courses.total_courses}</div>
                <div className="text-xs text-gray-300">Courses</div>
              </div>
              
              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
                <div className="flex items-center justify-between mb-2">
                  <TrendingUp className="w-5 h-5 text-purple-400" />
                  <span className="text-xs text-purple-400">{stats.chauffeurs.avg_note.toFixed(1)}</span>
                </div>
                <div className="text-2xl font-bold text-white">4.8</div>
                <div className="text-xs text-gray-300">Note moyenne</div>
              </div>
            </div>
          </div>
        )}

        {/* Cartes de sélection de rôle */}
        <div className="w-full max-w-6xl grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {/* Carte Client */}
          <Card 
            variant="glass" 
            className="group cursor-pointer border-amber-500/30 hover:border-amber-400/60 transform hover:scale-105 transition-all duration-500 hover:shadow-amber-500/20"
            onClick={() => handleRoleSelection('client')}
          >
            <CardContent className="p-8">
              <div className="flex flex-col h-full">
                <div className="w-16 h-16 bg-gradient-to-br from-amber-400 to-amber-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                  <User className="w-8 h-8 text-black" />
                </div>
                
                <h3 className="text-2xl font-bold text-white mb-3">
                  Je suis un Client
                </h3>
                <p className="text-gray-300 mb-6 leading-relaxed flex-1">
                  Réservez vos trajets en toute simplicité et suivez vos chauffeurs en temps réel
                </p>
                
                <div className="flex items-center text-amber-400 group-hover:text-amber-300 transition-colors">
                  <Zap className="w-4 h-4 mr-2" />
                  <span className="font-medium">Se connecter</span>
                  <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform duration-300" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Carte Chauffeur */}
          <Card 
            variant="glass" 
            className="group cursor-pointer border-emerald-500/30 hover:border-emerald-400/60 transform hover:scale-105 transition-all duration-500 hover:shadow-emerald-500/20"
            onClick={() => handleRoleSelection('chauffeur')}
          >
            <CardContent className="p-8">
              <div className="flex flex-col h-full">
                <div className="w-16 h-16 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                  <Car className="w-8 h-8 text-white" />
                </div>
                
                <h3 className="text-2xl font-bold text-white mb-3">
                  Je suis un Chauffeur
                </h3>
                <p className="text-gray-300 mb-6 leading-relaxed flex-1">
                  Rejoignez notre réseau et augmentez vos revenus en toute flexibilité
                </p>
                
                <div className="flex items-center text-emerald-400 group-hover:text-emerald-300 transition-colors">
                  <Zap className="w-4 h-4 mr-2" />
                  <span className="font-medium">Se connecter</span>
                  <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform duration-300" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Carte Admin */}
          <Card 
            variant="glass" 
            className="group cursor-pointer border-purple-500/30 hover:border-purple-400/60 transform hover:scale-105 transition-all duration-500 hover:shadow-purple-500/20"
            onClick={() => handleRoleSelection('admin')}
          >
            <CardContent className="p-8">
              <div className="flex flex-col h-full">
                <div className="w-16 h-16 bg-gradient-to-br from-purple-400 to-purple-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                  <ShieldCheck className="w-8 h-8 text-white" />
                </div>
                
                <h3 className="text-2xl font-bold text-white mb-3">
                  Gestion Admin
                </h3>
                <p className="text-gray-300 mb-6 leading-relaxed flex-1">
                  Accédez au panneau d'administration pour gérer la plateforme
                </p>
                
                <div className="flex items-center text-purple-400 group-hover:text-purple-300 transition-colors">
                  <Zap className="w-4 h-4 mr-2" />
                  <span className="font-medium">Se connecter</span>
                  <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform duration-300" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Footer premium */}
        <div className="text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <div className="w-8 h-px bg-amber-400/50"></div>
            <Sparkles className="w-4 h-4 text-amber-400/50" />
            <div className="w-8 h-px bg-amber-400/50"></div>
          </div>
          <p className="text-gray-400 text-sm mb-2">
            © 2026 KoraGo - VTC Douala - Tous droits réservés
          </p>
          <div className="flex items-center justify-center space-x-6 text-xs text-gray-500">
            <span className="hover:text-amber-400 transition-colors cursor-pointer">Confidentialité</span>
            <span className="text-amber-400/30">•</span>
            <span className="hover:text-amber-400 transition-colors cursor-pointer">Conditions</span>
            <span className="text-amber-400/30">•</span>
            <span className="hover:text-amber-400 transition-colors cursor-pointer">Support</span>
          </div>
          {stats && (
            <p className="text-xs text-gray-600 mt-2">
              Dernière mise à jour: {new Date(stats.last_updated).toLocaleTimeString()}
            </p>
          )}
        </div>
      </div>

      {/* Loading overlay premium */}
      {isLoading && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="text-center">
            <div className="relative">
              <div className="w-16 h-16 border-4 border-amber-400/20 border-t-amber-400 rounded-full animate-spin"></div>
              <div className="absolute inset-0 w-16 h-16 border-4 border-transparent border-t-amber-400/30 rounded-full animate-spin" style={{ animationDelay: '0.15s' }}></div>
            </div>
            <p className="text-amber-300 mt-4 font-medium">Chargement...</p>
          </div>
        </div>
      )}
      
      {/* Chatbot KORA */}
      <KoraChatbot />
    </div>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sparkles, 
  Zap, 
  Shield, 
  Crown, 
  Diamond,
  Star,
  Trophy,
  Flame,
  ChevronRight,
  ArrowUp,
  TrendingUp,
  X
} from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';

interface WowResponsiveLayoutProps {
  isVisible: boolean;
  onClose: () => void;
}

const WowResponsiveLayout = ({ isVisible, onClose }: WowResponsiveLayoutProps) => {
  const { theme } = useTheme();
  const [currentFeature, setCurrentFeature] = useState(0);
  const [sparkles, setSparkles] = useState<{ id: number; x: number; y: number }[]>([]);
  const [screenSize, setScreenSize] = useState<'mobile' | 'tablet' | 'desktop'>('desktop');

  const premiumFeatures = [
    {
      icon: Crown,
      title: "Experience VIP",
      description: "Service exclusif et prioritaire",
      color: "yellow",
      stats: "99.9%",
      label: "Satisfaction"
    },
    {
      icon: Shield,
      title: "Sécurité Maximale",
      description: "Protection garantie à chaque course",
      color: "blue",
      stats: "24/7",
      label: "Support"
    },
    {
      icon: Zap,
      title: "Ultra Rapide",
      description: "Arrivée en moins de 3 minutes",
      color: "purple",
      stats: "2.8min",
      label: "Moyenne"
    },
    {
      icon: Diamond,
      title: "Qualité Premium",
      description: "Véhicules haut de gamme",
      color: "cyan",
      stats: "5★",
      label: "Confort"
    }
  ];

  // Détection de la taille d'écran
  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      if (width < 768) {
        setScreenSize('mobile');
      } else if (width < 1024) {
        setScreenSize('tablet');
      } else {
        setScreenSize('desktop');
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (!isVisible) return;

    const interval = setInterval(() => {
      setCurrentFeature((prev) => (prev + 1) % premiumFeatures.length);
    }, 3000);

    return () => clearInterval(interval);
  }, [isVisible]);

  useEffect(() => {
    if (!isVisible) return;

    const generateSparkle = () => {
      const newSparkle = {
        id: Date.now() + Math.random(),
        x: Math.random() * 100,
        y: Math.random() * 100
      };
      setSparkles(prev => [...prev, newSparkle]);
      
      setTimeout(() => {
        setSparkles(prev => prev.filter(s => s.id !== newSparkle.id));
      }, 2000);
    };

    const sparkleInterval = setInterval(generateSparkle, 300);
    return () => clearInterval(sparkleInterval);
  }, [isVisible]);

  const getColorClasses = (color: string) => {
    const colors = {
      yellow: theme === 'dark' 
        ? 'from-yellow-400 to-yellow-500 text-yellow-400' 
        : 'from-yellow-500 to-yellow-600 text-yellow-600',
      blue: theme === 'dark' 
        ? 'from-blue-400 to-blue-500 text-blue-400' 
        : 'from-blue-500 to-blue-600 text-blue-600',
      purple: theme === 'dark' 
        ? 'from-purple-400 to-purple-500 text-purple-400' 
        : 'from-purple-500 to-purple-600 text-purple-600',
      cyan: theme === 'dark' 
        ? 'from-cyan-400 to-cyan-500 text-cyan-400' 
        : 'from-cyan-500 to-cyan-600 text-cyan-600'
    };
    return colors[color as keyof typeof colors] || colors.yellow;
  };

  // Classes responsive selon la taille d'écran
  const getResponsiveClasses = () => {
    switch (screenSize) {
      case 'mobile':
        return {
          container: 'p-4',
          title: 'text-3xl',
          subtitle: 'text-lg',
          crown: 'w-16 h-16',
          crownIcon: 'w-8 h-8',
          featureCard: 'p-4',
          featureIcon: 'w-12 h-12',
          featureIconSize: 'w-6 h-6',
          statsGrid: 'grid-cols-1 gap-4',
          statsCard: 'p-4',
          statsIcon: 'w-6 h-6',
          statsValue: 'text-xl',
          ctaButton: 'px-6 py-3 text-base',
          spacing: 'space-y-6'
        };
      case 'tablet':
        return {
          container: 'p-6',
          title: 'text-4xl',
          subtitle: 'text-xl',
          crown: 'w-24 h-24',
          crownIcon: 'w-12 h-12',
          featureCard: 'p-6',
          featureIcon: 'w-16 h-16',
          featureIconSize: 'w-8 h-8',
          statsGrid: 'grid-cols-2 gap-6',
          statsCard: 'p-6',
          statsIcon: 'w-8 h-8',
          statsValue: 'text-2xl',
          ctaButton: 'px-8 py-4 text-lg',
          spacing: 'space-y-8'
        };
      case 'desktop':
      default:
        return {
          container: 'p-6',
          title: 'text-6xl',
          subtitle: 'text-2xl',
          crown: 'w-32 h-32',
          crownIcon: 'w-16 h-16',
          featureCard: 'p-8',
          featureIcon: 'w-20 h-20',
          featureIconSize: 'w-10 h-10',
          statsGrid: 'grid-cols-3 gap-6',
          statsCard: 'p-6',
          statsIcon: 'w-8 h-8',
          statsValue: 'text-2xl',
          ctaButton: 'px-12 py-4 text-lg',
          spacing: 'space-y-12'
        };
    }
  };

  const responsive = getResponsiveClasses();

  if (!isVisible) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 pointer-events-auto overflow-y-auto"
      >
        {/* Background premium responsive */}
        <div className={`min-h-screen ${
          theme === 'dark' 
            ? 'bg-gradient-to-br from-gray-950 via-gray-900 to-black' 
            : 'bg-gradient-to-br from-gray-50 via-white to-gray-100'
        }`}>
          {/* Animated gradient overlay */}
          <motion.div
            className="absolute inset-0 opacity-30"
            animate={{
              background: [
                'radial-gradient(circle at 20% 50%, rgba(251, 191, 36, 0.3) 0%, transparent 50%)',
                'radial-gradient(circle at 80% 50%, rgba(59, 130, 246, 0.3) 0%, transparent 50%)',
                'radial-gradient(circle at 50% 20%, rgba(168, 85, 247, 0.3) 0%, transparent 50%)',
                'radial-gradient(circle at 20% 50%, rgba(251, 191, 36, 0.3) 0%, transparent 50%)'
              ]
            }}
            transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
          />
          
          {/* Sparkles effect */}
          {sparkles.map((sparkle) => (
            <motion.div
              key={sparkle.id}
              className="absolute w-1 h-1"
              style={{ left: `${sparkle.x}%`, top: `${sparkle.y}%` }}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: [0, 1, 0], opacity: [0, 1, 0] }}
              transition={{ duration: 2, ease: "easeOut" }}
            >
              <Sparkles className={`w-2 h-2 ${theme === 'dark' ? 'text-yellow-400' : 'text-yellow-500'}`} />
            </motion.div>
          ))}

          {/* Premium content responsive */}
          <div className={`relative min-h-screen flex flex-col items-center justify-center ${responsive.container} ${responsive.spacing}`}>
            {/* Close button for mobile */}
            {screenSize === 'mobile' && (
              <motion.button
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                onClick={onClose}
                className={`absolute top-4 right-4 w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                  theme === 'dark' 
                    ? 'bg-gray-800/50 text-gray-400 hover:text-white hover:bg-gray-700/50' 
                    : 'bg-gray-200/50 text-gray-600 hover:text-gray-900 hover:bg-gray-300/50'
                }`}
              >
                <X className="w-5 h-5" />
              </motion.button>
            )}

            {/* Floating premium badge responsive */}
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", damping: 20, stiffness: 300 }}
              className="mb-8"
            >
              <div className={`${responsive.crown} rounded-full flex items-center justify-center shadow-2xl ${
                theme === 'dark' 
                  ? 'bg-gradient-to-br from-yellow-400 to-yellow-500 shadow-yellow-500/50' 
                  : 'bg-gradient-to-br from-yellow-500 to-yellow-600 shadow-yellow-600/50'
              }`}>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                >
                  <Crown className={`${responsive.crownIcon} text-black`} />
                </motion.div>
              </div>
            </motion.div>

            {/* Premium title responsive */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-center mb-12"
            >
              <h1 className={`font-black mb-4 bg-gradient-to-r ${getColorClasses('yellow')} bg-clip-text text-transparent ${responsive.title}`}>
                KORA PREMIUM
              </h1>
              <p className={`font-light ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'} ${responsive.subtitle}`}>
                L'expérience de mobilité ultime
              </p>
            </motion.div>

            {/* Animated features carousel responsive */}
            <div className={`w-full max-w-4xl mb-12 ${screenSize === 'mobile' ? 'px-2' : ''}`}>
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentFeature}
                  initial={{ opacity: 0, x: 100 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -100 }}
                  transition={{ duration: 0.5 }}
                  className={`backdrop-blur-2xl border-2 rounded-3xl shadow-2xl ${
                    theme === 'dark' 
                      ? 'bg-gray-900/80 border-gray-700/50 shadow-black/40' 
                      : 'bg-white/80 border-gray-200/50 shadow-gray-400/40'
                  } ${responsive.featureCard}`}
                >
                  <div className={`flex ${screenSize === 'mobile' ? 'flex-col space-y-4' : 'items-center space-x-6'}`}>
                    <div className={`${responsive.featureIcon} rounded-2xl flex items-center justify-center bg-gradient-to-br ${getColorClasses(premiumFeatures[currentFeature].color)}`}>
                      {React.createElement(premiumFeatures[currentFeature].icon, { 
                        className: `${responsive.featureIconSize} text-white` 
                      })}
                    </div>
                    
                    <div className={`flex-1 ${screenSize === 'mobile' ? 'text-center' : ''}`}>
                      <h3 className={`font-bold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'} ${
                        screenSize === 'mobile' ? 'text-lg' : screenSize === 'tablet' ? 'text-xl' : 'text-2xl'
                      }`}>
                        {premiumFeatures[currentFeature].title}
                      </h3>
                      <p className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'} ${
                        screenSize === 'mobile' ? 'text-sm' : 'text-lg'
                      }`}>
                        {premiumFeatures[currentFeature].description}
                      </p>
                    </div>
                    
                    <div className={`text-center ${screenSize === 'mobile' ? '' : ''}`}>
                      <div className={`font-black bg-gradient-to-r ${getColorClasses(premiumFeatures[currentFeature].color)} bg-clip-text text-transparent ${
                        screenSize === 'mobile' ? 'text-2xl' : 'text-4xl'
                      }`}>
                        {premiumFeatures[currentFeature].stats}
                      </div>
                      <div className={`text-sm ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>
                        {premiumFeatures[currentFeature].label}
                      </div>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Feature indicators */}
              <div className="flex justify-center space-x-2 mt-6">
                {premiumFeatures.map((_, index) => (
                  <motion.button
                    key={index}
                    onClick={() => setCurrentFeature(index)}
                    className={`w-3 h-3 rounded-full transition-all duration-300 ${
                      index === currentFeature
                        ? 'w-8 bg-gradient-to-r from-yellow-400 to-yellow-500'
                        : theme === 'dark' ? 'bg-gray-700' : 'bg-gray-300'
                    }`}
                    whileHover={{ scale: 1.2 }}
                    whileTap={{ scale: 0.8 }}
                  />
                ))}
              </div>
            </div>

            {/* Premium stats grid responsive */}
            <div className={`w-full ${responsive.statsGrid} mb-12`}>
              {[
                { icon: Trophy, value: "50K+", label: "Courses/jour", color: "yellow" },
                { icon: Star, value: "4.9★", label: "Note moyenne", color: "blue" },
                { icon: TrendingUp, value: "+200%", label: "Croissance", color: "green" }
              ].map((stat, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 + index * 0.1 }}
                  className={`backdrop-blur-sm border rounded-2xl text-center ${
                    theme === 'dark' 
                      ? 'bg-gray-800/50 border-gray-700/50' 
                      : 'bg-white/50 border-gray-200/50'
                  } ${responsive.statsCard}`}
                >
                  <stat.icon className={`${responsive.statsIcon} mx-auto mb-3 bg-gradient-to-r ${getColorClasses(stat.color)} bg-clip-text text-transparent`} />
                  <div className={`${responsive.statsValue} font-black mb-1 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    {stat.value}
                  </div>
                  <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                    {stat.label}
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Premium CTA responsive */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
              className="text-center w-full max-w-md"
            >
              <motion.button
                onClick={onClose}
                className={`group relative w-full rounded-2xl font-bold transition-all duration-300 hover:scale-[1.05] ${
                  theme === 'dark'
                    ? 'bg-gradient-to-r from-yellow-400 to-yellow-500 text-black hover:shadow-xl hover:shadow-yellow-500/30'
                    : 'bg-gradient-to-r from-yellow-500 to-yellow-600 text-black hover:shadow-xl hover:shadow-yellow-600/30'
                } ${responsive.ctaButton}`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <span className="relative z-10 flex items-center justify-center space-x-3">
                  <Flame className="w-5 h-5" />
                  <span className={screenSize === 'mobile' ? 'text-sm' : ''}>
                    {screenSize === 'mobile' ? 'Commencer' : "Commencer l'expérience Premium"}
                  </span>
                  <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </span>
                
                {/* Hover effect overlay */}
                <motion.div
                  className="absolute inset-0 rounded-2xl bg-gradient-to-r from-white/0 to-white/20"
                  initial={{ x: "-100%" }}
                  whileHover={{ x: "100%" }}
                  transition={{ duration: 0.6 }}
                />
              </motion.button>
              
              <p className={`mt-4 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'} text-sm`}>
                {screenSize === 'mobile' ? 'Échap pour fermer' : 'Appuyez sur Échap pour fermer'}
              </p>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export { WowResponsiveLayout };

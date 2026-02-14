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
  TrendingUp
} from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';

interface WowPremiumDisplayProps {
  isVisible: boolean;
  onClose: () => void;
}

const WowPremiumDisplay = ({ isVisible, onClose }: WowPremiumDisplayProps) => {
  const { theme } = useTheme();
  const [currentFeature, setCurrentFeature] = useState(0);
  const [sparkles, setSparkles] = useState<{ id: number; x: number; y: number }[]>([]);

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

  if (!isVisible) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 pointer-events-auto"
      >
        {/* Background premium */}
        <div className={`absolute inset-0 ${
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
        </div>

        {/* Premium content */}
        <div className="relative h-full flex flex-col items-center justify-center p-6">
          {/* Floating premium badge */}
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", damping: 20, stiffness: 300 }}
            className="mb-8"
          >
            <div className={`w-32 h-32 rounded-full flex items-center justify-center shadow-2xl ${
              theme === 'dark' 
                ? 'bg-gradient-to-br from-yellow-400 to-yellow-500 shadow-yellow-500/50' 
                : 'bg-gradient-to-br from-yellow-500 to-yellow-600 shadow-yellow-600/50'
            }`}>
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
              >
                <Crown className="w-16 h-16 text-black" />
              </motion.div>
            </div>
          </motion.div>

          {/* Premium title */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-center mb-12"
          >
            <h1 className={`text-6xl font-black mb-4 bg-gradient-to-r ${getColorClasses('yellow')} bg-clip-text text-transparent`}>
              KORA PREMIUM
            </h1>
            <p className={`text-2xl font-light ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
              L'expérience de mobilité ultime
            </p>
          </motion.div>

          {/* Animated features carousel */}
          <div className="w-full max-w-4xl mb-12">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentFeature}
                initial={{ opacity: 0, x: 100 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -100 }}
                transition={{ duration: 0.5 }}
                className={`backdrop-blur-2xl border-2 rounded-3xl p-8 shadow-2xl ${
                  theme === 'dark' 
                    ? 'bg-gray-900/80 border-gray-700/50 shadow-black/40' 
                    : 'bg-white/80 border-gray-200/50 shadow-gray-400/40'
                }`}
              >
                <div className="flex items-center space-x-6">
                  <div className={`w-20 h-20 rounded-2xl flex items-center justify-center bg-gradient-to-br ${getColorClasses(premiumFeatures[currentFeature].color)}`}>
                    {React.createElement(premiumFeatures[currentFeature].icon, { className: "w-10 h-10 text-white" })}
                  </div>
                  
                  <div className="flex-1">
                    <h3 className={`text-2xl font-bold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                      {premiumFeatures[currentFeature].title}
                    </h3>
                    <p className={`text-lg ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                      {premiumFeatures[currentFeature].description}
                    </p>
                  </div>
                  
                  <div className="text-center">
                    <div className={`text-4xl font-black bg-gradient-to-r ${getColorClasses(premiumFeatures[currentFeature].color)} bg-clip-text text-transparent`}>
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

          {/* Premium stats grid */}
          <div className="grid grid-cols-3 gap-6 mb-12">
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
                className={`backdrop-blur-sm border rounded-2xl p-6 text-center ${
                  theme === 'dark' 
                    ? 'bg-gray-800/50 border-gray-700/50' 
                    : 'bg-white/50 border-gray-200/50'
                }`}
              >
                <stat.icon className={`w-8 h-8 mx-auto mb-3 bg-gradient-to-r ${getColorClasses(stat.color)} bg-clip-text text-transparent`} />
                <div className={`text-2xl font-black mb-1 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  {stat.value}
                </div>
                <div className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Premium CTA */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="text-center"
          >
            <motion.button
              onClick={onClose}
              className={`group relative px-12 py-4 rounded-2xl font-bold text-lg transition-all duration-300 hover:scale-[1.05] ${
                theme === 'dark'
                  ? 'bg-gradient-to-r from-yellow-400 to-yellow-500 text-black hover:shadow-xl hover:shadow-yellow-500/30'
                  : 'bg-gradient-to-r from-yellow-500 to-yellow-600 text-black hover:shadow-xl hover:shadow-yellow-600/30'
              }`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <span className="relative z-10 flex items-center space-x-3">
                <Flame className="w-5 h-5" />
                <span>Commencer l'expérience Premium</span>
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
            
            <p className={`mt-4 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              Appuyez sur Échap pour fermer
            </p>
          </motion.div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export { WowPremiumDisplay };

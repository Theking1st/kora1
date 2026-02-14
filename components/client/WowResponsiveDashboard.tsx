'use client';

import { useState, useEffect } from 'react';
import { useTheme } from '../../hooks/useTheme';

interface WowResponsiveDashboardProps {
  children: React.ReactNode;
}

const WowResponsiveDashboard = ({ children }: WowResponsiveDashboardProps) => {
  const { theme } = useTheme();
  const [screenSize, setScreenSize] = useState<'mobile' | 'tablet' | 'desktop'>('desktop');
  const [isMapFullscreen, setIsMapFullscreen] = useState(false);

  // Détection de la taille d'écran
  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      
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

  // Classes responsive selon la taille d'écran
  const getResponsiveClasses = () => {
    switch (screenSize) {
      case 'mobile':
        return {
          container: 'h-screen overflow-hidden',
          mapContainer: 'h-2/3', // 66% de la hauteur pour mobile
          overlayContainer: 'h-1/3 bottom-0', // 33% pour les overlays
          header: 'top-0 left-0 right-0 z-30',
          menu: 'fixed top-0 left-0 z-50',
          searchPanel: 'bottom-0 left-0 right-0 z-20',
          vehicleSelector: 'bottom-0 left-0 right-0 z-20',
          rideCard: 'bottom-0 left-0 right-0 z-20',
          premiumDisplay: 'fixed inset-0 z-50',
          mapControls: 'bottom-20 right-4 z-10'
        };
      case 'tablet':
        return {
          container: 'h-screen overflow-hidden',
          mapContainer: 'h-3/4', // 75% de la hauteur pour tablette
          overlayContainer: 'h-1/4 bottom-0', // 25% pour les overlays
          header: 'top-0 left-0 right-0 z-30',
          menu: 'fixed top-0 left-0 z-50',
          searchPanel: 'bottom-0 left-0 right-0 z-20',
          vehicleSelector: 'bottom-0 left-0 right-0 z-20',
          rideCard: 'bottom-0 left-0 right-0 z-20',
          premiumDisplay: 'fixed inset-0 z-50',
          mapControls: 'bottom-24 right-6 z-10'
        };
      case 'desktop':
      default:
        return {
          container: 'h-screen overflow-hidden',
          mapContainer: 'h-full', // 100% pour desktop
          overlayContainer: 'absolute bottom-0 left-0 right-0',
          header: 'fixed top-0 left-0 right-0 z-30',
          menu: 'fixed top-0 left-0 z-50',
          searchPanel: 'absolute bottom-0 left-0 right-0 z-20',
          vehicleSelector: 'absolute bottom-0 left-0 right-0 z-20',
          rideCard: 'absolute bottom-0 left-0 right-0 z-20',
          premiumDisplay: 'fixed inset-0 z-50',
          mapControls: 'bottom-8 right-8 z-10'
        };
    }
  };

  const responsive = getResponsiveClasses();

  return (
    <div className={`${responsive.container} relative ${
      theme === 'dark' ? 'bg-gray-950' : 'bg-gray-50'
    }`}>
      {/* Map Container - prend moins de place sur mobile/tablet */}
      <div className={responsive.mapContainer}>
        {children}
      </div>

      {/* Overlay Container - positionné selon l'écran */}
      <div className={responsive.overlayContainer}>
        {/* Les overlays seront positionnés relativement à ce conteneur */}
      </div>

      {/* Map Controls - positionnés selon l'écran */}
      <div className={responsive.mapControls}>
        {/* Boutons de contrôle de la carte (zoom, etc.) */}
      </div>
    </div>
  );
};

export { WowResponsiveDashboard };

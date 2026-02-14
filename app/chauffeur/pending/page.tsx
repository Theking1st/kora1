'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Clock, CheckCircle, XCircle, RefreshCw, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ChauffeurStatus, ChauffeurNotification } from '@/types';

export default function ChauffeurPendingPage() {
  const router = useRouter();
  const [status, setStatus] = useState<ChauffeurStatus>('PENDING');
  const [notification, setNotification] = useState<ChauffeurNotification | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [checkCount, setCheckCount] = useState(0);

  // Vérifier le statut du chauffeur
  const checkStatus = async () => {
    setIsChecking(true);
    try {
      const response = await fetch('/api/chauffeur/status');
      const data = await response.json();
      
      if (data.success) {
        setStatus(data.statut);
        
        if (data.statut === 'APPROVED') {
          // Rediriger vers la page de connexion
          router.push('/auth/login?message=approved');
        } else if (data.statut === 'REJECTED') {
          // Afficher le message de refus
          setNotification({
            id: '1',
            chauffeur_id: data.chauffeur_id,
            type: 'REJECTED',
            message: data.raison_refus || 'Votre inscription a été refusée.',
            date_creation: new Date(),
            lue: false
          });
        }
      }
    } catch (error) {
      console.error('Erreur vérification statut:', error);
    } finally {
      setIsChecking(false);
      setCheckCount(prev => prev + 1);
    }
  };

  // Vérification automatique toutes les 30 secondes
  useEffect(() => {
    const interval = setInterval(() => {
      if (status === 'PENDING') {
        checkStatus();
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [status]);

  // Vérification initiale
  useEffect(() => {
    checkStatus();
  }, []);

  const getStatusIcon = () => {
    switch (status) {
      case 'PENDING':
        return <Clock className="w-16 h-16 text-amber-500 animate-pulse" />;
      case 'APPROVED':
        return <CheckCircle className="w-16 h-16 text-green-500" />;
      case 'REJECTED':
        return <XCircle className="w-16 h-16 text-red-500" />;
      default:
        return <Clock className="w-16 h-16 text-gray-500" />;
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case 'PENDING':
        return 'text-amber-600 bg-amber-50 border-amber-200';
      case 'APPROVED':
        return 'text-green-600 bg-green-50 border-green-200';
      case 'REJECTED':
        return 'text-red-600 bg-red-50 border-red-200';
      default:
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStatusMessage = () => {
    switch (status) {
      case 'PENDING':
        return {
          title: 'Inscription en cours de validation',
          description: 'Votre compte est en cours de vérification par notre équipe administrative. Vous recevrez une notification dès que la validation sera terminée.',
          subtext: 'Vérification automatique toutes les 30 secondes'
        };
      case 'APPROVED':
        return {
          title: 'Compte approuvé !',
          description: 'Félicitations ! Votre compte chauffeur a été validé. Vous pouvez maintenant vous connecter et commencer à recevoir des courses.',
          subtext: 'Redirection vers la page de connexion...'
        };
      case 'REJECTED':
        return {
          title: 'Inscription refusée',
          description: notification?.message || 'Votre inscription n\'a pas été validée. Veuillez contacter le support pour plus d\'informations.',
          subtext: 'Vous pouvez soumettre une nouvelle inscription après avoir corrigé les problèmes identifiés.'
        };
      default:
        return {
          title: 'Statut inconnu',
          description: 'Une erreur est survenue. Veuillez contacter le support.',
          subtext: ''
        };
    }
  };

  const statusInfo = getStatusMessage();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <Card className="shadow-xl border-0">
          <CardContent className="p-8">
            {/* Logo et Header */}
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">KoraGo</h1>
              <p className="text-gray-600">Espace Chauffeur</p>
            </div>

            {/* Icône de statut */}
            <div className="flex justify-center mb-6">
              {getStatusIcon()}
            </div>

            {/* Message de statut */}
            <div className={`text-center p-6 rounded-xl border-2 ${getStatusColor()} mb-6`}>
              <h2 className="text-xl font-semibold mb-3">
                {statusInfo.title}
              </h2>
              <p className="text-sm leading-relaxed mb-3">
                {statusInfo.description}
              </p>
              {statusInfo.subtext && (
                <p className="text-xs opacity-75">
                  {statusInfo.subtext}
                </p>
              )}
            </div>

            {/* Actions */}
            <div className="space-y-3">
              {status === 'PENDING' && (
                <>
                  <Button
                    onClick={checkStatus}
                    disabled={isChecking}
                    className="w-full bg-amber-600 hover:bg-amber-700 text-white"
                  >
                    {isChecking ? (
                      <>
                        <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                        Vérification en cours...
                      </>
                    ) : (
                      <>
                        <RefreshCw className="w-4 h-4 mr-2" />
                        Vérifier maintenant
                      </>
                    )}
                  </Button>
                  
                  <div className="text-center text-xs text-gray-500">
                    Vérifications automatiques : {checkCount}
                  </div>
                </>
              )}

              {status === 'APPROVED' && (
                <Button
                  onClick={() => router.push('/auth/login')}
                  className="w-full bg-green-600 hover:bg-green-700 text-white"
                >
                  Se connecter maintenant
                </Button>
              )}

              {status === 'REJECTED' && (
                <>
                  <Button
                    onClick={() => router.push('/auth/register-chauffeur')}
                    className="w-full bg-red-600 hover:bg-red-700 text-white"
                  >
                    Soumettre une nouvelle inscription
                  </Button>
                  
                  <Button
                    variant="outline"
                    onClick={() => router.push('/contact')}
                    className="w-full"
                  >
                    Contacter le support
                  </Button>
                </>
              )}
            </div>

            {/* Informations supplémentaires */}
            <div className="mt-6 pt-6 border-t border-gray-200">
              <div className="flex items-start space-x-2 text-xs text-gray-500">
                <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="font-medium mb-1">Informations importantes :</p>
                  <ul className="space-y-1">
                    <li>• La validation peut prendre 24-48h ouvrées</li>
                    <li>• Vous serez notifié par email du résultat</li>
                    <li>• Gardez vos documents originaux accessibles</li>
                    <li>• En cas de refus, suivez les instructions fournies</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Pied de page */}
            <div className="mt-6 text-center">
              <p className="text-xs text-gray-400">
                Besoin d'aide ? Contactez-nous au support@korago.com
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Phone, Mail, MessageSquare, Send, Clock, CheckCircle } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { useTheme } from '../../../hooks/useTheme';

interface SupportTicket {
  id: string;
  sujet: string;
  message: string;
  statut: 'ouvert' | 'en_cours' | 'resolu';
  date_creation: string;
  date_resolution?: string;
  reponse?: string;
}

export default function ClientSupport() {
  const router = useRouter();
  const { theme } = useTheme();
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNewTicket, setShowNewTicket] = useState(false);
  const [newTicket, setNewTicket] = useState({
    sujet: '',
    message: ''
  });

  useEffect(() => {
    const loadTickets = async () => {
      try {
        const userData = localStorage.getItem('userData');
        if (!userData) {
          router.push('/auth/login/client');
          return;
        }

        const user = JSON.parse(userData);
        
        // Charger les tickets de support
        const response = await fetch(`/api/client/support?userId=${user.id}`);
        const data = await response.json();

        if (data.success) {
          setTickets(data.tickets || []);
        }
      } catch (error) {
        console.error('Erreur chargement tickets:', error);
      } finally {
        setLoading(false);
      }
    };

    loadTickets();
  }, [router]);

  const handleCreateTicket = async () => {
    try {
      const userData = localStorage.getItem('userData');
      if (!userData) return;

      const user = JSON.parse(userData);
      
      const response = await fetch('/api/client/support', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: user.id,
          ...newTicket
        }),
      });

      if (response.ok) {
        const result = await response.json();
        setTickets([result.ticket, ...tickets]);
        setShowNewTicket(false);
        setNewTicket({ sujet: '', message: '' });
      }
    } catch (error) {
      console.error('Erreur création ticket:', error);
    }
  };

  const getStatusColor = (statut: string) => {
    switch (statut) {
      case 'ouvert':
        return theme === 'dark' ? 'text-blue-400 bg-blue-400/20' : 'text-blue-600 bg-blue-100';
      case 'en_cours':
        return theme === 'dark' ? 'text-amber-400 bg-amber-400/20' : 'text-amber-600 bg-amber-100';
      case 'resolu':
        return theme === 'dark' ? 'text-green-400 bg-green-400/20' : 'text-green-600 bg-green-100';
      default:
        return theme === 'dark' ? 'text-gray-400 bg-gray-400/20' : 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusIcon = (statut: string) => {
    switch (statut) {
      case 'ouvert':
        return <MessageSquare className="w-4 h-4" />;
      case 'en_cours':
        return <Clock className="w-4 h-4" />;
      case 'resolu':
        return <CheckCircle className="w-4 h-4" />;
      default:
        return <MessageSquare className="w-4 h-4" />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="w-16 h-16 border-4 border-amber-400 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-black' : 'bg-gray-50'}`}>
      {/* Header */}
      <div className={`sticky top-0 z-50 backdrop-blur-lg border-b ${
        theme === 'dark' ? 'bg-black/90 border-gray-800' : 'bg-white/90 border-gray-200'
      }`}>
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => router.back()}
                className={`p-2 rounded-lg ${
                  theme === 'dark' 
                    ? 'text-gray-400 hover:text-white hover:bg-gray-800' 
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div>
                <h1 className={`text-xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  Support client
                </h1>
                <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                  Aide et contact 24/7
                </p>
              </div>
            </div>
            
            <Button
              onClick={() => setShowNewTicket(true)}
              className="px-4 py-2 rounded-lg font-medium bg-amber-500 hover:bg-amber-600 text-white"
            >
              <Send className="w-4 h-4 mr-2" />
              Nouveau ticket
            </Button>
          </div>
        </div>
      </div>

      {/* Contact rapide */}
      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className={`rounded-2xl border p-6 ${
          theme === 'dark' 
            ? 'bg-gray-900/90 border-gray-800' 
            : 'bg-white border-gray-200'
        }`}>
          <h3 className={`text-lg font-semibold mb-4 ${
            theme === 'dark' ? 'text-white' : 'text-gray-900'
          }`}>
            Contact rapide
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button
              onClick={() => window.location.href = 'tel:+237695961093'}
              className={`p-4 rounded-xl flex flex-col items-center space-y-2 ${
                theme === 'dark'
                  ? 'bg-gray-800 hover:bg-gray-700 text-white'
                  : 'bg-gray-100 hover:bg-gray-200 text-gray-900'
              }`}
            >
              <Phone className="w-6 h-6 text-amber-500" />
              <span className="font-medium">Appeler</span>
              <span className={`text-sm ${
                theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
              }`}>
                +237 69 59 61 093
              </span>
            </Button>

            <Button
              onClick={() => window.location.href = 'mailto:support@korago.com'}
              className={`p-4 rounded-xl flex flex-col items-center space-y-2 ${
                theme === 'dark'
                  ? 'bg-gray-800 hover:bg-gray-700 text-white'
                  : 'bg-gray-100 hover:bg-gray-200 text-gray-900'
              }`}
            >
              <Mail className="w-6 h-6 text-amber-500" />
              <span className="font-medium">Email</span>
              <span className={`text-sm ${
                theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
              }`}>
                support@korago.com
              </span>
            </Button>

            <Button
              onClick={() => window.open('https://wa.me/237695961093', '_blank')}
              className={`p-4 rounded-xl flex flex-col items-center space-y-2 ${
                theme === 'dark'
                  ? 'bg-gray-800 hover:bg-gray-700 text-white'
                  : 'bg-gray-100 hover:bg-gray-200 text-gray-900'
              }`}
            >
              <MessageSquare className="w-6 h-6 text-green-500" />
              <span className="font-medium">WhatsApp</span>
              <span className={`text-sm ${
                theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
              }`}>
                +237 69 59 61 093
              </span>
            </Button>
          </div>
        </div>
      </div>

      {/* Formulaire nouveau ticket */}
      {showNewTicket && (
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className={`rounded-2xl border p-6 ${
            theme === 'dark' 
              ? 'bg-gray-900/90 border-gray-800' 
              : 'bg-white border-gray-200'
          }`}>
            <h3 className={`text-lg font-semibold mb-4 ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              Créer un nouveau ticket
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className={`block text-sm font-medium mb-2 ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Sujet
                </label>
                <input
                  type="text"
                  value={newTicket.sujet}
                  onChange={(e) => setNewTicket({...newTicket, sujet: e.target.value})}
                  placeholder="Décrivez brièvement votre problème..."
                  className={`w-full px-4 py-3 rounded-lg border ${
                    theme === 'dark'
                      ? 'bg-gray-800 border-gray-700 text-white focus:border-amber-500'
                      : 'bg-white border-gray-300 text-gray-900 focus:border-amber-500'
                  }`}
                />
              </div>

              <div>
                <label className={`block text-sm font-medium mb-2 ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Message
                </label>
                <textarea
                  value={newTicket.message}
                  onChange={(e) => setNewTicket({...newTicket, message: e.target.value})}
                  placeholder="Décrivez en détail votre problème ou votre demande..."
                  rows={6}
                  className={`w-full px-4 py-3 rounded-lg border resize-none ${
                    theme === 'dark'
                      ? 'bg-gray-800 border-gray-700 text-white focus:border-amber-500'
                      : 'bg-white border-gray-300 text-gray-900 focus:border-amber-500'
                  }`}
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button
                  onClick={() => router.push('/client/support')}
                  className="bg-amber-500 hover:bg-amber-600 text-white"
                >
                  Contacter le support
                </Button>
                <Button
                  onClick={() => window.location.href = 'tel:+237695961093'}
                  className={`${
                    theme === 'dark'
                      ? 'bg-gray-800 hover:bg-gray-700 text-white'
                      : 'bg-gray-100 hover:bg-gray-200 text-gray-900'
                  }`}
                >
                  Appeler
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Liste des tickets */}
      <div className="max-w-4xl mx-auto px-4 pb-8">
        <h3 className={`text-lg font-semibold mb-4 ${
          theme === 'dark' ? 'text-white' : 'text-gray-900'
        }`}>
          Mes tickets
        </h3>

        {tickets.length === 0 ? (
          <div className={`text-center py-12 rounded-2xl border ${
            theme === 'dark' 
              ? 'bg-gray-900/50 border-gray-800' 
              : 'bg-white border-gray-200'
          }`}>
            <MessageSquare className={`w-16 h-16 mx-auto mb-4 ${
              theme === 'dark' ? 'text-gray-600' : 'text-gray-400'
            }`} />
            <h3 className={`text-lg font-medium mb-2 ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              Aucun ticket
            </h3>
            <p className={`text-sm mb-4 ${
              theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
            }`}>
              Créez votre premier ticket pour contacter le support
            </p>
            <Button
              onClick={() => setShowNewTicket(true)}
              className="bg-amber-500 hover:bg-amber-600 text-white"
            >
              <Send className="w-4 h-4 mr-2" />
              Créer un ticket
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {tickets.map((ticket) => (
              <div
                key={ticket.id}
                className={`rounded-2xl border p-6 transition-all hover:shadow-lg ${
                  theme === 'dark' 
                    ? 'bg-gray-900/90 border-gray-800 hover:bg-gray-900' 
                    : 'bg-white border-gray-200 hover:bg-gray-50'
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className={`font-semibold ${
                        theme === 'dark' ? 'text-white' : 'text-gray-900'
                      }`}>
                        {ticket.sujet}
                      </h3>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium flex items-center space-x-1 ${getStatusColor(ticket.statut)}`}>
                        {getStatusIcon(ticket.statut)}
                        <span>
                          {ticket.statut === 'ouvert' ? 'Ouvert' :
                           ticket.statut === 'en_cours' ? 'En cours' : 'Résolu'}
                        </span>
                      </span>
                    </div>
                    <div className={`text-sm mb-2 ${
                      theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                    }`}>
                      Créé le {new Date(ticket.date_creation).toLocaleDateString('fr-FR')} à {new Date(ticket.date_creation).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>

                <div className={`p-3 rounded-lg mb-4 ${
                  theme === 'dark' ? 'bg-gray-800/50' : 'bg-gray-50'
                }`}>
                  <p className={`text-sm ${
                    theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                  }`}>
                    {ticket.message}
                  </p>
                </div>

                {ticket.reponse && (
                  <div className={`p-3 rounded-lg border ${
                    theme === 'dark' ? 'bg-green-900/20 border-green-800' : 'bg-green-50 border-green-200'
                  }`}>
                    <div className={`text-sm font-medium mb-1 ${
                      theme === 'dark' ? 'text-green-400' : 'text-green-700'
                    }`}>
                      Réponse du support
                    </div>
                    <p className={`text-sm ${
                      theme === 'dark' ? 'text-green-300' : 'text-green-600'
                    }`}>
                      {ticket.reponse}
                    </p>
                    {ticket.date_resolution && (
                      <div className={`text-xs mt-2 ${
                        theme === 'dark' ? 'text-green-400' : 'text-green-600'
                      }`}>
                        Résolu le {new Date(ticket.date_resolution).toLocaleDateString('fr-FR')}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

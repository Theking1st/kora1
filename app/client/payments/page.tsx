'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, CreditCard, Plus, Trash2, Check, AlertCircle } from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { useTheme } from '../../../hooks/useTheme';

interface PaymentMethod {
  id: string;
  type: 'card' | 'mobile_money' | 'cash';
  name: string;
  last4?: string;
  provider?: string;
  is_default: boolean;
  created_at: string;
}

export default function ClientPayments() {
  const router = useRouter();
  const { theme } = useTheme();
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newMethod, setNewMethod] = useState({
    type: 'card' as 'card' | 'mobile_money' | 'cash',
    name: '',
    last4: '',
    provider: 'orange'
  });

  useEffect(() => {
    const loadPaymentMethods = async () => {
      try {
        const userData = localStorage.getItem('userData');
        if (!userData) {
          router.push('/auth/login/client');
          return;
        }

        const user = JSON.parse(userData);
        
        // Charger les méthodes de paiement
        const response = await fetch(`/api/client/payments?userId=${user.id}`);
        const data = await response.json();

        if (data.success) {
          setPaymentMethods(data.paymentMethods || []);
        }
      } catch (error) {
        console.error('Erreur chargement paiements:', error);
      } finally {
        setLoading(false);
      }
    };

    loadPaymentMethods();
  }, [router]);

  const handleAddPaymentMethod = async () => {
    try {
      const userData = localStorage.getItem('userData');
      if (!userData) return;

      const user = JSON.parse(userData);
      
      const response = await fetch('/api/client/payments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: user.id,
          ...newMethod
        }),
      });

      if (response.ok) {
        const result = await response.json();
        setPaymentMethods([...paymentMethods, result.paymentMethod]);
        setShowAddForm(false);
        setNewMethod({
          type: 'card',
          name: '',
          last4: '',
          provider: 'orange'
        });
      }
    } catch (error) {
      console.error('Erreur ajout méthode:', error);
    }
  };

  const handleDeletePaymentMethod = async (id: string) => {
    try {
      const response = await fetch(`/api/client/payments/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setPaymentMethods(paymentMethods.filter(method => method.id !== id));
      }
    } catch (error) {
      console.error('Erreur suppression méthode:', error);
    }
  };

  const handleSetDefault = async (id: string) => {
    try {
      const response = await fetch(`/api/client/payments/${id}/default`, {
        method: 'PUT',
      });

      if (response.ok) {
        setPaymentMethods(paymentMethods.map(method => ({
          ...method,
          is_default: method.id === id
        })));
      }
    } catch (error) {
      console.error('Erreur méthode par défaut:', error);
    }
  };

  const getPaymentIcon = (type: string) => {
    switch (type) {
      case 'card':
        return '💳';
      case 'mobile_money':
        return '📱';
      case 'cash':
        return '💵';
      default:
        return '💳';
    }
  };

  const getProviderIcon = (provider?: string) => {
    switch (provider) {
      case 'orange':
        return '🟠';
      case 'mtn':
        return '🟡';
      case 'moov':
        return '🟢';
      default:
        return '📱';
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
                  Moyens de paiement
                </h1>
                <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                  Gérer vos méthodes de paiement
                </p>
              </div>
            </div>
            
            <Button
              onClick={() => setShowAddForm(true)}
              className="px-4 py-2 rounded-lg font-medium bg-amber-500 hover:bg-amber-600 text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              Ajouter
            </Button>
          </div>
        </div>
      </div>

      {/* Formulaire d'ajout */}
      {showAddForm && (
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className={`rounded-2xl border p-6 ${
            theme === 'dark' 
              ? 'bg-gray-900/90 border-gray-800' 
              : 'bg-white border-gray-200'
          }`}>
            <h3 className={`text-lg font-semibold mb-4 ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              Ajouter un moyen de paiement
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className={`block text-sm font-medium mb-2 ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Type de paiement
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { value: 'card', label: 'Carte bancaire', icon: '💳' },
                    { value: 'mobile_money', label: 'Mobile Money', icon: '📱' },
                    { value: 'cash', label: 'Espèces', icon: '💵' }
                  ].map((type) => (
                    <button
                      key={type.value}
                      onClick={() => setNewMethod({...newMethod, type: type.value as any})}
                      className={`p-3 rounded-lg border-2 transition-all ${
                        newMethod.type === type.value
                          ? 'border-amber-500 bg-amber-500/10'
                          : theme === 'dark'
                            ? 'border-gray-700 hover:border-gray-600'
                            : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="text-2xl mb-1">{type.icon}</div>
                      <div className={`text-sm font-medium ${
                        theme === 'dark' ? 'text-white' : 'text-gray-900'
                      }`}>
                        {type.label}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className={`block text-sm font-medium mb-2 ${
                  theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                }`}>
                  Nom du moyen de paiement
                </label>
                <input
                  type="text"
                  value={newMethod.name}
                  onChange={(e) => setNewMethod({...newMethod, name: e.target.value})}
                  placeholder="Ex: Carte Visa, Orange Money..."
                  className={`w-full px-4 py-3 rounded-lg border ${
                    theme === 'dark'
                      ? 'bg-gray-800 border-gray-700 text-white focus:border-amber-500'
                      : 'bg-white border-gray-300 text-gray-900 focus:border-amber-500'
                  }`}
                />
              </div>

              {newMethod.type === 'card' && (
                <div>
                  <label className={`block text-sm font-medium mb-2 ${
                    theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                  }`}>
                    4 derniers chiffres
                  </label>
                  <input
                    type="text"
                    value={newMethod.last4}
                    onChange={(e) => setNewMethod({...newMethod, last4: e.target.value})}
                    placeholder="1234"
                    maxLength={4}
                    className={`w-full px-4 py-3 rounded-lg border ${
                      theme === 'dark'
                        ? 'bg-gray-800 border-gray-700 text-white focus:border-amber-500'
                        : 'bg-white border-gray-300 text-gray-900 focus:border-amber-500'
                    }`}
                  />
                </div>
              )}

              {newMethod.type === 'mobile_money' && (
                <div>
                  <label className={`block text-sm font-medium mb-2 ${
                    theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                  }`}>
                    Opérateur
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { value: 'orange', label: 'Orange', icon: '🟠' },
                      { value: 'mtn', label: 'MTN', icon: '🟡' },
                      { value: 'moov', label: 'Moov', icon: '🟢' }
                    ].map((provider) => (
                      <button
                        key={provider.value}
                        onClick={() => setNewMethod({...newMethod, provider: provider.value})}
                        className={`p-3 rounded-lg border-2 transition-all ${
                          newMethod.provider === provider.value
                            ? 'border-amber-500 bg-amber-500/10'
                            : theme === 'dark'
                              ? 'border-gray-700 hover:border-gray-600'
                              : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="text-xl mb-1">{provider.icon}</div>
                        <div className={`text-sm font-medium ${
                          theme === 'dark' ? 'text-white' : 'text-gray-900'
                        }`}>
                          {provider.label}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex space-x-3 pt-4">
                <Button
                  onClick={handleAddPaymentMethod}
                  className="flex-1 bg-amber-500 hover:bg-amber-600 text-white"
                >
                  Ajouter le moyen de paiement
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => setShowAddForm(false)}
                  className={`flex-1 ${
                    theme === 'dark'
                      ? 'text-gray-400 hover:text-white hover:bg-gray-800'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  Annuler
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Liste des moyens de paiement */}
      <div className="max-w-4xl mx-auto px-4 pb-8">
        {paymentMethods.length === 0 ? (
          <div className={`text-center py-12 rounded-2xl border ${
            theme === 'dark' 
              ? 'bg-gray-900/50 border-gray-800' 
              : 'bg-white border-gray-200'
          }`}>
            <CreditCard className={`w-16 h-16 mx-auto mb-4 ${
              theme === 'dark' ? 'text-gray-600' : 'text-gray-400'
            }`} />
            <h3 className={`text-lg font-medium mb-2 ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              Aucun moyen de paiement
            </h3>
            <p className={`text-sm mb-4 ${
              theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
            }`}>
              Ajoutez votre premier moyen de paiement pour commencer
            </p>
            <Button
              onClick={() => setShowAddForm(true)}
              className="bg-amber-500 hover:bg-amber-600 text-white"
            >
              <Plus className="w-4 h-4 mr-2" />
              Ajouter un moyen de paiement
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {paymentMethods.map((method) => (
              <div
                key={method.id}
                className={`rounded-2xl border p-6 transition-all hover:shadow-lg ${
                  theme === 'dark' 
                    ? 'bg-gray-900/90 border-gray-800 hover:bg-gray-900' 
                    : 'bg-white border-gray-200 hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${
                      theme === 'dark' ? 'bg-gray-800' : 'bg-gray-100'
                    }`}>
                      {method.type === 'mobile_money' ? getProviderIcon(method.provider) : getPaymentIcon(method.type)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-1">
                        <h3 className={`font-semibold ${
                          theme === 'dark' ? 'text-white' : 'text-gray-900'
                        }`}>
                          {method.name}
                        </h3>
                        {method.is_default && (
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            theme === 'dark' ? 'bg-amber-400/20 text-amber-400' : 'bg-amber-100 text-amber-600'
                          }`}>
                            Par défaut
                          </span>
                        )}
                      </div>
                      <div className={`text-sm ${
                        theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                      }`}>
                        {method.type === 'card' && `**** **** **** ${method.last4}`}
                        {method.type === 'mobile_money' && `${method.provider?.toUpperCase()} Money`}
                        {method.type === 'cash' && 'Paiement en espèces'}
                      </div>
                      <div className={`text-xs mt-1 ${
                        theme === 'dark' ? 'text-gray-500' : 'text-gray-400'
                      }`}>
                        Ajouté le {new Date(method.created_at).toLocaleDateString('fr-FR')}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    {!method.is_default && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleSetDefault(method.id)}
                        className={`p-2 ${
                          theme === 'dark'
                            ? 'text-gray-400 hover:text-white hover:bg-gray-800'
                            : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                        }`}
                      >
                        <Check className="w-4 h-4" />
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDeletePaymentMethod(method.id)}
                      className={`p-2 ${
                        theme === 'dark'
                          ? 'text-red-400 hover:text-red-300 hover:bg-red-900/20'
                          : 'text-red-600 hover:text-red-700 hover:bg-red-50'
                      }`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

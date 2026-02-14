// components/chat/KoraChatbot.tsx
'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Send, X, MessageCircle, Bot, User, HelpCircle, Car, CreditCard, Shield, Smartphone, HeadphonesIcon } from 'lucide-react';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export default function KoraChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: '👋 Bienvenue sur KORA !\n\nJe suis votre assistant personnel pour vous aider avec :\n\n🚗 **Services KORA**\n📱 **Applications mobiles**\n💳 **Paiements sécurisés**\n🛡️ **Sécurité et support**\n\nComment puis-je vous aider aujourd\'hui ?',
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [streamingMessage, setStreamingMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, streamingMessage]);

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      role: 'user',
      content: input.trim(),
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    setStreamingMessage('');

    try {
      abortControllerRef.current = new AbortController();

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: messages.map(msg => ({
            role: msg.role,
            content: msg.content
          }))
        }),
        signal: abortControllerRef.current.signal
      });

      if (!response.ok) {
        throw new Error('Erreur de communication avec le chatbot');
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (reader) {
        let accumulatedContent = '';
        
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split('\n');

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6);
              if (data === '[DONE]') continue;
              
              try {
                const parsed = JSON.parse(data);
                const content = parsed.choices?.[0]?.delta?.content || '';
                if (content) {
                  accumulatedContent += content;
                  setStreamingMessage(accumulatedContent);
                }
              } catch (e) {
                // Ignorer les erreurs de parsing
              }
            }
          }
        }

        if (accumulatedContent) {
          const assistantMessage: Message = {
            role: 'assistant',
            content: accumulatedContent,
            timestamp: new Date()
          };
          setMessages(prev => [...prev, assistantMessage]);
        }
      }
    } catch (error: any) {
      if (error.name !== 'AbortError') {
        console.error('Erreur chatbot:', error);
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: '😅 Désolé, je rencontre une difficulté technique. Veuillez réessayer dans quelques instants.',
          timestamp: new Date()
        }]);
      }
    } finally {
      setIsLoading(false);
      setStreamingMessage('');
      abortControllerRef.current = null;
    }
  };

  const quickQuestions = [
    { icon: Car, text: "Comment devenir chauffeur ?", color: "bg-blue-50 text-blue-600 hover:bg-blue-100" },
    { icon: Smartphone, text: "Télécharger KORA Go", color: "bg-green-50 text-green-600 hover:bg-green-100" },
    { icon: CreditCard, text: "Moyens de paiement", color: "bg-purple-50 text-purple-600 hover:bg-purple-100" },
    { icon: Shield, text: "Sécurité KORA", color: "bg-orange-50 text-orange-600 hover:bg-orange-100" },
    { icon: HelpCircle, text: "Contact support", color: "bg-red-50 text-red-600 hover:bg-red-100" },
    { icon: HeadphonesIcon, text: "Tarifs et courses", color: "bg-indigo-50 text-indigo-600 hover:bg-indigo-100" }
  ];

  return (
    <>
      {/* Bouton flottant KORA - Position mobile optimisée */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-20 right-6 z-50 group lg:bottom-6 lg:right-6 md:bottom-16 md:right-4 sm:bottom-12 sm:right-3 xs:bottom-8 xs:right-2"
        >
          <div className="absolute -inset-1 bg-gradient-to-r from-orange-500 to-red-500 rounded-full blur opacity-75 group-hover:opacity-100 transition duration-300"></div>
          <div className="relative bg-gradient-to-r from-orange-500 to-red-500 text-white p-4 rounded-full shadow-2xl hover:shadow-3xl transform hover:scale-110 transition-all duration-300">
            <MessageCircle className="w-6 h-6" />
            <div className="absolute -top-1 -right-1 bg-white w-3 h-3 rounded-full animate-pulse border-2 border-orange-500"></div>
          </div>
          
          {/* Bulle d'aide KORA */}
          <div className="absolute bottom-full right-0 mb-2 bg-gray-900 text-white text-sm px-3 py-2 rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <div className="flex items-center space-x-2">
              <HelpCircle className="w-4 h-4 text-orange-400" />
              <span>Besoin d'aide KORA ?</span>
            </div>
            <div className="absolute top-full right-4 w-0 h-0 border-l-8 border-l-transparent border-r-8 border-r-transparent border-t-8 border-t-gray-900"></div>
          </div>
        </button>
      )}

      {/* Fenêtre de chat thème KORA */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-96 h-[700px] bg-white rounded-2xl shadow-2xl flex flex-col border border-gray-100 overflow-hidden">
          
          {/* Header KORA */}
          <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white p-4 flex items-center justify-between relative">
            <div className="flex items-center space-x-3">
              <div className="relative">
                <div className="bg-white/20 p-2 rounded-full backdrop-blur-sm">
                  <Bot className="w-5 h-5" />
                </div>
                <div className="absolute -bottom-1 -right-1 bg-green-400 w-3 h-3 rounded-full border-2 border-white"></div>
              </div>
              <div>
                <h3 className="font-semibold text-white">Assistant KORA</h3>
                <p className="text-xs text-orange-100 flex items-center">
                  <span className="w-2 h-2 bg-green-400 rounded-full mr-1 animate-pulse"></span>
                  Service client 24/7
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-white/80 hover:text-white hover:bg-white/20 p-1 rounded-lg transition-all duration-200"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gradient-to-b from-orange-50 to-white">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl p-4 shadow-sm ${
                    message.role === 'user'
                      ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-br-sm'
                      : 'bg-white text-gray-800 rounded-bl-sm border border-orange-100'
                  }`}
                >
                  <div className="flex items-start space-x-3">
                    {message.role === 'assistant' && (
                      <div className="bg-gradient-to-r from-orange-100 to-red-100 p-2 rounded-full flex-shrink-0">
                        <Bot className="w-4 h-4 text-orange-600" />
                      </div>
                    )}
                    {message.role === 'user' && (
                      <div className="bg-orange-500/20 p-2 rounded-full flex-shrink-0">
                        <User className="w-4 h-4 text-orange-100" />
                      </div>
                    )}
                    <div className="flex-1">
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">
                        {message.content}
                      </p>
                      <p className={`text-xs mt-2 ${
                        message.role === 'user' ? 'text-orange-100' : 'text-gray-400'
                      }`}>
                        {message.timestamp.toLocaleTimeString('fr-FR', {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            
            {/* Message en streaming */}
            {streamingMessage && (
              <div className="flex justify-start">
                <div className="bg-white text-gray-800 rounded-2xl rounded-bl-sm border border-orange-100 p-4 shadow-sm max-w-[85%]">
                  <div className="flex items-start space-x-3">
                    <div className="bg-gradient-to-r from-orange-100 to-red-100 p-2 rounded-full flex-shrink-0">
                      <Bot className="w-4 h-4 text-orange-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">
                        {streamingMessage}
                        <span className="inline-block w-2 h-4 bg-orange-600 animate-pulse ml-1"></span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
            
            {/* Indicateur de chargement */}
            {isLoading && !streamingMessage && (
              <div className="flex justify-center">
                <div className="flex space-x-2">
                  <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                  <div className="w-2 h-2 bg-red-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                  <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Suggestions de questions */}
          <div className="p-4 border-t border-orange-100 bg-white">
            <div className="mb-3">
              <p className="text-xs font-semibold text-gray-600 mb-2">Questions populaires :</p>
              <div className="grid grid-cols-2 gap-2">
                {quickQuestions.map((question, index) => (
                  <button
                    key={index}
                    onClick={() => setInput(question.text)}
                    className={`flex items-center space-x-2 p-2 rounded-lg text-xs font-medium transition-all duration-200 ${question.color} disabled:opacity-50`}
                    disabled={isLoading}
                  >
                    <question.icon className="w-3 h-3 flex-shrink-0" />
                    <span className="truncate">{question.text}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Input */}
            <div className="flex space-x-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage();
                  }
                }}
                placeholder="Tapez votre question sur KORA..."
                className="flex-1 px-4 py-3 border border-orange-200 rounded-full focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm bg-orange-50 focus:bg-white transition-all duration-200"
                disabled={isLoading}
              />
              <button
                onClick={sendMessage}
                disabled={!input.trim() || isLoading}
                className="bg-gradient-to-r from-orange-500 to-red-500 text-white p-3 rounded-full hover:shadow-lg transform hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
            
            <div className="flex items-center justify-between mt-3">
              <div className="flex items-center space-x-1 text-xs text-gray-400">
                <Shield className="w-3 h-3" />
                <span>Chat sécurisé KORA</span>
              </div>
              <div className="text-xs text-gray-400">
                Service disponible 24/7
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
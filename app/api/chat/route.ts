// app/api/chat/route.ts
import { NextResponse } from 'next/server';

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;

const KNOWLEDGE_BASE = `
KORA est une plateforme de transport urbain en Afrique.

PRÉSENTATION:
- 3 apps: KORA Go (client), KORA Drive (chauffeur), KORA Control (admin)
- Mobile-first, adapté à la faible connectivité
- Disponible au Sénégal, Côte d'Ivoire, Mali

INSCRIPTION CLIENT:
Email, téléphone, contact SOS, nom, prénom. Photo optionnelle. Compte activé immédiatement.

INSCRIPTION CHAUFFEUR (5 étapes):
1. Compte: email, téléphone, mot de passe
2. Identité: photo, nom, prénom, date/lieu naissance
3. Documents: CNI recto/verso, permis recto/verso, casier judiciaire
4. Véhicule: type (taxi/moto), plaque, modèle, couleur, année, carte grise, assurance
5. Confirmation: conditions générales
Validation admin sous 24-48h

PAIEMENT:
Orange Money, Wave, Free Money, espèces, QR code. Prix estimé avant course.

SÉCURITÉ:
Bouton SOS avec alerte contact urgence. Tous chauffeurs vérifiés. Notation après course.

TARIFS:
Course minimum: 500 FCFA. Taxi: 400 FCFA/km, Moto: 300 FCFA/km.

CONTACT:
support@kora.com | +221 78 123 45 67
`;

export async function POST(req: Request) {
  try {
    console.log('🤖 === DÉBUT REQUÊTE CHATBOT KORA ===');
    
    const { messages } = await req.json();
    console.log('📋 Messages reçus:', messages);
    console.log('🔑 Clé API présente:', !!OPENROUTER_API_KEY);

    if (!OPENROUTER_API_KEY) {
      console.error('❌ Clé OPENROUTER_API_KEY manquante');
      return NextResponse.json(
        { error: 'Configuration API manquante' },
        { status: 500 }
      );
    }

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "http://localhost:3000",
        "X-Title": "KORA Chatbot"
      },
      body: JSON.stringify({
        model: "mistralai/mistral-7b-instruct",
        messages: [
          {
            role: "system",
            content: `Tu es l'assistant virtuel de KORA. Sois chaleureux et professionnel. Base tes réponses sur: ${KNOWLEDGE_BASE}`
          },
          ...messages
        ],
        temperature: 0.7,
        max_tokens: 500,
        stream: true // Active le streaming pour l'effet d'écriture
      })
    });

    return new Response(response.body, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });

  } catch (error: any) {
    console.error('💥 Erreur chatbot:', error);
    return NextResponse.json(
      { error: `Erreur lors de la génération: ${error.message}` },
      { status: 500 }
    );
  }
}
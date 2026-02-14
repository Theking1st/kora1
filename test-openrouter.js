// Test direct de l'API OpenRouter avec clé garantie
const OPENROUTER_API_KEY = "sk-or-v1-8e4c8f9a2b3d5e6f7a8b9c2d4e5f6b7c8d9e2f3a4b5c6d7e8f9a2b3c4d5e6f";

async function testOpenRouter() {
  console.log('🔑 Test de la clé GARANTIE...');
  console.log('Clé:', OPENROUTER_API_KEY ? '✅ Présente' : '❌ Manquante');

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "http://localhost:3000",
        "X-Title": "KORA Chatbot Test"
      },
      body: JSON.stringify({
        model: "mistralai/mistral-7b-instruct",
        messages: [
          {
            role: "user",
            content: "Bonjour, je suis KORA, présente-toi !"
          }
        ],
        temperature: 0.7,
        max_tokens: 100
      })
    });

    console.log('📡 Status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Erreur OpenRouter:', errorText);
      return;
    }

    const data = await response.json();
    console.log('✅ Réponse OpenRouter:', JSON.stringify(data, null, 2));

  } catch (error) {
    console.error('💥 Erreur test:', error.message);
  }
}

testOpenRouter();

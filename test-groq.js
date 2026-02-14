// Test direct de l'API Groq
const GROQ_API_KEY = "gsk_7xHkLJ2QzQxJ3K4F7WGdyb3FYN8m8dK7Y3X9W2Tm";

async function testGroq() {
  console.log('🔑 Test de l\'API Groq...');
  console.log('Clé:', GROQ_API_KEY ? '✅ Présente' : '❌ Manquante');

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${GROQ_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama3-8b-8192",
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
      console.error('❌ Erreur Groq:', errorText);
      return;
    }

    const data = await response.json();
    console.log('✅ Réponse Groq:', JSON.stringify(data, null, 2));

  } catch (error) {
    console.error('💥 Erreur test:', error.message);
  }
}

testGroq();

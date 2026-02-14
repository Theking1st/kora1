import { NextRequest, NextResponse } from 'next/server';

// Identifiants admin par défaut
const DEFAULT_ADMIN = {
  telephone: '+237690000000',
  password: 'KoraAdmin2024!',
  nom: 'Admin',
  prenom: 'Kora',
  email: 'admin@kora.cm'
};

export async function POST(request: NextRequest) {
  try {
    console.log('🔍 Route admin spécifique appelée');
    
    const { telephone, password } = await request.json();

    if (!telephone || !password) {
      return NextResponse.json({
        success: false,
        error: 'Tous les champs sont requis'
      }, { status: 400 });
    }

    const cleanPhone = telephone.replace(/\s/g, '');
    const cleanDefaultPhone = DEFAULT_ADMIN.telephone.replace(/\s/g, '');
    
    // Accepter les formats avec et sans +237
    const normalizedPhone = cleanPhone.startsWith('+237') ? cleanPhone : '+237' + cleanPhone;
    const normalizedDefaultPhone = cleanDefaultPhone.startsWith('+237') ? cleanDefaultPhone : '+237' + cleanDefaultPhone;
    
    console.log('📞 Téléphone normalisé:', normalizedPhone);
    console.log('🎯 Téléphone attendu:', normalizedDefaultPhone);
    
    if (normalizedPhone === normalizedDefaultPhone && password === DEFAULT_ADMIN.password) {
      console.log('✅ Authentification admin réussie');
      
      const adminUser = {
        id: 'admin_default',
        nom: DEFAULT_ADMIN.nom,
        prenom: DEFAULT_ADMIN.prenom,
        telephone: cleanPhone,
        email: DEFAULT_ADMIN.email,
        role: 'admin',
        verified: true,
        created_at: new Date().toISOString()
      };

      const token = Buffer.from(`${adminUser.id}:${Date.now()}`).toString('base64');

      return NextResponse.json({
        success: true,
        message: 'Connexion admin réussie',
        token,
        user: {
          id: adminUser.id,
          nom: adminUser.nom,
          prenom: adminUser.prenom,
          telephone: adminUser.telephone,
          email: adminUser.email,
          role: adminUser.role,
          verified: adminUser.verified
        },
        isDefaultAdmin: true
      });
    } else {
      console.log('❌ Identifiants incorrects');
      return NextResponse.json({
        success: false,
        error: 'Identifiants administrateur incorrects'
      }, { status: 401 });
    }

  } catch (error: any) {
    console.error('💥 Erreur route admin:', error);
    return NextResponse.json({
      success: false,
      error: 'Erreur serveur: ' + (error.message || 'Erreur inconnue')
    }, { status: 500 });
  }
}

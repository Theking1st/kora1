import { NextRequest, NextResponse } from 'next/server';

// Identifiants admin par défaut (fournis par les développeurs)
const DEFAULT_ADMIN = {
  telephone: '+237690000000',  // Numéro admin existant dans votre base
  password: 'KoraAdmin2024!',  // Mot de passe admin par défaut
  nom: 'Admin',
  prenom: 'Kora',
  email: 'admin@kora.cm'
};

export async function POST(request: NextRequest) {
  try {
    const { telephone, password, role } = await request.json();

    if (!telephone || !password || !role) {
      return NextResponse.json({
        success: false,
        error: 'Tous les champs sont requis'
      }, { status: 400 });
    }

    const cleanPhone = telephone.replace(/\s/g, '');

    if (role === 'admin') {
      // Authentification admin spéciale
      // Nettoyer les espaces pour la comparaison
      const cleanInputPhone = telephone.replace(/\s/g, '');
      const cleanDefaultPhone = DEFAULT_ADMIN.telephone.replace(/\s/g, '');
      
      // Accepter les formats avec et sans +237
      const normalizedPhone = cleanInputPhone.startsWith('+237') ? cleanInputPhone : '+237' + cleanInputPhone;
      const normalizedDefaultPhone = cleanDefaultPhone.startsWith('+237') ? cleanDefaultPhone : '+237' + cleanDefaultPhone;
      
      if (normalizedPhone === normalizedDefaultPhone && password === DEFAULT_ADMIN.password) {
        // Utilisateur admin par défaut (sans base de données pour éviter l'erreur 500)
        const adminUser = {
          id: 'admin_default',
          nom: DEFAULT_ADMIN.nom,
          prenom: DEFAULT_ADMIN.prenom,
          telephone: cleanInputPhone,
          email: DEFAULT_ADMIN.email,
          role: 'admin',
          verified: true,
          created_at: new Date().toISOString()
        };

        // Générer un token simple (en production, utiliser JWT)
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
          isDefaultAdmin: true // Indicateur pour permettre la modification
        });
      } else {
        return NextResponse.json({
          success: false,
          error: 'Identifiants administrateur incorrects'
        }, { status: 401 });
      }
    }

    // Pour les autres rôles (client, chauffeur) - mode démo
    const mockUsers = {
      client: { telephone: '+237677123456', password: 'client123', nom: 'Client', prenom: 'Test' },
      chauffeur: { telephone: '+237677123457', password: 'chauffeur123', nom: 'Chauffeur', prenom: 'Test' }
    };

    const mockUser = mockUsers[role as keyof typeof mockUsers];
    
    if (mockUser && mockUser.telephone === cleanPhone && mockUser.password === password) {
      const token = Buffer.from(`mock_${role}:${Date.now()}`).toString('base64');
      
      return NextResponse.json({
        success: true,
        message: 'Connexion réussie (mode démo)',
        token,
        user: {
          id: `mock_${role}`,
          nom: mockUser.nom,
          prenom: mockUser.prenom,
          telephone: cleanPhone,
          email: `${role}@korago.com`,
          role,
          verified: true
        }
      });
    }

    return NextResponse.json({
      success: false,
      error: 'Identifiants incorrects'
    }, { status: 401 });

  } catch (error: any) {
    console.error('Erreur connexion:', error);
    
    return NextResponse.json({
      success: false,
      error: 'Erreur serveur: ' + (error.message || 'Erreur inconnue')
    }, { status: 500 });
  }
}

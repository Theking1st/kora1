import { NextRequest, NextResponse } from 'next/server';
import pool from '../../../../../lib/db';

export async function POST(request: NextRequest) {
  try {
    console.log('🔐 === DÉBUT CONNEXION CLIENT ===');
    
    const { telephone, password } = await request.json();
    
    console.log('📱 Données reçues:', { telephone: telephone?.substring(0, 3) + '***', password: '***' });

    if (!telephone || !password) {
      return NextResponse.json({
        success: false,
        error: 'Tous les champs sont requis'
      }, { status: 400 });
    }

    const cleanPhone = telephone.replace(/\s/g, '');

    try {
      console.log('🔍 Recherche du client dans la base de données...');
      
      const query = `
        SELECT id, nom, prenom, email, telephone, password, role, verified, photo_profil_url
        FROM users
        WHERE REPLACE(telephone, ' ', '') = $1 AND role = 'client'
      `;

      console.log('📝 Requête SQL:', query);
      console.log('📋 Paramètre:', cleanPhone);

      const result = await pool.query(query, [cleanPhone]);
      
      console.log(`👤 Résultat recherche: ${result.rows.length} client(s) trouvé(s)`);

      if (result.rows.length === 0) {
        return NextResponse.json({
          success: false,
          error: 'Client non trouvé'
        }, { status: 404 });
      }

      const client = result.rows[0];
      console.log('👤 Client trouvé:', {
        id: client.id,
        nom: client.nom,
        prenom: client.prenom,
        role: client.role,
        verified: client.verified
      });

      // Vérifier le mot de passe
      console.log('🔐 Vérification du mot de passe...');
      
      if (client.password !== password) {
        console.log('❌ Mot de passe incorrect');
        return NextResponse.json({
          success: false,
          error: 'Mot de passe incorrect'
        }, { status: 401 });
      }

      console.log('✅ Mot de passe correct');

      // Générer un token simple
      const token = Buffer.from(`${client.id}:${Date.now()}`).toString('base64');
      console.log('🎫 Token généré pour le client:', client.id);

      const response = {
        success: true,
        message: 'Connexion réussie',
        token,
        user: {
          id: client.id,
          nom: client.nom,
          prenom: client.prenom,
          telephone: client.telephone,
          email: client.email,
          role: client.role,
          verified: client.verified,
          photo_profil_url: client.photo_profil_url
        }
      };

      console.log('🎯 Connexion réussie, réponse envoyée');
      console.log('🔚 === FIN CONNEXION CLIENT ===');

      return NextResponse.json(response);

    } catch (error) {
      console.error('💥 Erreur base de données:', error);
      
      // Fallback avec données mock pour développement
      const mockClient = { telephone: '+237677123456', password: 'client123', nom: 'Client', prenom: 'Test' };
      
      if (mockClient.telephone === cleanPhone && mockClient.password === password) {
        const token = Buffer.from(`mock_client:${Date.now()}`).toString('base64');
        
        return NextResponse.json({
          success: true,
          message: 'Connexion réussie (mode démo)',
          token,
          user: {
            id: 'mock_client',
            nom: mockClient.nom,
            prenom: mockClient.prenom,
            telephone: cleanPhone,
            email: 'client@korago.com',
            role: 'client',
            verified: true
          }
        });
      }

      return NextResponse.json({
        success: false,
        error: 'Identifiants incorrects'
      }, { status: 401 });
    }

  } catch (error: any) {
    console.error('💥 Erreur connexion client:', error);
    
    return NextResponse.json({
      success: false,
      error: 'Erreur serveur'
    }, { status: 500 });
  }
}

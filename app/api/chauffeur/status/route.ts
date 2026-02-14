import { NextRequest, NextResponse } from 'next/server';
import pool from '../../../../lib/db';

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 === DÉBUT VÉRIFICATION STATUT CHAUFFEUR ===');
    
    // Récupérer l'ID du chauffeur depuis le token ou la session
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '');
    
    console.log('🎫 Token reçu:', token ? 'OUI' : 'NON');
    
    if (!token) {
      console.log('❌ Pas de token');
      return NextResponse.json({
        success: false,
        error: 'Token manquant'
      }, { status: 401 });
    }

    // Décoder le token pour extraire l'ID du chauffeur
    const decodedToken = Buffer.from(token, 'base64').toString('utf-8');
    console.log('🔓 Token décodé:', decodedToken);
    
    // Extraire l'ID (avant les deux-points)
    const chauffeurId = decodedToken.split(':')[0];
    console.log('🆔 ID chauffeur extrait:', chauffeurId);

    const query = `
      SELECT 
        id, nom, prenom, email, telephone, role, verified,
        photo_profil_url, created_at
      FROM users
      WHERE id = $1 AND role = 'chauffeur'
    `;

    console.log('📝 Requête SQL:', query);
    console.log('📋 Paramètre:', chauffeurId);

    const result = await pool.query(query, [chauffeurId]);
    
    console.log(`👤 Chauffeurs trouvés: ${result.rows.length}`);
    
    if (result.rows.length === 0) {
      console.log('❌ Chauffeur non trouvé');
      return NextResponse.json({
        success: false,
        error: 'Chauffeur non trouvé'
      }, { status: 404 });
    }

    const chauffeur = result.rows[0];
    console.log('👤 Chauffeur trouvé:', { 
      id: chauffeur.id, 
      nom: chauffeur.nom, 
      verified: chauffeur.verified 
    });

    const response = {
      success: true,
      verified: chauffeur.verified,
      chauffeur: {
        id: chauffeur.id,
        nom: chauffeur.nom,
        prenom: chauffeur.prenom,
        email: chauffeur.email,
        telephone: chauffeur.telephone,
        role: chauffeur.role,
        verified: chauffeur.verified,
        photo_profil_url: chauffeur.photo_profil_url
      }
    };

    console.log('✅ Réponse envoyée:', response);
    console.log('🔚 === FIN VÉRIFICATION STATUT CHAUFFEUR ===');

    return NextResponse.json(response);

  } catch (error: any) {
    console.error('💥 ERREUR VÉRIFICATION STATUT CHAUFFEUR:', error);
    console.error('💥 Stack trace:', error.stack);
    
    return NextResponse.json({
      success: false,
      error: 'Erreur serveur: ' + (error.message || 'Erreur inconnue')
    }, { status: 500 });
  }
}

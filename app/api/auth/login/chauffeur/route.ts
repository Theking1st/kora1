import { NextRequest, NextResponse } from 'next/server';
import pool from '../../../../../lib/db';

export async function POST(request: NextRequest) {
  try {
    console.log('🔐 === DÉBUT CONNEXION CHAUFFEUR ===');
    
    const { telephone, password } = await request.json();
    
    console.log('📱 Données reçues:', {
      telephone: telephone ? '***' + telephone.slice(-4) : 'undefined',
      password: password ? '***' : 'undefined'
    });

    // Validation des champs
    if (!telephone || !password) {
      console.log('❌ Validation échouée: champs manquants');
      return NextResponse.json({
        success: false,
        error: 'Le téléphone et le mot de passe sont requis'
      }, { status: 400 });
    }

    // Nettoyer le numéro de téléphone
    const cleanPhone = telephone.replace(/\s/g, '');
    console.log('📱 Téléphone nettoyé:', cleanPhone);

    console.log('🔍 Recherche du chauffeur dans la base de données...');
    
    // Rechercher le chauffeur
    const chauffeurQuery = `
      SELECT id, nom, prenom, email, telephone, password, role, verified, photo_profil_url
      FROM users 
      WHERE REPLACE(telephone, ' ', '') = $1 AND role = 'chauffeur'
    `;
    
    console.log('📝 Requête SQL:', chauffeurQuery);
    console.log('📋 Paramètre:', cleanPhone);
    
    const chauffeurResult = await pool.query(chauffeurQuery, [cleanPhone]);
    
    console.log(`👤 Résultat recherche: ${chauffeurResult.rows.length} chauffeur(s) trouvé(s)`);
    
    if (chauffeurResult.rows.length === 0) {
      console.log('❌ Aucun chauffeur trouvé avec ce numéro');
      return NextResponse.json({
        success: false,
        error: 'Chauffeur non trouvé'
      }, { status: 404 });
    }

    const chauffeur = chauffeurResult.rows[0];
    console.log('👤 Chauffeur trouvé:', {
      id: chauffeur.id,
      nom: chauffeur.nom,
      prenom: chauffeur.prenom,
      role: chauffeur.role,
      verified: chauffeur.verified
    });

    // Vérifier le mot de passe
    console.log('🔐 Vérification du mot de passe...');
    if (chauffeur.password !== password) {
      console.log('❌ Mot de passe incorrect');
      return NextResponse.json({
        success: false,
        error: 'Mot de passe incorrect'
      }, { status: 401 });
    }

    console.log('✅ Mot de passe correct');

    // Générer un token simple
    const token = Buffer.from(`${chauffeur.id}:${Date.now()}`).toString('base64');
    console.log('🎫 Token généré pour le chauffeur:', chauffeur.id);

    const response = {
      success: true,
      message: 'Connexion réussie',
      token,
      user: {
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

    console.log('🎯 Connexion réussie, réponse envoyée');
    console.log('🔚 === FIN CONNEXION CHAUFFEUR ===');

    return NextResponse.json(response);

  } catch (error: any) {
    console.error('💥 ERREUR CONNEXION CHAUFFEUR:', error);
    console.error('💥 Stack trace:', error.stack);
    
    return NextResponse.json({
      success: false,
      error: 'Erreur serveur lors de la connexion',
      message: error.message
    }, { status: 500 });
  }
}

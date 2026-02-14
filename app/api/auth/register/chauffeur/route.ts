import { NextRequest, NextResponse } from 'next/server';
import pool from '../../../../../lib/db';

export async function POST(request: NextRequest) {
  try {
    console.log('📝 === DÉBUT INSCRIPTION CHAUFFEUR ===');
    
    const { nom, prenom, email, telephone, password, password_confirm } = await request.json();
    
    console.log('📋 Données reçues:', {
      nom: nom || 'undefined',
      prenom: prenom || 'undefined',
      email: email || 'undefined',
      telephone: telephone ? '***' + telephone.slice(-4) : 'undefined',
      password: password ? '***' : 'undefined',
      password_confirm: password_confirm ? '***' : 'undefined'
    });
    
    // Validation des champs
    if (!nom || !prenom || !email || !telephone || !password || !password_confirm) {
      console.log('❌ Validation échouée: champs manquants');
      return NextResponse.json({
        success: false,
        error: 'Tous les champs sont requis'
      }, { status: 400 });
    }

    if (password !== password_confirm) {
      console.log('❌ Validation échouée: mots de passe différents');
      return NextResponse.json({
        success: false,
        error: 'Les mots de passe ne correspondent pas'
      }, { status: 400 });
    }

    console.log('🔍 Vérification si l\'utilisateur existe déjà...');
    
    // Vérifier si l'utilisateur existe déjà
    const existingUser = await pool.query(
      'SELECT id FROM users WHERE telephone = $1 OR email = $2',
      [telephone, email]
    );

    console.log(`👤 Utilisateurs existants trouvés: ${existingUser.rows.length}`);

    if (existingUser.rows.length > 0) {
      console.log('❌ Un utilisateur avec ce téléphone ou email existe déjà');
      return NextResponse.json({
        success: false,
        error: 'Un utilisateur avec ce téléphone ou email existe déjà'
      }, { status: 400 });
    }

    console.log('✅ Aucun utilisateur existant, création en cours...');

    // Créer l'utilisateur chauffeur (non vérifié par défaut)
    const userResult = await pool.query(
      `INSERT INTO users (role, nom, prenom, telephone, email, verified) 
         VALUES ('chauffeur', $1, $2, $3, $4, false) 
         RETURNING id, nom, prenom, telephone, email, role, created_at`,
      [nom, prenom, telephone, email]
    );

    const userId = userResult.rows[0].id;
    console.log('👤 Utilisateur créé avec ID:', userId);

    // Créer les documents de démonstration
    const documents = [
      { type: 'permis', file_url: 'permis_1771011625569_6.jpg' },
      { type: 'cni', file_url: 'cni_1771011625592_CIA.jpg' },
      { type: 'assurance', file_url: 'assurance_1771011625603_2.jpg' },
      { type: 'carte_grise', file_url: 'carte_grise_1771011625614_h4.jpg' }
    ];

    console.log('📄 Création des documents pour le chauffeur...');
    
    for (const doc of documents) {
      await pool.query(
        `INSERT INTO documents (user_id, type, file_url, status) 
           VALUES ($1, $2, $3, 'en_attente')`,
        [userId, doc.type, doc.file_url]
      );
      console.log(`📄 Document créé: ${doc.type} -> ${doc.file_url}`);
    }

    // Générer un token simple
    const token = Buffer.from(`${userId}:${Date.now()}`).toString('base64');
    console.log('🎫 Token généré pour le chauffeur:', userId);

    const response = {
      success: true,
      message: 'Inscription chauffeur soumise avec succès. En attente de validation.',
      token,
      data: {
        id: userId,
        nom: userResult.rows[0].nom,
        prenom: userResult.rows[0].prenom,
        telephone: userResult.rows[0].telephone,
        email: userResult.rows[0].email,
        role: userResult.rows[0].role,
        status: 'en_attente_validation'
      }
    };

    console.log('🎯 Inscription réussie, réponse envoyée');
    console.log('🔚 === FIN INSCRIPTION CHAUFFEUR ===');

    return NextResponse.json(response);

  } catch (error: any) {
    console.error('💥 ERREUR INSCRIPTION CHAUFFEUR:', error);
    console.error('💥 Stack trace:', error.stack);
    
    return NextResponse.json({
      success: false,
      error: 'Erreur serveur lors de l\'inscription',
      message: error.message
    }, { status: 500 });
  }
}

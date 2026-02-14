import { NextRequest, NextResponse } from 'next/server';
import pool from '../../../../lib/db';

export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return NextResponse.json({
        success: false,
        error: 'Token manquant'
      }, { status: 401 });
    }

    // Décoder le token pour obtenir l'ID utilisateur
    let userId;
    try {
      const decoded = Buffer.from(token, 'base64').toString('utf-8');
      userId = decoded.split(':')[0];
    } catch (error) {
      return NextResponse.json({
        success: false,
        error: 'Token invalide'
      }, { status: 401 });
    }

    // Récupérer les informations du chauffeur avec ses documents
    const chauffeurQuery = `
      SELECT 
        u.id, u.nom, u.prenom, u.email, u.telephone, 
        u.photo_profil_url, u.created_at, u.verified
      FROM users u
      WHERE u.id = $1 AND u.role = 'chauffeur'
    `;
    
    const chauffeurResult = await pool.query(chauffeurQuery, [userId]);
    
    if (chauffeurResult.rows.length === 0) {
      return NextResponse.json({
        success: false,
        error: 'Chauffeur non trouvé'
      }, { status: 404 });
    }

    const chauffeur = chauffeurResult.rows[0];

    // Récupérer les documents du chauffeur
    const documentsQuery = `
      SELECT type, file_url, file_name, status
      FROM documents 
      WHERE user_id = $1
      ORDER BY uploaded_at DESC
    `;
    
    const documentsResult = await pool.query(documentsQuery, [userId]);
    
    const documents = documentsResult.rows.map(doc => ({
      type: doc.type,
      nom_fichier: doc.file_name || doc.file_url,
      statut: doc.status
    }));

    return NextResponse.json({
      success: true,
      chauffeur: {
        id: chauffeur.id,
        nom: chauffeur.nom,
        prenom: chauffeur.prenom,
        email: chauffeur.email,
        telephone: chauffeur.telephone,
        photo_profil_url: chauffeur.photo_profil_url,
        created_at: chauffeur.created_at,
        documents: documents
      }
    });

  } catch (error: any) {
    console.error('Erreur récupération info chauffeur:', error);
    
    return NextResponse.json({
      success: false,
      error: 'Erreur serveur',
      message: error.message
    }, { status: 500 });
  }
}

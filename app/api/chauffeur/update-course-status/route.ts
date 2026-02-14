import { NextRequest, NextResponse } from 'next/server';
import pool from '../../../../lib/db';

export async function POST(request: NextRequest) {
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

    const { course_id, statut } = await request.json();

    if (!course_id || !statut) {
      return NextResponse.json({
        success: false,
        error: 'Paramètres manquants'
      }, { status: 400 });
    }

    // Vérifier que la course appartient bien à ce chauffeur
    const courseQuery = `
      SELECT id, chauffeur_id, statut
      FROM courses 
      WHERE id = $1 AND chauffeur_id = $2
    `;
    
    const courseResult = await pool.query(courseQuery, [course_id, userId]);
    
    if (courseResult.rows.length === 0) {
      return NextResponse.json({
        success: false,
        error: 'Course non trouvée'
      }, { status: 404 });
    }

    // Mettre à jour le statut de la course
    let updateQuery = '';
    let updateParams: any[] = [];

    switch (statut) {
      case 'en_cours':
        updateQuery = `
          UPDATE courses 
          SET statut = $1, started_at = CURRENT_TIMESTAMP
          WHERE id = $2
        `;
        updateParams = ['en_cours', course_id];
        break;
        
      case 'terminee':
        updateQuery = `
          UPDATE courses 
          SET statut = $1, ended_at = CURRENT_TIMESTAMP
          WHERE id = $2
        `;
        updateParams = ['terminee', course_id];
        break;
        
      default:
        return NextResponse.json({
          success: false,
          error: 'Statut invalide'
        }, { status: 400 });
    }
    
    await pool.query(updateQuery, updateParams);

    // Si la course est terminée, calculer et enregistrer le paiement
    if (statut === 'terminee') {
      console.log(`💰 Course ${course_id} terminée - Paiement à traiter`);
      
      // Simuler un paiement automatique
      const paiementQuery = `
        INSERT INTO paiements (course_id, chauffeur_id, montant, statut, created_at)
        VALUES ($1, $2, (
          SELECT COALESCE(prix_final, prix_estime) 
          FROM courses WHERE id = $1
        ), 'effectue', CURRENT_TIMESTAMP)
      `;
      
      await pool.query(paiementQuery, [course_id, userId]);
    }

    return NextResponse.json({
      success: true,
      message: `Statut de la course mis à jour: ${statut}`
    });

  } catch (error: any) {
    console.error('Erreur mise à jour statut course:', error);
    
    return NextResponse.json({
      success: false,
      error: 'Erreur serveur',
      message: error.message
    }, { status: 500 });
  }
}

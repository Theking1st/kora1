import { NextRequest, NextResponse } from 'next/server';
import pool from '../../../../lib/db';

export async function DELETE(request: NextRequest) {
  try {
    console.log('🗑️ === SUPPRESSION ANCIENNES COURSES ===');
    
    // Récupérer l'ID du chauffeur depuis le token
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '');
    
    if (!token) {
      return NextResponse.json({
        success: false,
        error: 'Token manquant'
      }, { status: 401 });
    }

    let chauffeurId;
    try {
      const decodedToken = Buffer.from(token, 'base64').toString('utf-8');
      chauffeurId = decodedToken.split(':')[0];
    } catch (error) {
      console.error('💥 Erreur décodage token:', error);
      return NextResponse.json({
        success: false,
        error: 'Token invalide'
      }, { status: 401 });
    }

    console.log('🆔 ID chauffeur:', chauffeurId);

    try {
      console.log('🗑️ Suppression des anciennes courses...');
      
      // Supprimer toutes les courses terminées ou refusées du chauffeur
      const deleteQuery = `
        DELETE FROM courses 
        WHERE chauffeur_id = $1 
        AND statut IN ('terminee', 'refusee')
      `;

      const result = await pool.query(deleteQuery, [chauffeurId]);
      
      console.log(`✅ ${result.rowCount} ancienne(s) course(s) supprimée(s)`);

      return NextResponse.json({
        success: true,
        message: `${result.rowCount} ancienne(s) course(s) supprimée(s) avec succès`,
        courses_supprimees: result.rowCount
      });

    } catch (error) {
      console.error('💥 Erreur base de données:', error);
      
      return NextResponse.json({
        success: false,
        error: 'Erreur lors de la suppression'
      }, { status: 500 });
    }
  }
}

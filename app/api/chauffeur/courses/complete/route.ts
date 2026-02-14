import { NextRequest, NextResponse } from 'next/server';
import pool from '../../../../../lib/db';

export async function POST(request: NextRequest) {
  try {
    console.log('🏁 === DÉBUT TERMINAISON COURSE ===');
    
    const { courseId, noteClient } = await request.json();
    
    console.log('📋 Données reçues:', { courseId, noteClient });

    if (!courseId) {
      return NextResponse.json({
        success: false,
        error: 'ID de course requis'
      }, { status: 400 });
    }

    try {
      console.log('🔄 Terminaison de la course...');
      
      const query = `
        UPDATE courses 
        SET statut = 'terminee',
            note_client = $2
        WHERE id = $1 AND statut = 'en_cours'
      `;

      console.log('📝 Requête SQL:', query);
      console.log('📋 Paramètres:', courseId, noteClient);

      const result = await pool.query(query, [courseId, noteClient]);
      
      console.log(`✅ Mise à jour course: ${result.rowCount} ligne(s) affectée(s)`);

      if (result.rowCount === 0) {
        return NextResponse.json({
          success: false,
          error: 'Course non trouvée ou pas encore démarrée'
        }, { status: 404 });
      }

      const response = {
        success: true,
        message: 'Course terminée avec succès',
        course: {
          id: courseId,
          statut: 'terminee',
          ended_at: new Date().toISOString(),
          note_client: noteClient
        }
      };

      console.log('🎯 Course terminée, réponse envoyée');
      console.log('🔚 === FIN TERMINAISON COURSE ===');

      return NextResponse.json(response);

    } catch (error) {
      console.error('💥 Erreur base de données:', error);
      
      return NextResponse.json({
        success: false,
        error: 'Erreur lors de la terminaison de la course'
      }, { status: 500 });
    }

  } catch (error: any) {
    console.error('💥 Erreur terminaison course:', error);
    
    return NextResponse.json({
      success: false,
      error: 'Erreur serveur'
    }, { status: 500 });
  }
}

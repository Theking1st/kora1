import { NextRequest, NextResponse } from 'next/server';
import pool from '../../../../../lib/db';

export async function POST(request: NextRequest) {
  try {
    console.log('❌ === DÉBUT REFUS COURSE ===');
    
    const { courseId } = await request.json();
    
    console.log('📋 Données reçues:', { courseId });

    if (!courseId) {
      return NextResponse.json({
        success: false,
        error: 'ID de course requis'
      }, { status: 400 });
    }

    try {
      console.log('🔄 Mise à jour du statut de la course...');
      
      const query = `
        UPDATE courses 
        SET statut = 'refusee'
        WHERE id = $1 AND statut = 'en_attente_acceptation'
      `;

      console.log('📝 Requête SQL:', query);
      console.log('📋 Paramètre:', courseId);

      const result = await pool.query(query, [courseId]);
      
      console.log(`✅ Mise à jour course: ${result.rowCount} ligne(s) affectée(s)`);

      if (result.rowCount === 0) {
        return NextResponse.json({
          success: false,
          error: 'Course non trouvée ou déjà traitée'
        }, { status: 404 });
      }

      const response = {
        success: true,
        message: 'Course refusée avec succès',
        course: {
          id: courseId,
          statut: 'refusee',
          date_refus: new Date().toISOString()
        }
      };

      console.log('🎯 Course refusée, réponse envoyée');
      console.log('🔚 === FIN REFUS COURSE ===');

      return NextResponse.json(response);

    } catch (error) {
      console.error('💥 Erreur base de données:', error);
      
      return NextResponse.json({
        success: false,
        error: 'Erreur lors du refus de la course'
      }, { status: 500 });
    }

  } catch (error: any) {
    console.error('💥 Erreur refus course:', error);
    
    return NextResponse.json({
      success: false,
      error: 'Erreur serveur'
    }, { status: 500 });
  }
}

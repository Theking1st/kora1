import { NextRequest, NextResponse } from 'next/server';
import pool from '../../../../../lib/db';
import { CourseStatus, isValidStatusTransition, GPSPosition, calculateDistance } from '../../../../../types/course';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ courseId: string }> }
) {
  try {
    console.log('🚗 === MISE À JOUR STATUT COURSE ===');
    
    const { courseId } = await params;
    const { status, chauffeur_position, metadata } = await request.json();
    
    console.log('📋 Données reçues:', { courseId, status, chauffeur_position, metadata });

    if (!courseId || !status) {
      console.log('❌ Données manquantes:', { courseId, status });
      return NextResponse.json({
        success: false,
        error: 'ID de course et statut requis'
      }, { status: 400 });
    }

    // Récupérer la course actuelle
    const getCourseQuery = `
      SELECT * FROM courses WHERE id = $1
    `;

    console.log('📝 Requête de récupération:', getCourseQuery);
    console.log('📋 Paramètre:', courseId);

    const courseResult = await pool.query(getCourseQuery, [courseId]);
    
    if (courseResult.rows.length === 0) {
      console.log('❌ Course non trouvée:', courseId);
      return NextResponse.json({
        success: false,
        error: 'Course non trouvée'
      }, { status: 404 });
    }

    const currentCourse = courseResult.rows[0];
    console.log('✅ Course trouvée:', currentCourse.id, 'statut actuel:', currentCourse.statut);

    // Mise à jour simple et directe
    const updateQuery = `
      UPDATE courses 
      SET statut = $1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING *
    `;

    console.log('📝 Requête de mise à jour:', updateQuery);
    console.log('📋 Paramètres:', [status, courseId]);

    const result = await pool.query(updateQuery, [status, courseId]);
    
    if (result.rowCount === 0) {
      console.log('❌ Aucune ligne mise à jour');
      return NextResponse.json({
        success: false,
        error: 'Aucune course mise à jour'
      }, { status: 404 });
    }

    const updatedCourse = result.rows[0];
    console.log('✅ Statut mis à jour:', updatedCourse.id, updatedCourse.statut);

    // Créer une entrée dans l'historique
    try {
      const historyQuery = `
        INSERT INTO course_updates (course_id, status, chauffeur_position, metadata, created_at)
        VALUES ($1, $2, $3::jsonb, $4::jsonb, CURRENT_TIMESTAMP)
      `;

      await pool.query(historyQuery, [
        courseId,
        status,
        chauffeur_position ? JSON.stringify(chauffeur_position) : null,
        metadata ? JSON.stringify(metadata) : null
      ]);
      
      console.log('✅ Historique mis à jour');
    } catch (historyError) {
      console.warn('⚠️ Erreur historique (non critique):', historyError);
    }

    const response = {
      success: true,
      course: {
        id: updatedCourse.id,
        statut: updatedCourse.statut,
        updated_at: updatedCourse.updated_at
      },
      message: `Statut mis à jour: ${status}`
    };

    console.log('🎯 Réponse envoyée:', response);
    console.log('🔚 === FIN MISE À JOUR STATUT ===');

    return NextResponse.json(response);

  } catch (error: any) {
    console.error('💥 Erreur mise à jour statut:', error);
    console.error('💥 Stack trace:', error.stack);
    
    return NextResponse.json({
      success: false,
      error: `Erreur lors de la mise à jour du statut: ${error.message}`
    }, { status: 500 });
  }
}

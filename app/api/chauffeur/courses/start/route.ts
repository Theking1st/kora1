import { NextRequest, NextResponse } from 'next/server';
import pool from '../../../../../lib/db';

export async function POST(request: NextRequest) {
  try {
    console.log('🚀 === DÉBUT DÉMARRAGE COURSE (NOUVEAU SYSTÈME) ===');
    
    const { courseId } = await request.json();
    
    console.log('📋 Données reçues:', { courseId });

    if (!courseId) {
      return NextResponse.json({
        success: false,
        error: 'ID de course requis'
      }, { status: 400 });
    }

    try {
      console.log('🔄 Démarrage de la course avec nouveau système...');
      
      // Utiliser la nouvelle API de statut
      const statusResponse = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/courses/${courseId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: 'EN_ROUTE_PICKUP',
          metadata: { action: 'start_tracking' }
        })
      });

      const result = await statusResponse.json();
      
      console.log(`✅ Mise à jour course via nouvelle API:`, result);

      if (!result.success) {
        return NextResponse.json({
          success: false,
          error: result.error || 'Erreur lors du démarrage de la course'
        }, { status: 400 });
      }

      const response = {
        success: true,
        message: 'Course démarrée avec succès (tracking GPS activé)',
        course: result.course,
        next_status: 'EN_ROUTE_PICKUP',
        tracking_enabled: true
      };

      console.log('🎯 Course démarrée avec tracking GPS, réponse envoyée');
      console.log('🔚 === FIN DÉMARRAGE COURSE ===');

      return NextResponse.json(response);

    } catch (error) {
      console.error('💥 Erreur base de données:', error);
      
      return NextResponse.json({
        success: false,
        error: 'Erreur lors du démarrage de la course'
      }, { status: 500 });
    }

  } catch (error: any) {
    console.error('💥 Erreur démarrage course:', error);
    
    return NextResponse.json({
      success: false,
      error: 'Erreur serveur'
    }, { status: 500 });
  }
}

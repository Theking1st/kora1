import { NextRequest, NextResponse } from 'next/server';
import pool from '../../../../../lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: { courseId: string } }
) {
  try {
    console.log('🔍 === RÉCUPÉRATION DÉTAILS COURSE ===');
    
    const { courseId } = params;
    console.log('📋 ID course:', courseId);

    if (!courseId) {
      return NextResponse.json({
        success: false,
        error: 'ID de course requis'
      }, { status: 400 });
    }

    try {
      console.log('🔍 Recherche de la course...');
      
      const query = `
        SELECT 
          c.id,
          c.client_id,
          c.chauffeur_id,
          c.depart_lat,
          c.depart_lng,
          c.arrivee_lat,
          c.arrivee_lng,
          c.adresse_depart,
          c.adresse_arrivee,
          c.prix_estime,
          c.prix_final,
          c.statut,
          c.created_at,
          c.accepted_at,
          c.started_at,
          c.completed_at,
          client.nom as client_nom,
          client.prenom as client_prenom,
          client.telephone as client_telephone,
          chauffeur.nom as chauffeur_nom,
          chauffeur.prenom as chauffeur_prenom,
          chauffeur.telephone as chauffeur_telephone,
          chauffeur.photo_profil_url as chauffeur_photo,
          v.marque as vehicule_marque,
          v.modele as vehicule_modele,
          v.plaque_immatriculation as vehicule_plaque,
          v.couleur as vehicule_couleur
        FROM courses c
        LEFT JOIN users client ON c.client_id = client.id
        LEFT JOIN users chauffeur ON c.chauffeur_id = chauffeur.id
        LEFT JOIN vehicules v ON chauffeur.id = v.chauffeur_id
        WHERE c.id = $1
      `;

      const result = await pool.query(query, [courseId]);
      
      if (result.rows.length === 0) {
        return NextResponse.json({
          success: false,
          error: 'Course non trouvée'
        }, { status: 404 });
      }

      const course = result.rows[0];
      console.log('✅ Course trouvée:', { id: course.id, statut: course.statut });

      const response = {
        success: true,
        course: {
          id: course.id,
          client_id: course.client_id,
          chauffeur_id: course.chauffeur_id,
          depart: {
            lat: parseFloat(course.depart_lat),
            lng: parseFloat(course.depart_lng),
            adresse: course.adresse_depart
          },
          arrivee: {
            lat: parseFloat(course.arrivee_lat),
            lng: parseFloat(course.arrivee_lng),
            adresse: course.adresse_arrivee
          },
          prix_estime: parseFloat(course.prix_estime),
          prix_final: parseFloat(course.prix_final),
          statut: course.statut,
          created_at: course.created_at,
          accepted_at: course.accepted_at,
          started_at: course.started_at,
          completed_at: course.completed_at,
          client: {
            nom: course.client_nom,
            prenom: course.client_prenom,
            telephone: course.client_telephone
          },
          chauffeur: {
            nom: course.chauffeur_nom,
            prenom: course.chauffeur_prenom,
            telephone: course.chauffeur_telephone,
            photo_profil_url: course.chauffeur_photo,
            vehicule: {
              marque: course.vehicule_marque,
              modele: course.vehicule_modele,
              plaque: course.vehicule_plaque,
              couleur: course.vehicule_couleur
            }
          }
        }
      };

      console.log('🎯 Détails course envoyés');
      console.log('🔚 === FIN RÉCUPÉRATION DÉTAILS COURSE ===');

      return NextResponse.json(response);

    } catch (error: any) {
      console.error('💥 Erreur base de données:', error);
      
      return NextResponse.json({
        success: false,
        error: 'Erreur lors de la récupération de la course'
      }, { status: 500 });
    }

  } catch (error: any) {
    console.error('💥 Erreur serveur:', error);
    
    return NextResponse.json({
      success: false,
      error: 'Erreur serveur'
    }, { status: 500 });
  }
}

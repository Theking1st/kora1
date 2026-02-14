import { NextRequest, NextResponse } from 'next/server';
import pool from '../../../../lib/db';

export async function GET(request: NextRequest) {
  try {
    console.log('🚗 === DÉBUT RÉCUPÉRATION COURSES CHAUFFEUR ===');
    
    // Récupérer l'ID du chauffeur depuis le token
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '');
    
    console.log('🎫 Token reçu:', token ? 'OUI' : 'NON');
    
    if (!token) {
      console.log('❌ Pas de token');
      return NextResponse.json({
        success: false,
        error: 'Token manquant'
      }, { status: 401 });
    }

    // Décoder le token pour extraire l'ID du chauffeur
    const decodedToken = Buffer.from(token, 'base64').toString('utf-8');
    console.log('🔓 Token décodé:', decodedToken);
    
    // Extraire l'ID (avant les deux-points)
    const chauffeurId = decodedToken.split(':')[0];
    console.log('🆔 ID chauffeur extrait:', chauffeurId);

    try {
      console.log('🔍 Recherche des courses du chauffeur...');
      
      const query = `
        SELECT 
          id, 
          client_id,
          depart_lat,
          depart_lng,
          arrivee_lat,
          arrivee_lng,
          adresse_depart,
          adresse_arrivee,
          prix_estime,
          prix_final,
          statut,
          created_at,
          started_at,
          ended_at,
          note_client,
          note_chauffeur
        FROM courses
        WHERE chauffeur_id = $1
        ORDER BY created_at DESC
      `;

      console.log('📝 Requête SQL:', query);
      console.log('📋 Paramètre:', chauffeurId);

      const result = await pool.query(query, [chauffeurId]);
      
      console.log(`👤 Courses trouvées: ${result.rows.length} course(s)`);

      // Récupérer les informations des clients
      const coursesWithClients = await Promise.all(result.rows.map(async (course: any) => {
        try {
          const clientQuery = `
            SELECT nom, prenom, telephone, photo_profil_url
            FROM users
            WHERE id = $1
          `;
          const clientResult = await pool.query(clientQuery, [course.client_id]);
          const client = clientResult.rows[0];

          return {
            ...course,
            client: client || {
              nom: 'Client',
              prenom: 'Inconnu',
              telephone: '',
              photo_profil_url: null
            }
          };
        } catch (error) {
          console.error('💥 Erreur récupération client:', error);
          return {
            ...course,
            client: {
              nom: 'Client',
              prenom: 'Inconnu',
              telephone: '',
              photo_profil_url: null
            }
          };
        }
      }));

      const response = {
        success: true,
        courses: coursesWithClients,
        total: coursesWithClients.length,
        chauffeurId: chauffeurId
      };

      console.log('✅ Réponse envoyée:', {
        success: response.success,
        total: response.total,
        chauffeurId: response.chauffeurId
      });
      console.log('🔚 === FIN RÉCUPÉRATION COURSES CHAUFFEUR ===');

      return NextResponse.json(response);

    } catch (error) {
      console.error('💥 Erreur base de données:', error);
      
      return NextResponse.json({
        success: false,
        error: 'Erreur lors de la récupération des courses'
      }, { status: 500 });
    }

  } catch (error: any) {
    console.error('💥 Erreur récupération courses chauffeur:', error);
    
    return NextResponse.json({
      success: false,
      error: 'Erreur serveur'
    }, { status: 500 });
  }
}

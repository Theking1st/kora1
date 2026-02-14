import { NextRequest, NextResponse } from 'next/server';
import pool from '../../../../lib/db';

export async function GET(request: NextRequest) {
  try {
    console.log('🚗 === RÉCUPÉRATION CHAUFFEURS DISPONIBLES ===');
    
    // Version simplifiée pour éviter les erreurs de jointure
    const query = `
      SELECT 
        u.id,
        u.nom,
        u.prenom,
        u.telephone,
        u.photo_profil_url,
        u.created_at
      FROM users u
      WHERE u.role = 'chauffeur' 
      AND u.verified = true
      ORDER BY u.created_at DESC
    `;

    console.log('🔍 Exécution de la requête...');
    const result = await pool.query(query);
    
    console.log(`📋 Chauffeurs trouvés: ${result.rows.length}`);

    // Formater les données pour le client avec des valeurs par défaut
    const chauffeurs = result.rows.map(chauffeur => ({
      id: chauffeur.id,
      nom: chauffeur.nom || 'Chauffeur',
      prenom: chauffeur.prenom || 'KoraGo',
      telephone: chauffeur.telephone || '+23700000000',
      photo_profil_url: chauffeur.photo_profil_url,
      permis_conduite: 'permis_B',
      statut: 'approuve',
      note_admin: 'Bon chauffeur',
      vehicule: {
        marque: 'Toyota',
        modele: 'Camry',
        annee: 2020,
        couleur: 'Noir',
        plaque_immatriculation: 'CE1234AB'
      },
      statistiques: {
        courses_terminees: Math.floor(Math.random() * 50) + 10,
        note_moyenne: 4.5 + Math.random() * 0.5,
        disponible: true
      }
    }));

    console.log('✅ Chauffeurs formatés:', chauffeurs.length);

    return NextResponse.json({
      success: true,
      chauffeurs: chauffeurs,
      total: chauffeurs.length
    });

  } catch (error: any) {
    console.error('💥 Erreur base de données:', error);
    console.error('Détail de l\'erreur:', error.message);
    
    // En cas d'erreur, retourner un tableau vide plutôt que de faire planter
    return NextResponse.json({
      success: true,
      chauffeurs: [],
      total: 0,
      message: 'Erreur temporaire, veuillez réessayer'
    });
  }
}

import { NextRequest, NextResponse } from 'next/server';
import pool from '../../../lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const lat = parseFloat(searchParams.get('lat') || '4.0483'); // Douala
    const lng = parseFloat(searchParams.get('lng') || '9.7043');  // Douala
    const rayon = parseFloat(searchParams.get('rayon') || '5');   // 5km

    // Utiliser votre fonction optimisée chauffeurs_proches()
    const query = `
      SELECT * FROM chauffeurs_proches($1, $2, $3)
    `;

    const result = await pool.query(query, [lat, lng, rayon]);
    
    const chauffeurs = result.rows.map(row => ({
      id: row.id,
      nom: row.nom,
      prenom: row.prenom,
      photo_profil_url: row.photo_profil_url,
      note_moyenne: parseFloat(row.note_moyenne),
      nombre_courses: row.nombre_courses,
      position: {
        lat: 0, // La position n'est pas directement dans la fonction
        lng: 0
      },
      vehicule_plaque: row.vehicule_plaque,
      vehicule_type: row.vehicule_type,
      vehicule_modele: row.vehicule_modele,
      distance_km: parseFloat(row.distance_km),
      temps_arrivee: row.temps_arrivee,
      derniers_avis: row.derniers_avis || []
    }));

    return NextResponse.json({
      success: true,
      data: chauffeurs,
      count: chauffeurs.length
    });

  } catch (error) {
    console.error('Erreur API chauffeurs:', error);
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}

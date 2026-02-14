import { NextRequest, NextResponse } from 'next/server';
import pool from '../../lib/db';

export async function GET(request: NextRequest) {
  try {
    // Récupérer l'ID utilisateur depuis les headers ou query params
    const userId = request.headers.get('x-user-id') || 
                   request.nextUrl.searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { error: 'ID utilisateur requis' },
        { status: 400 }
      );
    }

    // Récupérer les informations utilisateur (sans colonnes problématiques)
    const userResult = await pool.query(
      `SELECT id, role, nom, prenom, telephone, email, photo_profil_url, 
              verified 
       FROM users 
       WHERE id = $1 AND role = 'client'`,
      [userId]
    );

    if (userResult.rows.length === 0) {
      return NextResponse.json(
        { error: 'Utilisateur non trouvé' },
        { status: 404 }
      );
    }

    const user = userResult.rows[0];

    // Construire la réponse directement sans requête documents (pour éviter les erreurs)
    const userResponse = {
      id: user.id,
      role: user.role,
      nom: user.nom,
      prenom: user.prenom,
      telephone: user.telephone,
      email: user.email,
      photo_profil_url: user.photo_profil_url,
      verified: user.verified
    };

    return NextResponse.json({
      success: true,
      user: userResponse
    });

  } catch (error: any) {
    console.error('Erreur récupération utilisateur:', error);
    return NextResponse.json(
      { error: `Erreur serveur: ${error.message || 'Erreur inconnue'}` },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, nom, prenom, telephone, email, photo_profil_url } = body;

    if (!userId) {
      return NextResponse.json(
        { error: 'ID utilisateur requis' },
        { status: 400 }
      );
    }

    const query = `
      UPDATE users 
      SET nom = COALESCE($1, nom),
          prenom = COALESCE($2, prenom),
          telephone = COALESCE($3, telephone),
          email = COALESCE($4, email),
          photo_profil_url = COALESCE($5, photo_profil_url),
          updated_at = NOW()
      WHERE id = $6 AND role = 'client'
      RETURNING *
    `;

    const result = await pool.query(query, [nom, prenom, telephone, email, photo_profil_url, userId]);

    if (result.rows.length === 0) {
      return NextResponse.json(
        { error: 'Utilisateur non trouvé' },
        { status: 404 }
      );
    }

    const updatedUser = result.rows[0];

    return NextResponse.json({
      success: true,
      user: updatedUser
    });

  } catch (error: any) {
    console.error('Erreur mise à jour utilisateur:', error);
    return NextResponse.json(
      { error: 'Erreur serveur' },
      { status: 500 }
    );
  }
}

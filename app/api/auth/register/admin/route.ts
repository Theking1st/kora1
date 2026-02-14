import { NextRequest, NextResponse } from 'next/server';
import pool from '../../../../../lib/api-db';
import bcrypt from 'bcryptjs';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { nom, prenom, telephone, email, password, adminCode } = body;

    // Validation du code admin
    if (adminCode !== 'KORAGO2024') {
      return NextResponse.json(
        { error: 'Code administrateur invalide' },
        { status: 403 }
      );
    }

    // Validation des champs
    if (!nom || !prenom || !telephone || !email || !password) {
      return NextResponse.json(
        { error: 'Tous les champs requis doivent être remplis' },
        { status: 400 }
      );
    }

    // Validation du mot de passe admin (plus strict)
    if (password.length < 8 || !/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password)) {
      return NextResponse.json(
        { error: 'Le mot de passe doit contenir au moins 8 caractères avec majuscule, minuscule et chiffre' },
        { status: 400 }
      );
    }

    // Vérifier si l'utilisateur existe déjà
    const existingUser = await pool.query(
      'SELECT id FROM users WHERE telephone = $1 OR email = $2',
      [telephone, email]
    );

    if (existingUser.rows.length > 0) {
      return NextResponse.json(
        { error: 'Un utilisateur avec ce téléphone ou email existe déjà' },
        { status: 400 }
      );
    }

    // Hasher le mot de passe
    const hashedPassword = await bcrypt.hash(password, 12); // Plus de rounds pour admin

    // Créer l'utilisateur administrateur
    const result = await pool.query(
      `INSERT INTO users (role, nom, prenom, telephone, email, password_hash, verified) 
       VALUES ('admin', $1, $2, $3, $4, $5, true) 
       RETURNING id, nom, prenom, telephone, email, role, created_at`,
      [nom, prenom, telephone, email, hashedPassword]
    );

    const user = result.rows[0];

    return NextResponse.json({
      success: true,
      message: 'Compte administrateur créé avec succès',
      data: {
        id: user.id,
        nom: user.nom,
        prenom: user.prenom,
        telephone: user.telephone,
        email: user.email,
        role: user.role,
        created_at: user.created_at
      }
    });

  } catch (error) {
    console.error('Erreur inscription admin:', error);
    return NextResponse.json(
      { error: 'Erreur serveur lors de l\'inscription' },
      { status: 500 }
    );
  }
}

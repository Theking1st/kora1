import { NextRequest, NextResponse } from 'next/server';
import pool from '../../../../lib/db';

export async function POST(request: NextRequest) {
  try {
    console.log('💰 === DÉBUT PAIEMENT CHAUFFEUR ===');
    
    const { course_id, montant, methode_paiement } = await request.json();
    
    if (!course_id || !montant) {
      return NextResponse.json({
        success: false,
        error: 'ID de course et montant requis'
      }, { status: 400 });
    }

    // Récupérer l'ID du chauffeur depuis le token
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '');
    
    if (!token) {
      return NextResponse.json({
        success: false,
        error: 'Token manquant'
      }, { status: 401 });
    }

    let chauffeurId;
    try {
      const decodedToken = Buffer.from(token, 'base64').toString('utf-8');
      chauffeurId = decodedToken.split(':')[0];
    } catch (error) {
      console.error('💥 Erreur décodage token:', error);
      return NextResponse.json({
        success: false,
        error: 'Token invalide'
      }, { status: 401 });
    }

    console.log('🆔 ID chauffeur:', chauffeurId);
    console.log('📋 Données paiement:', { course_id, montant, methode_paiement });

    try {
      console.log('💾 Insertion paiement...');
      
      // Créer un paiement pour le chauffeur
      const insertPaiementQuery = `
        INSERT INTO paiements (
          course_id, chauffeur_id, montant, commission_kora, 
          montant_net, statut, methode_paiement, created_at
        ) VALUES (
          $1, $2, $3, $4, $5, 'en_attente', $6, CURRENT_TIMESTAMP
        )
      `;

      // Calculer la commission Kora (5%)
      const commission = Math.round(montant * 0.05);
      const montantNet = montant - commission;

      await pool.query(insertPaiementQuery, [
        course_id,
        chauffeurId,
        montant,
        commission,
        montantNet,
        methode_paiement || 'automatique'
      ]);

      // Mettre à jour le statut de la course en "effectuee"
      const updateCourseQuery = `
        UPDATE courses 
        SET statut = 'effectuee'
        WHERE id = $1 AND chauffeur_id = $2
      `;

      await pool.query(updateCourseQuery, [course_id, chauffeurId]);

      const response = {
        success: true,
        message: 'Paiement enregistré avec succès',
        paiement: {
          course_id,
          chauffeur_id: chauffeurId,
          montant,
          commission,
          montant_net: montantNet,
          statut: 'en_attente'
        }
      };

      console.log('✅ Paiement créé:', response);
      console.log('🎯 Course marquée comme effectuee');
      console.log('🔚 === FIN PAIEMENT CHAUFFEUR ===');

      return NextResponse.json(response);

    } catch (error) {
      console.error('💥 Erreur base de données:', error);
      
      return NextResponse.json({
        success: false,
        error: 'Erreur lors du paiement',
        details: error.message
      }, { status: 500 });
    }
  } catch (error: any) {
    console.error('💥 Erreur serveur:', error);
    
    return NextResponse.json({
      success: false,
      error: 'Erreur serveur',
      details: error.message
    }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    console.log('💰 === LISTE PAIEMENTS CHAUFFEUR ===');
    
    // Récupérer l'ID du chauffeur depuis le token
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '');
    
    if (!token) {
      return NextResponse.json({
        success: false,
        error: 'Token manquant'
      }, { status: 401 });
    }

    let chauffeurId;
    try {
      const decodedToken = Buffer.from(token, 'base64').toString('utf-8');
      chauffeurId = decodedToken.split(':')[0];
    } catch (error) {
      return NextResponse.json({
        success: false,
        error: 'Token invalide'
      }, { status: 401 });
    }

    try {
      console.log('🔍 Recherche paiements chauffeur:', chauffeurId);
      
      const query = `
        SELECT 
          p.*,
          c.adresse_depart,
          c.adresse_arrivee,
          c.prix_final,
          cl.nom as client_nom,
          cl.prenom as client_prenom,
          c.created_at as course_date
        FROM paiements p
        LEFT JOIN courses c ON p.course_id = c.id
        LEFT JOIN users cl ON c.client_id = cl.id
        WHERE p.chauffeur_id = $1
        ORDER BY p.created_at DESC
      `;

      const result = await pool.query(query, [chauffeurId]);
      
      console.log(`📋 Paiements trouvés: ${result.rows.length}`);

      return NextResponse.json({
        success: true,
        paiements: result.rows,
        total: result.rows.length
      });

    } catch (error: any) {
      console.error('💥 Erreur base de données:', error);
      
      return NextResponse.json({
        success: false,
        error: 'Erreur lors de la récupération des paiements'
      }, { status: 500 });
    }
  }
}

import { NextRequest, NextResponse } from 'next/server';
import pool from '../../../../../lib/db';

export async function POST(request: NextRequest) {
  try {
    console.log('🔍 === DÉBUT VALIDATION CHAUFFEUR ===');
    
    const body = await request.json();
    console.log('📋 Body brut reçu:', body);
    
    const { chauffeurId, action, reason } = body;

    console.log('📋 Données reçues:', { chauffeurId, action, reason });

    if (!chauffeurId || !action || !['APPROVE', 'REJECT'].includes(action)) {
      console.log('❌ Validation échouée: paramètres invalides');
      return NextResponse.json({
        success: false,
        error: 'Paramètres invalides'
      }, { status: 400 });
    }

    if (action === 'REJECT' && !reason) {
      console.log('❌ Validation échouée: raison manquante pour refus');
      return NextResponse.json({
        success: false,
        error: 'Une raison est obligatoire pour le refus'
      }, { status: 400 });
    }

    console.log('🔄 Connexion à la base de données...');
    // Démarrer une transaction
    const client = await pool.connect();
    console.log('✅ Connexion BD établie');
    
    try {
      await client.query('BEGIN');
      console.log('🔄 Transaction commencée');

      // Vérifier si le chauffeur existe
      console.log('🔍 Vérification de l\'existence du chauffeur:', chauffeurId);
      const checkQuery = 'SELECT id, nom, prenom, verified FROM users WHERE id = $1 AND role = $2';
      console.log('📝 Requête check:', checkQuery);
      const checkResult = await client.query(checkQuery, [chauffeurId, 'chauffeur']);
      
      console.log(`👤 Chauffeurs trouvés: ${checkResult.rows.length}`);
      
      if (checkResult.rows.length === 0) {
        await client.query('ROLLBACK');
        console.log('❌ Chauffeur non trouvé');
        return NextResponse.json({
          success: false,
          error: 'Chauffeur non trouvé'
        }, { status: 404 });
      }

      const chauffeur = checkResult.rows[0];
      console.log('👤 Chauffeur trouvé:', { id: chauffeur.id, nom: chauffeur.nom, verified: chauffeur.verified });

      // Mettre à jour le statut de vérification dans users (table principale)
      console.log('🔄 Mise à jour du statut verified dans users...');
      const updateQuery = 'UPDATE users SET verified = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2';
      console.log('📝 Requête update:', updateQuery);
      const updateResult = await client.query(updateQuery, [action === 'APPROVE', chauffeurId]);
      
      console.log(`✅ Mise à jour users: ${updateResult.rowCount} ligne(s) affectée(s)`);

      // Mettre à jour le statut des documents (temporairement désactivé)
      console.log('🔄 Mise à jour du statut des documents (désactivé temporairement)...');
      // const docUpdateQuery = 'UPDATE documents SET status = $1, verification_comment = $2 WHERE user_id = $3';
      // console.log('📝 Requête documents:', docUpdateQuery);
      // const docUpdateResult = await client.query(docUpdateQuery, [action === 'APPROVE' ? 'en_attente' : 'en_attente', reason || 'Approuvé par admin', chauffeurId]);
      // console.log(`📄 Mise à jour documents: ${docUpdateResult.rowCount} document(s) affecté(s)`);

      // Créer une notification (si la table existe)
      try {
        console.log('🔄 Création de la notification...');
        const notificationQuery = `
          INSERT INTO notifications_chauffeur (chauffeur_id, type, message, date_creation, lue)
          VALUES ($1, $2, $3, CURRENT_TIMESTAMP, false)
        `;
        
        const message = action === 'APPROVE' 
          ? 'Félicitations ! Votre compte chauffeur a été approuvé. Vous pouvez maintenant vous connecter.'
          : `Votre inscription a été refusée. Raison : ${reason}`;
        
        await client.query(notificationQuery, [
          chauffeurId,
          action === 'APPROVE' ? 'APPROVED' : 'REJECTED',
          message
        ]);
        console.log('✅ Notification créée');
      } catch (notifError) {
        console.log('⚠️ Table notifications_chauffeur n\'existe pas, notification non créée:', notifError.message);
      }

      // Journaliser l'action (si la table existe)
      try {
        console.log('🔄 Journalisation de l\'action...');
        const adminId = 'admin_system'; // À remplacer par l'ID de l'admin connecté
        const logQuery = `
          INSERT INTO admin_actions (admin_id, chauffeur_id, action, raison, date_action)
          VALUES ($1, $2, $3, $4, CURRENT_TIMESTAMP)
        `;
        
        await client.query(logQuery, [
          adminId,
          chauffeurId,
          action,
          reason || null
        ]);
        console.log('✅ Action journalisée');
      } catch (logError) {
        console.log('⚠️ Table admin_actions n\'existe pas, action non journalisée:', logError.message);
      }

      await client.query('COMMIT');
      console.log('✅ Transaction validée');

      console.log(`🎯 Chauffeur ${chauffeurId} ${action === 'APPROVE' ? 'approuvé' : 'refusé'} avec succès`);
      console.log('🔚 === FIN VALIDATION CHAUFFEUR ===');

      return NextResponse.json({
        success: true,
        message: action === 'APPROVE' 
          ? 'Chauffeur approuvé avec succès'
          : 'Chauffeur refusé avec succès',
        chauffeur_status: action === 'APPROVE' ? 'APPROVED' : 'REJECTED',
        validation_date: new Date().toISOString()
      });

    } catch (error) {
      await client.query('ROLLBACK');
      console.log('❌ Transaction annulée');
      throw error;
    } finally {
      client.release();
      console.log('🔓 Connexion BD libérée');
    }

  } catch (error: any) {
    console.error('💥 ERREUR VALIDATION CHAUFFEUR:', error);
    console.error('💥 Stack trace:', error.stack);
    console.error('💥 Message:', error.message);
    console.error('💥 Code:', error.code);
    
    return NextResponse.json({
      success: false,
      error: 'Erreur serveur lors de la validation: ' + (error.message || 'Erreur inconnue')
    }, { status: 500 });
  }
}

// Endpoint pour vérifier le statut d'un chauffeur (utilisé par la page d'attente)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const chauffeurId = searchParams.get('chauffeurId');

    if (!chauffeurId) {
      return NextResponse.json({
        success: false,
        error: 'ID du chauffeur requis'
      }, { status: 400 });
    }

    const query = `
      SELECT 
        c.statut, 
        c.raison_refus, 
        c.date_validation,
        u.nom,
        u.prenom
      FROM chauffeurs c
      LEFT JOIN users u ON u.id = c.id
      WHERE c.id = $1
    `;

    const result = await pool.query(query, [chauffeurId]);

    if (result.rows.length === 0) {
      return NextResponse.json({
        success: true,
        statut: 'PENDING',
        raison_refus: null,
        date_validation: null
      });
    }

    const chauffeur = result.rows[0];

    return NextResponse.json({
      success: true,
      statut: chauffeur.statut || 'PENDING',
      raison_refus: chauffeur.raison_refus,
      date_validation: chauffeur.date_validation,
      nom: chauffeur.nom,
      prenom: chauffeur.prenom
    });

  } catch (error: any) {
    console.error('❌ Erreur vérification statut chauffeur:', error);
    
    return NextResponse.json({
      success: false,
      error: 'Erreur serveur: ' + (error.message || 'Erreur inconnue')
    }, { status: 500 });
  }
}

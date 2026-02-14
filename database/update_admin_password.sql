-- ========================================
-- Mise à jour du mot de passe admin existant
-- ========================================

-- 1. Ajouter un mot de passe à l'admin existant
UPDATE users 
SET password = 'KoraAdmin2024!'
WHERE role = 'admin' AND telephone = '690000000';

-- 2. Mettre à jour le téléphone au format camerounais complet
UPDATE users 
SET telephone = '+237690000000'
WHERE role = 'admin' AND telephone = '690000000';

-- 3. Vérifier la mise à jour
SELECT 
    id,
    nom,
    prenom,
    telephone,
    email,
    role,
    verified,
    CASE 
        WHEN password IS NOT NULL THEN '✅ Mot de passe défini'
        ELSE '❌ Mot de passe manquant'
    END as statut_password
FROM users 
WHERE role = 'admin';

-- 4. Créer l'entrée chauffeur si elle n'existe pas
INSERT INTO chauffeurs (id, statut, date_validation)
SELECT id, 'APPROVED', CURRENT_TIMESTAMP
FROM users 
WHERE role = 'admin' AND telephone = '+237690000000'
ON CONFLICT (id) DO NOTHING;

-- 5. Vérifier le statut chauffeur
SELECT 
    u.nom,
    u.prenom,
    u.telephone,
    u.role,
    c.statut as chauffeur_statut,
    c.date_validation
FROM users u
LEFT JOIN chauffeurs c ON c.id = u.id
WHERE u.role = 'admin';

-- ========================================
-- Identifiants de connexion après mise à jour :
-- ========================================
-- Téléphone : +237690000000
-- Mot de passe : KoraAdmin2024!
-- Rôle : admin

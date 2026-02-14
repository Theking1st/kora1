-- ========================================
-- Création du compte administrateur KoraGo
-- ========================================

-- 1. Création de la table users si elle n'existe pas
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    telephone VARCHAR(20) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'client',
    verified BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Création de la table chauffeurs si elle n'existe pas
CREATE TABLE IF NOT EXISTS chauffeurs (
    id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    statut VARCHAR(20) DEFAULT 'PENDING',
    raison_refus TEXT,
    date_validation TIMESTAMP,
    note_moyenne DECIMAL(3,2) DEFAULT 0.0,
    nombre_courses INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Création de la table vehicules si elle n'existe pas
CREATE TABLE IF NOT EXISTS vehicules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    chauffeur_id UUID REFERENCES users(id) ON DELETE CASCADE,
    marque VARCHAR(100) NOT NULL,
    modele VARCHAR(100) NOT NULL,
    annee INTEGER NOT NULL,
    couleur VARCHAR(50) NOT NULL,
    plaque VARCHAR(20) UNIQUE NOT NULL,
    type VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Création de la table documents_chauffeur si elle n'existe pas
CREATE TABLE IF NOT EXISTS documents_chauffeur (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    chauffeur_id UUID REFERENCES users(id) ON DELETE CASCADE,
    type_document VARCHAR(50) NOT NULL,
    nom_fichier VARCHAR(255) NOT NULL,
    contenu TEXT NOT NULL, -- Base64
    type_mime VARCHAR(100) NOT NULL,
    taille INTEGER NOT NULL,
    date_upload TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    statut VARCHAR(20) DEFAULT 'PENDING'
);

-- 5. Création de la table notifications_chauffeur si elle n'existe pas
CREATE TABLE IF NOT EXISTS notifications_chauffeur (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    chauffeur_id UUID REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(20) NOT NULL,
    message TEXT NOT NULL,
    date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    lue BOOLEAN DEFAULT false
);

-- 6. Création de la table admin_actions si elle n'existe pas
CREATE TABLE IF NOT EXISTS admin_actions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_id UUID REFERENCES users(id) ON DELETE SET NULL,
    chauffeur_id UUID REFERENCES users(id) ON DELETE CASCADE,
    action VARCHAR(20) NOT NULL,
    raison TEXT,
    date_action TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 7. Insertion de l'administrateur par défaut
-- Mot de passe : KoraAdmin2024! (en clair pour le développement)
-- En production, utilisez : crypt('KoraAdmin2024!', 'gen_salt('bf8'))
INSERT INTO users (
    nom, 
    prenom, 
    telephone, 
    email, 
    password, 
    role, 
    verified
) VALUES (
    'Administrateur',
    'KoraGo',
    '+237612345678',
    'admin@korago.com',
    'KoraAdmin2024!',
    'admin',
    true
) ON CONFLICT (telephone) DO NOTHING;

-- 8. Création de l'entrée chauffeur pour l'admin
INSERT INTO chauffeurs (
    id, 
    statut, 
    date_validation
) 
SELECT 
    id, 
    'APPROVED', 
    CURRENT_TIMESTAMP
FROM users 
WHERE role = 'admin' 
AND telephone = '+237612345678'
ON CONFLICT (id) DO NOTHING;

-- 9. Création d'index pour optimiser les performances
CREATE INDEX IF NOT EXISTS idx_users_telephone ON users(telephone);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_verified ON users(verified);
CREATE INDEX IF NOT EXISTS idx_chauffeurs_statut ON chauffeurs(statut);
CREATE INDEX IF NOT EXISTS idx_documents_chauffeur_id ON documents_chauffeur(chauffeur_id);
CREATE INDEX IF NOT EXISTS idx_notifications_chauffeur_id ON notifications_chauffeur(chauffeur_id);

-- 10. Vérification de la création
SELECT 
    'Admin créé avec succès' as message,
    u.id,
    u.nom,
    u.prenom,
    u.telephone,
    u.email,
    u.role,
    u.verified,
    u.created_at
FROM users u 
WHERE u.role = 'admin' 
AND u.telephone = '+237612345678';

-- ========================================
-- Instructions d'utilisation :
-- ========================================
-- 
-- 1. Exécutez ce script dans votre base PostgreSQL :
--    psql -d votre_base_de_donnees -f create_admin.sql
--
-- 2. Ou copiez-collez les commandes directement dans psql
--
-- 3. Vérifiez la création avec la requête SELECT à la fin
--
-- 4. L'admin peut maintenant se connecter avec :
--    - Téléphone : +237612345678
--    - Mot de passe : KoraAdmin2024!
--    - Rôle : admin
--
-- ========================================

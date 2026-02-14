-- Nettoyer toutes les tables existantes
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS courses CASCADE;
DROP TABLE IF EXISTS paiements CASCADE;
DROP TABLE IF EXISTS vehicules CASCADE;
DROP TABLE IF EXISTS validations CASCADE;
DROP TABLE IF EXISTS reservations CASCADE;
DROP TABLE IF EXISTS positions CASCADE;
DROP TABLE IF EXISTS avis CASCADE;

-- Créer les tables avec les bonnes contraintes
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    telephone VARCHAR(20) UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role VARCHAR(20) CHECK (role IN ('admin', 'client', 'chauffeur')) NOT NULL,
    verified BOOLEAN DEFAULT false,
    photo_profil_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE clients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    telephone VARCHAR(20) UNIQUE NOT NULL,
    preferences JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE chauffeurs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    permis_conduite VARCHAR(50),
    vehicule_id UUID REFERENCES vehicules(id) ON DELETE CASCADE,
    statut VARCHAR(20) CHECK (statut IN ('en_attente', 'approuve', 'suspendu', 'active')) DEFAULT 'en_attente',
    note_admin TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE vehicules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    marque VARCHAR(50) NOT NULL,
    modele VARCHAR(50) NOT NULL,
    annee INTEGER CHECK (annee >= 1900 AND annee <= 2100),
    couleur VARCHAR(20),
    plaque_immatriculation VARCHAR(20) UNIQUE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE courses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID REFERENCES users(id) ON DELETE CASCADE,
    chauffeur_id UUID REFERENCES users(id) ON DELETE CASCADE,
    vehicule_id UUID REFERENCES vehicules(id) ON DELETE CASCADE,
    depart_lat DECIMAL(10, 8) NOT NULL,
    depart_lng DECIMAL(10, 8) NOT NULL,
    arrivee_lat DECIMAL(10, 8) NOT NULL,
    arrivee_lng DECIMAL(10, 8) NOT NULL,
    adresse_depart TEXT NOT NULL,
    adresse_arrivee TEXT NOT NULL,
    distance_km DECIMAL(8, 3) DEFAULT 0,
    prix_estime DECIMAL(10, 2) DEFAULT 0,
    prix_final DECIMAL(10, 2) NOT NULL,
    statut VARCHAR(30) CHECK (statut IN ('en_attente_acceptation', 'acceptee', 'en_cours', 'terminee', 'annulee', 'refusee')) DEFAULT 'en_attente_acceptation',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    started_at TIMESTAMPTZ,
    ended_at TIMESTAMPTZ,
    note_client INTEGER CHECK (note_client >= 1 AND note_client <= 5),
    note_chauffeur TEXT,
    transaction_id TEXT UNIQUE
);

CREATE TABLE paiements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
    chauffeur_id UUID REFERENCES users(id) ON DELETE CASCADE,
    montant DECIMAL(10, 2) NOT NULL,
    commission_kora DECIMAL(5, 2) DEFAULT 0,
    montant_net DECIMAL(10, 2) NOT NULL,
    statut VARCHAR(20) CHECK (statut IN ('en_attente', 'effectue', 'echec')) DEFAULT 'en_attente',
    methode_paiement VARCHAR(50) DEFAULT 'automatique',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    processed_at TIMESTAMPTZ,
    transaction_id TEXT
);

-- Index pour optimiser les performances
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_telephone ON users(telephone);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_courses_chauffeur ON courses(chauffeur_id);
CREATE INDEX idx_courses_client ON courses(client_id);
CREATE INDEX idx_courses_statut ON courses(statut);
CREATE INDEX idx_courses_created_at ON courses(created_at DESC);
CREATE INDEX idx_paiements_chauffeur ON paiements(chauffeur_id);
CREATE INDEX idx_paiements_course ON paiements(course_id);
CREATE INDEX idx_paiements_statut ON paiements(statut);
CREATE INDEX idx_paiements_created_at ON paiements(created_at DESC);

-- Insérer les données de test
INSERT INTO users (id, nom, prenom, email, telephone, password, role, verified, created_at) VALUES
-- Admin
('550e8400-e29b-41d4-a716-446655440000', 'Admin', 'KoraGo', 'admin@korago.com', '+237123456789', 'admin123', true, NOW()),
-- Clients
('550e8400-e29b-41d4-a716-446655440001', 'Client', 'Test', 'client1@korago.com', '+237677123456', 'client123', true, NOW()),
('550e8400-e29b-41d4-a716-446655440002', 'Client', 'Test', 'client2@korago.com', '+237677123457', 'client123', true, NOW()),
-- Chauffeurs
('03144896-69a4-4eab-82a4-660ae2734408', 'Chauffeur', 'Paul', 'paul1er', 'leroipaul8er@gmail.com', '+237695961090', 'chauffeur123', true, NOW()),
('550e8400-e29b-41d4-a716-446655440003', 'Chauffeur', 'Marie', 'marie1er', 'marie1er@gmail.com', '+237677123458', 'chauffeur123', true, NOW()),
('550e8400-e29b-41d4-a716-446655440004', 'Chauffeur', 'Jean', 'jean1er', 'jean1er@gmail.com', '+237677123459', 'chauffeur123', true, NOW());

-- Véhicules
INSERT INTO vehicules (id, marque, modele, annee, couleur, plaque_immatriculation, created_at) VALUES
('veh-001', 'Toyota', 'Camry', 2020, 'Blanc', 'CE1234AB', NOW()),
('veh-002', 'Honda', 'Civic', 2019, 'Noir', 'CE5678EF', NOW()),
('veh-003', 'Mercedes', 'Classe E', 2018, 'Gris', 'CE7892GH', NOW());

-- Courses de test
INSERT INTO courses (id, client_id, chauffeur_id, vehicule_id, depart_lat, depart_lng, arrivee_lat, arrivee_lng, adresse_depart, adresse_arrivee, distance_km, prix_estime, prix_final, statut, created_at) VALUES
-- Courses en attente
('course-001', '550e8400-e29b-41d4-a716-446655440001', '03144896-69a4-4eab-82a4-660ae2734408', 'veh-003', 4.0483, 9.7043, 4.0485, 9.7045, 'Douala, Bonanjo', 'Douala, Akwa', 5.2, 1500, 5200, 'en_attente_acceptation', NOW()),
('course-002', '550e8400-e29b-41d4-a716-446655440001', '03144896-69a4-4eab-82a4-660ae2734408', 'veh-002', 4.0482, 9.7042, 4.0486, 9.7046, 'Douala, Bali', 'Douala, Deido', 3.8, 1800, 3600, 'en_attente_acceptation', NOW()),
('course-003', '550e8400-e29b-41d4-a716-446655440001', '03144896-69a4-4eab-82a4-660ae2734408', 'veh-001', 4.0487, 9.7043, 4.0489, 9.7049, 'Douala, New Bell', 'Douala, Bepanda', 2.5, 2500, 'en_attente_acceptation', NOW()),
-- Courses acceptées
('course-004', '550e8400-e29b-41d4-a716-446655440013', '03144896-69a4-4eab-82a4-660ae2734408', 'veh-002', 4.0482, 9.7042, 4.0486, 9.7047, 'Douala, Makepe', 'Douala, Bonapriso', 1.8, 1600, 'acceptee', NOW()),
-- Courses en cours
('course-005', '550e8400-e29b-41d4-a716-446655440014', '03144896-69a4-4eab-82a4-660ae2734408', 'veh-003', 4.0487, 9.7043, 4.0489, 9.7049, 'Douala, Yaoundé, Ngousso', 1.2, 1200, 'en_cours', NOW()),
-- Courses terminées
('course-006', '550e8400-e29b-41d4-a716-446655440015', '03144896-69a4-4eab-82a4-660ae2734408', 'veh-001', 4.0487, 9.7043, 4.0489, 9.7049, 'Douala, Tsinga', 'Douala, Mokolo', 0.8, 800, 'terminee', NOW(), 5);

-- Paiements de test
INSERT INTO paiements (id, course_id, chauffeur_id, montant, commission_kora, montant_net, statut, methode_paiement, created_at) VALUES
-- Paiements en attente
('pai-001', 'course-001', '03144896-69a4-4eab-82a4-660ae2734408', 100, 5, 95, 'en_attente', 'automatique', NOW()),
('pai-002', 'course-002', '03144896-69a4-4eab-82a4-660ae2734408', 180, 9, 171, 'en_attente', 'automatique', NOW()),
-- Paiements effectués
('pai-003', 'course-004', '03144896-69a4-4eab-82a4-660ae2734408', 80, 4, 76, 'effectue', 'automatique', NOW()),
('pai-004', 'course-005', '03144896-69a4-4eab-82a4-660ae2734408', 120, 6, 114, 'effectue', 'automatique', NOW()),
('pai-005', 'course-006', '550e8400-e29b-41d4-a716-446655440015', '03144896-69a4-4eab-82a4-660ae2734408', 3500, 175, 3325, 'effectue', 'automatique', NOW(), 'paiement_mobile');

-- Validation des chauffeurs (pour admin)
INSERT INTO chauffeurs (id, user_id, permis_conduite, vehicule_id, statut, note_admin, created_at) VALUES
('chauff-001', '03144896-69a4-4eab-82a4-660ae2734408', 'permis_B', 'veh-003', 'approuve', 'Excellent chauffeur', NOW()),
('chauffeur002', '550e8400-e29b-41d4-a716-446655440003', '03144896-69a4-4eab-82a4-660ae2734408', 'permis_A', 'veh-002', 'approuve', 'Bon niveau', NOW()),
('chauffeur003', '550e8400-e29b-41d4-a716-446655440004', '03144896-69a4-4eab-82a4-660ae2734408', 'permis_B', 'veh-001', 'en_attente', 'Nouveau chauffeur', NOW()),
('chauffeur004', '550e8400-e29b-41d4-a716-446655440014', '03144896-69a4-4eab-82a4-660ae2734408', 'permis_A', 'veh-002', 'en_attente', 'En formation', NOW());

-- Afficher les données insérées
SELECT 'Utilisateurs créés:', COUNT(*) as nb_users FROM users;
SELECT 'Courses créées:', COUNT(*) as nb_courses FROM courses;
SELECT 'Véhicules créés:', COUNT(*) as nb_vehicules FROM vehicules;
SELECT 'Paiements créés:', COUNT(*) as nb_paiements FROM paiements;
SELECT 'Chauffeurs créés:', COUNT(*) as nb_chauffeurs FROM chauffeurs;

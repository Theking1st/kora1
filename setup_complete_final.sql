-- ========================================
-- SETUP COMPLET KORAGO - VERSION FINALE
-- ========================================

-- Étape 1: Créer toutes les tables nécessaires
-- ========================================

-- Créer la table des véhicules si elle n'existe pas
CREATE TABLE IF NOT EXISTS vehicules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    marque VARCHAR(50) NOT NULL,
    modele VARCHAR(50) NOT NULL,
    annee INTEGER CHECK (annee >= 1900 AND annee <= 2100),
    couleur VARCHAR(20),
    plaque_immatriculation VARCHAR(20) UNIQUE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Créer la table des chauffeurs si elle n'existe pas
CREATE TABLE IF NOT EXISTS chauffeurs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    permis_conduite VARCHAR(50),
    vehicule_id UUID REFERENCES vehicules(id) ON DELETE CASCADE,
    statut VARCHAR(20) CHECK (statut IN ('en_attente', 'approuve', 'suspendu', 'active')) DEFAULT 'en_attente',
    note_admin TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Créer la table des clients si elle n'existe pas
CREATE TABLE IF NOT EXISTS clients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    telephone VARCHAR(20) UNIQUE NOT NULL,
    preferences JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Étape 2: Nettoyer toutes les tables
-- ========================================

TRUNCATE TABLE users CASCADE;
TRUNCATE TABLE courses CASCADE;
TRUNCATE TABLE paiements CASCADE;
TRUNCATE TABLE vehicules CASCADE;
TRUNCATE TABLE chauffeurs CASCADE;
TRUNCATE TABLE clients CASCADE;

-- Étape 3: Insérer les données de simulation
-- ========================================

-- UTILISATEURS DE TEST
INSERT INTO users (id, nom, prenom, email, telephone, password, role, verified, created_at) VALUES
-- ADMIN
('550e8400-e29b-41d4-a716-446655440000', 'Admin', 'KoraGo', 'admin@korago.com', '+237123456789', 'admin123', 'admin', true, NOW()),

-- CLIENTS
('550e8400-e29b-41d4-a716-446655440001', 'Martin', 'Dupont', 'martin.dupont@email.com', '+237677123456', 'client123', 'client', true, NOW()),
('550e8400-e29b-41d4-a716-446655440002', 'Sophie', 'Durand', 'sophie.durand@email.com', '+237677123457', 'client123', 'client', true, NOW()),
('550e8400-e29b-41d4-a716-446655440003', 'Pierre', 'Martin', 'pierre.martin@email.com', '+237677123458', 'client123', 'client', true, NOW()),
('550e8400-e29b-41d4-a716-446655440004', 'Marie', 'Claire', 'marie.claire@email.com', '+237677123459', 'client123', 'client', true, NOW()),
('550e8400-e29b-41d4-a716-446655440005', 'Jean', 'Petit', 'jean.petit@email.com', '+237677123460', 'client123', 'client', true, NOW()),

-- CHAUFFEURS
('03144896-69a4-4eab-82a4-660ae2734408', 'Chauffeur', 'Paul', 'paul1er', 'leroipaul8er@gmail.com', '+237695961090', 'chauffeur', true, NOW()),
('550e8400-e29b-41d4-a716-446655440006', 'Chauffeur', 'Marie', 'marie1er', 'marie1er@gmail.com', '+237677123461', 'chauffeur123', 'chauffeur', true, NOW()),
('550e8400-e29b-41d4-a716-446655440007', 'Chauffeur', 'Jean', 'jean1er', 'jean1er@gmail.com', '+237677123462', 'chauffeur123', 'chauffeur', true, NOW()),
('550e8400-e29b-41d4-a716-446655440008', 'Chauffeur', 'Luc', 'luc1er', 'luc1er@gmail.com', '+237677123463', 'chauffeur123', 'chauffeur', true, NOW());

-- VÉHICULES
INSERT INTO vehicules (id, marque, modele, annee, couleur, plaque_immatriculation, created_at) VALUES
('veh-001', 'Toyota', 'Camry', 2020, 'Blanc', 'CE1234AB', NOW()),
('veh-002', 'Honda', 'Civic', 2019, 'Gris', 'CE5678EF', NOW()),
('veh-003', 'Mercedes', 'Classe E', 2021, 'Noir', 'CE7892GH', NOW()),
('veh-004', 'BMW', 'Série 3', 2020, 'Bleu', 'CE3456IJ', NOW()),
('veh-005', 'Renault', 'Clio', 2022, 'Rouge', 'CE9012KL', NOW()),
('veh-006', 'Peugeot', '308', 2021, 'Argent', 'CE6789MN', NOW());

-- COURSES DE SIMULATION
INSERT INTO courses (id, client_id, chauffeur_id, vehicule_id, depart_lat, depart_lng, arrivee_lat, arrivee_lng, adresse_depart, adresse_arrivee, distance_km, prix_estime, prix_final, statut, created_at) VALUES
-- Courses en attente d'acceptation
('course-001', '550e8400-e29b-41d4-a716-446655440001', '03144896-69a4-4eab-82a4-660ae2734408', 'veh-003', 4.0483, 9.7043, 4.0485, 9.7045, 'Douala, Bonanjo', 'Douala, Akwa', 5.2, 1500, 5200, 'en_attente_acceptation', NOW()),
('course-002', '550e8400-e29b-41d4-a716-446655440002', '03144896-69a4-4eab-82a4-660ae2734408', 'veh-003', 4.0482, 9.7042, 4.0486, 9.7046, 'Douala, Bali', 'Douala, Deido', 3.8, 1800, 3600, 'en_attente_acceptation', NOW()),
('course-003', '550e8400-e29b-41d4-a716-446655440003', '03144896-69a4-4eab-82a4-660ae2734408', 'veh-003', 4.0487, 9.7043, 4.0489, 9.7049, 'Douala, New Bell', 'Douala, Bepanda', 2.5, 2500, 'en_attente_acceptation', NOW()),

-- Courses acceptées
('course-004', '550e8400-e29b-41d4-a716-446655440004', '03144896-69a4-4eab-82a4-660ae2734408', 'veh-003', 4.0482, 9.7042, 4.0486, 9.7047, 'Douala, Makepe', 'Douala, Bonapriso', 1.8, 1600, 'acceptee', NOW()),
('course-005', '550e8400-e29b-41d4-a716-446655440005', '03144896-69a4-4eab-82a4-660ae2734408', 'veh-003', 4.0487, 9.7043, 4.0489, 9.7049, 'Douala, Yaoundé, Ngousso', 1.2, 1200, 'acceptee', NOW()),

-- Courses en cours
('course-006', '550e8400-e29b-41d4-a716-446655440001', '03144896-69a4-4eab-82a4-660ae2734408', 'veh-003', 4.0487, 9.7043, 4.0489, 9.7049, 'Douala, Tsinga', 'Douala, Mokolo', 0.8, 800, 'en_cours', NOW(), NOW()),

-- Courses terminées
('course-007', '550e8400-e29b-41d4-a716-446655440002', '03144896-69a4-4eab-82a4-660ae2734408', 'veh-003', 4.0487, 9.7043, 4.0489, 9.7049, 'Douala, Bastos', 'Douala, Mokolo', 1.5, 1500, 'terminee', NOW() - INTERVAL '2 hours', NOW() - INTERVAL '1 hour', NOW(), 5),
('course-008', '550e8400-e29b-41d4-a716-446655440003', '03144896-69a4-4eab-82a4-660ae2734408', 'veh-003', 4.0487, 9.7043, 4.0489, 9.7049, 'Douala, Ngousso', 'Douala, Tsinga', 2.1, 2100, 'terminee', NOW() - INTERVAL '4 hours', NOW() - INTERVAL '3 hours', NOW(), 4),
('course-009', '550e8400-e29b-41d4-a716-446655440004', '03144896-69a4-4eab-82a4-660ae2734408', 'veh-003', 4.0487, 9.7043, 4.0489, 9.7049, 'Douala, Mokolo', 'Douala, Bastos', 3.2, 3200, 'terminee', NOW() - INTERVAL '6 hours', NOW() - INTERVAL '5 hours', NOW(), 5),

-- Courses refusées
('course-010', '550e8400-e29b-41d4-a716-446655440005', '03144896-69a4-4eab-82a4-660ae2734408', 'veh-003', 4.0487, 9.7043, 4.0489, 9.7049, 'Douala, Makepe', 'Douala, Bepanda', 1.8, 1800, 'refusee', NOW() - INTERVAL '1 hour'),

-- Courses pour autres chauffeurs
('course-011', '550e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440006', 'veh-002', 4.0483, 9.7043, 4.0485, 9.7045, 'Douala, Bonanjo', 'Douala, Akwa', 5.2, 1500, 'en_attente_acceptation', NOW()),
('course-012', '550e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440007', 'veh-004', 4.0482, 9.7042, 4.0486, 9.7046, 'Douala, Bali', 'Douala, Deido', 3.8, 1800, 'en_cours', NOW(), NOW());

-- PAIEMENTS DE SIMULATION
INSERT INTO paiements (id, course_id, chauffeur_id, montant, commission_kora, montant_net, statut, methode_paiement, created_at) VALUES
-- Paiements en attente
('pai-001', 'course-006', '03144896-69a4-4eab-82a4-660ae2734408', 800, 40, 760, 'en_attente', 'automatique', NOW()),
('pai-002', 'course-011', '550e8400-e29b-41d4-a716-446655440006', 1500, 75, 1425, 'en_attente', 'automatique', NOW()),

-- Paiements effectués
('pai-003', 'course-007', '03144896-69a4-4eab-82a4-660ae2734408', 1500, 75, 1425, 'effectue', 'automatique', NOW() - INTERVAL '1 hour', NOW()),
('pai-004', 'course-008', '03144896-69a4-4eab-82a4-660ae2734408', 2100, 105, 1995, 'effectue', 'automatique', NOW() - INTERVAL '2 hours', NOW()),
('pai-005', 'course-009', '03144896-69a4-4eab-82a4-660ae2734408', 3200, 160, 3040, 'effectue', 'automatique', NOW() - INTERVAL '3 hours', NOW()),

-- Paiements échoués
('pai-006', 'course-010', '03144896-69a4-4eab-82a4-660ae2734408', 1800, 90, 1710, 'echec', 'automatique', NOW() - INTERVAL '30 minutes');

-- CHAUFFEURS VALIDÉS
INSERT INTO chauffeurs (id, user_id, permis_conduite, vehicule_id, statut, note_admin, created_at) VALUES
('chauff-001', '03144896-69a4-4eab-82a4-660ae2734408', 'permis_B_123456', 'veh-003', 'approuve', 'Excellent chauffeur, très ponctuel', NOW()),
('chauff-002', '550e8400-e29b-41d4-a716-446655440006', 'permis_B_789012', 'veh-002', 'approuve', 'Bon niveau de service', NOW()),
('chauff-003', '550e8400-e29b-41d4-a716-446655440007', 'permis_B_345678', 'veh-004', 'approuve', 'Chauffeur expérimenté', NOW()),
('chauff-004', '550e8400-e29b-41d4-a716-446655440008', 'permis_B_901234', 'veh-005', 'en_attente', 'Nouveau chauffeur en formation', NOW());

-- CLIENTS PRÉFÉRENCES
INSERT INTO clients (id, user_id, telephone, preferences, created_at) VALUES
('client-001', '550e8400-e29b-41d4-a716-446655440001', '+237677123456', '{"vehicule_prefere": "Mercedes", "paiement": "mobile", "notes": "Client fidèle"}', NOW()),
('client-002', '550e8400-e29b-41d4-a716-446655440002', '+237677123457', '{"vehicule_prefere": "BMW", "paiement": "carte", "notes": "Préfère les trajets courts"}', NOW()),
('client-003', '550e8400-e29b-41d4-a716-446655440003', '+237677123458', '{"vehicule_prefere": "Toyota", "paiement": "espece", "notes": "Client régulier"}', NOW());

-- Étape 4: Afficher les statistiques
-- ========================================

SELECT '=== SETUP KORAGO TERMINÉ AVEC SUCCÈS ===' AS message;
SELECT 'Utilisateurs créés :', COUNT(*) as nb_users FROM users;
SELECT 'Courses créées :', COUNT(*) as nb_courses FROM courses;
SELECT 'Paiements créés :', COUNT(*) as nb_paiements FROM paiements;
SELECT 'Véhicules créés :', COUNT(*) as nb_vehicules FROM vehicules;
SELECT 'Chauffeurs validés :', COUNT(*) as nb_chauffeurs FROM chauffeurs;
SELECT 'Clients enregistrés :', COUNT(*) as nb_clients FROM clients;

-- Répartition des courses par statut
SELECT 'Répartition des courses par statut :';
SELECT statut, COUNT(*) as nb_courses FROM courses GROUP BY statut ORDER BY nb_courses DESC;

-- Répartition des paiements par statut
SELECT 'Répartition des paiements par statut :';
SELECT statut, COUNT(*) as nb_paiements FROM paiements GROUP BY statut ORDER BY nb_paiements DESC;

-- Courses par chauffeur
SELECT 'Courses par chauffeur :';
SELECT u.nom, COUNT(*) as nb_courses FROM courses c JOIN users u ON c.chauffeur_id = u.id GROUP BY u.nom ORDER BY nb_courses DESC;

SELECT '=== BASE DE DONNÉES KORAGO PRÊTE POUR LES TESTS ===' AS final_message;

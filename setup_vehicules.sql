-- Créer la table des véhicules
CREATE TABLE vehicules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    marque VARCHAR(50) NOT NULL,
    modele VARCHAR(50) NOT NULL,
    annee INTEGER CHECK (annee >= 1900 AND annee <= 2100),
    couleur VARCHAR(20),
    plaque_immatriculation VARCHAR(20) UNIQUE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insérer des véhicules de test
INSERT INTO vehicules (id, marque, modele, annee, couleur, plaque_immatriculation, created_at) VALUES
('veh-001', 'Toyota', 'Camry', 2020, 'Blanc', 'CE1234AB', NOW()),
('veh-002', 'Honda', 'Civic', 2018, 'Gris', 'CE5678EF', NOW()),
('veh-003', 'Mercedes', 'Classe E', 2019, 'Noir', 'CE7892GH', NOW()),
('veh-004', 'Mercedes', 'Classe S', 2020, 'Noir', 'CE7892GH', NOW()),
('veh-005', 'BMW', 'Série 3', 2017, 'Bleu', 'CE5678EF', NOW()),
('veh-006', 'Renault', 'Clio', 2021, 'Rouge', 'CE1234AB', NOW());

-- Index pour optimiser les requêtes
CREATE INDEX IF NOT EXISTS idx_vehicules_marque ON vehicules(marque);
CREATE INDEX IF NOT EXISTS idx_vehicules_modele ON vehicules(modele);
CREATE INDEX IF NOT EXISTS idx_vehicules_annee ON vehicules(annee);

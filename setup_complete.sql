-- Script complet de setup pour KoraGo
-- Exécuter tous les scripts de configuration

-- Nettoyer la base de données
TRUNCATE TABLE users CASCADE;
TRUNCATE TABLE courses CASCADE;
TRUNCATE TABLE paiements CASCADE;
TRUNCATE TABLE vehicules CASCADE;
TRUNCATE TABLE chauffeurs CASCADE;
TRUNCATE TABLE clients CASCADE;

-- Exécuter le script de la base de données
\i setup_database.sql

-- Exécuter le script des véhicules
\i setup_vehicules.sql

-- Créer les tables avec les contraintes correctes
-- Pour éviter les erreurs de contraintes étrangères

-- Message de confirmation
SELECT 'Configuration KoraGo terminée avec succès !' AS message;

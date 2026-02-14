-- Script d'insertion de données de test pour KoraGo
-- Exécuter après avoir créé la base de données et les tables

-- Insérer des chauffeurs en attente avec leurs documents et véhicules
INSERT INTO users (nom, prenom, telephone, email, password, role, verified, created_at) VALUES
('Tchamba', 'Pierre', '+237677123458', 'pierre.tchamba@email.com', 'password123', 'chauffeur', false, CURRENT_TIMESTAMP),
('Etoa', 'Marie', '+237677123459', 'marie.etoa@email.com', 'password123', 'chauffeur', false, CURRENT_TIMESTAMP),
('Nkoulou', 'Jean', '+237677123460', 'jean.nkoulou@email.com', 'password123', 'chauffeur', false, CURRENT_TIMESTAMP),
('Mbarga', 'Sophie', '+237677123461', 'sophie.mbarga@email.com', 'password123', 'chauffeur', false, CURRENT_TIMESTAMP),
('Kamga', 'Paul', '+237677123462', 'paul.kamga@email.com', 'password123', 'chauffeur', false, CURRENT_TIMESTAMP)
RETURNING id, nom, prenom, telephone, email;

-- Insérer les informations des véhicules pour chaque chauffeur
INSERT INTO vehicules (chauffeur_id, marque, modele, annee, couleur, plaque, type, created_at) VALUES
((SELECT id FROM users WHERE telephone = '+237677123458'), 'Toyota', 'Camry', 2020, 'Noir', 'CE 1234 AB', 'berline', CURRENT_TIMESTAMP),
((SELECT id FROM users WHERE telephone = '+237677123459'), 'Honda', 'Accord', 2019, 'Blanc', 'CE 5678 CD', 'berline', CURRENT_TIMESTAMP),
((SELECT id FROM users WHERE telephone = '+237677123460'), 'Hyundai', 'Elantra', 2021, 'Gris', 'CE 9012 EF', 'berline', CURRENT_TIMESTAMP),
((SELECT id FROM users WHERE telephone = '+237677123461'), 'Nissan', 'Sentra', 2022, 'Bleu', 'CE 3456 GH', 'berline', CURRENT_TIMESTAMP),
((SELECT id FROM users WHERE telephone = '+237677123462'), 'Kia', 'Rio', 2020, 'Rouge', 'CE 7890 IJ', 'berline', CURRENT_TIMESTAMP);

-- Insérer les statuts des chauffeurs (PENDING par défaut)
INSERT INTO chauffeurs (id, statut, date_validation) VALUES
((SELECT id FROM users WHERE telephone = '+237677123458'), 'PENDING', NULL),
((SELECT id FROM users WHERE telephone = '+237677123459'), 'PENDING', NULL),
((SELECT id FROM users WHERE telephone = '+237677123460'), 'PENDING', NULL),
((SELECT id FROM users WHERE telephone = '+237677123461'), 'PENDING', NULL),
((SELECT id FROM users WHERE telephone = '+237677123462'), 'PENDING', NULL);

-- Insérer des documents pour chaque chauffeur
-- Documents pour Pierre Tchamba
INSERT INTO documents_chauffeur (chauffeur_id, type_document, nom_fichier, contenu, type_mime, taille, date_upload, statut) VALUES
((SELECT id FROM users WHERE telephone = '+237677123458'), 'carte_identite', 'cni_pierre_tchamba.jpg', 'base64_image_data_placeholder_1', 'image/jpeg', 245760, CURRENT_TIMESTAMP, 'PENDING'),
((SELECT id FROM users WHERE telephone = '+237677123458'), 'permis_conduire', 'permis_pierre_tchamba.jpg', 'base64_image_data_placeholder_2', 'image/jpeg', 384512, CURRENT_TIMESTAMP, 'PENDING'),
((SELECT id FROM users WHERE telephone = '+237677123458'), 'carte_grise', 'carte_grise_tchamba.pdf', 'base64_pdf_data_placeholder_1', 'application/pdf', 524288, CURRENT_TIMESTAMP, 'PENDING'),
((SELECT id FROM users WHERE telephone = '+237677123458'), 'photo_vehicule', 'vehicule_pierre.jpg', 'base64_image_data_placeholder_3', 'image/jpeg', 786432, CURRENT_TIMESTAMP, 'PENDING');

-- Documents pour Marie Etoa
INSERT INTO documents_chauffeur (chauffeur_id, type_document, nom_fichier, contenu, type_mime, taille, date_upload, statut) VALUES
((SELECT id FROM users WHERE telephone = '+237677123459'), 'carte_identite', 'cni_marie_etoa.jpg', 'base64_image_data_placeholder_4', 'image/jpeg', 262144, CURRENT_TIMESTAMP, 'PENDING'),
((SELECT id FROM users WHERE telephone = '+237677123459'), 'permis_conduire', 'permis_marie_etoa.jpg', 'base64_image_data_placeholder_5', 'image/jpeg', 401408, CURRENT_TIMESTAMP, 'PENDING'),
((SELECT id FROM users WHERE telephone = '+237677123459'), 'carte_grise', 'carte_grise_etoa.pdf', 'base64_pdf_data_placeholder_2', 'application/pdf', 589824, CURRENT_TIMESTAMP, 'PENDING'),
((SELECT id FROM users WHERE telephone = '+237677123459'), 'photo_vehicule', 'vehicule_marie.jpg', 'base64_image_data_placeholder_6', 'image/jpeg', 917504, CURRENT_TIMESTAMP, 'PENDING');

-- Documents pour Jean Nkoulou
INSERT INTO documents_chauffeur (chauffeur_id, type_document, nom_fichier, contenu, type_mime, taille, date_upload, statut) VALUES
((SELECT id FROM users WHERE telephone = '+237677123460'), 'carte_identite', 'cni_jean_nkoulou.jpg', 'base64_image_data_placeholder_7', 'image/jpeg', 288614, CURRENT_TIMESTAMP, 'PENDING'),
((SELECT id FROM users WHERE telephone = '+237677123460'), 'permis_conduire', 'permis_jean_nkoulou.jpg', 'base64_image_data_placeholder_8', 'image/jpeg', 425984, CURRENT_TIMESTAMP, 'PENDING'),
((SELECT id FROM users WHERE telephone = '+237677123460'), 'carte_grise', 'carte_grise_jean.pdf', 'base64_pdf_data_placeholder_3', 'application/pdf', 655360, CURRENT_TIMESTAMP, 'PENDING'),
((SELECT id FROM users WHERE telephone = '+237677123460'), 'photo_vehicule', 'vehicule_jean.jpg', 'base64_image_data_placeholder_9', 'image/jpeg', 1048576, CURRENT_TIMESTAMP, 'PENDING');

-- Documents pour Sophie Mbarga
INSERT INTO documents_chauffeur (chauffeur_id, type_document, nom_fichier, contenu, type_mime, taille, date_upload, statut) VALUES
((SELECT id FROM users WHERE telephone = '+237677123461'), 'carte_identite', 'cni_sophie_mbarga.jpg', 'base64_image_data_placeholder_10', 'image/jpeg', 314572, CURRENT_TIMESTAMP, 'PENDING'),
((SELECT id FROM users WHERE telephone = '+237677123461'), 'permis_conduire', 'permis_sophie_mbarga.jpg', 'base64_image_data_placeholder_11', 'image/jpeg', 458752, CURRENT_TIMESTAMP, 'PENDING'),
((SELECT id FROM users WHERE telephone = '+237677123461'), 'carte_grise', 'carte_grise_mbarga.pdf', 'base64_pdf_data_placeholder_4', 'application/pdf', 720896, CURRENT_TIMESTAMP, 'PENDING'),
((SELECT id FROM users WHERE telephone = '+237677123461'), 'photo_vehicule', 'vehicule_sophie.jpg', 'base64_image_data_placeholder_12', 'image/jpeg', 1310720, CURRENT_TIMESTAMP, 'PENDING');

-- Documents pour Paul Kamga
INSERT INTO documents_chauffeur (chauffeur_id, type_document, nom_fichier, contenu, type_mime, taille, date_upload, statut) VALUES
((SELECT id FROM users WHERE telephone = '+237677123462'), 'carte_identite', 'cni_paul_kamga.jpg', 'base64_image_data_placeholder_13', 'image/jpeg', 278528, CURRENT_TIMESTAMP, 'PENDING'),
((SELECT id FROM users WHERE telephone = '+237677123462'), 'permis_conduire', 'permis_paul_kamga.jpg', 'base64_image_data_placeholder_14', 'image/jpeg', 393216, CURRENT_TIMESTAMP, 'PENDING'),
((SELECT id FROM users WHERE telephone = '+237677123462'), 'carte_grise', 'carte_grise_kamga.pdf', 'base64_pdf_data_placeholder_5', 'application/pdf', 655360, CURRENT_TIMESTAMP, 'PENDING'),
((SELECT id FROM users WHERE telephone = '+237677123462'), 'photo_vehicule', 'vehicule_paul.jpg', 'base64_image_data_placeholder_15', 'image/jpeg', 1572864, CURRENT_TIMESTAMP, 'PENDING');

-- Insérer des clients pour les tests
INSERT INTO users (nom, prenom, telephone, email, password, role, verified, created_at) VALUES
('Martin', 'Alice', '+237677123470', 'alice.martin@email.com', 'password123', 'client', true, CURRENT_TIMESTAMP),
('Bernard', 'Luc', '+237677123471', 'luc.bernard@email.com', 'password123', 'client', true, CURRENT_TIMESTAMP),
('Charles', 'Emma', '+237677123472', 'emma.charles@email.com', 'password123', 'client', true, CURRENT_TIMESTAMP),
('Dupont', 'Louis', '+237677123473', 'louis.dupont@email.com', 'password123', 'client', true, CURRENT_TIMESTAMP),
('Leroy', 'Chloe', '+237677123474', 'chloe.leroy@email.com', 'password123', 'client', true, CURRENT_TIMESTAMP);

-- Insérer quelques courses de test
INSERT INTO courses (client_id, chauffeur_id, depart_lat, depart_lng, arrivee_lat, arrivee_lng, distance_km, tarif, statut, date_course, created_at) VALUES
((SELECT id FROM users WHERE telephone = '+237677123470'), (SELECT id FROM users WHERE telephone = '+237677123458'), 4.0583, 9.7143, 4.0650, 9.7200, 5.2, 2500, 'terminee', CURRENT_TIMESTAMP - INTERVAL '2 hours', CURRENT_TIMESTAMP - INTERVAL '2 hours'),
((SELECT id FROM users WHERE telephone = '+237677123471'), (SELECT id FROM users WHERE telephone = '+237677123459'), 4.0500, 9.7000, 4.0800, 9.7500, 8.7, 4200, 'terminee', CURRENT_TIMESTAMP - INTERVAL '5 hours', CURRENT_TIMESTAMP - INTERVAL '5 hours'),
((SELECT id FROM users WHERE telephone = '+237677123472'), (SELECT id FROM users WHERE telephone = '+237677123460'), 4.0450, 9.6900, 4.0900, 9.7800, 12.3, 5800, 'en_cours', CURRENT_TIMESTAMP - INTERVAL '30 minutes', CURRENT_TIMESTAMP - INTERVAL '30 minutes');

-- Insérer des notifications de test
INSERT INTO notifications_chauffeur (chauffeur_id, type, message, date_creation, lue) VALUES
((SELECT id FROM users WHERE telephone = '+237677123458'), 'APPROVED', 'Félicitations ! Votre compte chauffeur a été approuvé. Vous pouvez maintenant vous connecter.', CURRENT_TIMESTAMP - INTERVAL '1 day', true),
((SELECT id FROM users WHERE telephone = '+237677123459'), 'REJECTED', 'Votre inscription a été refusée. Raison : Documents incomplets.', CURRENT_TIMESTAMP - INTERVAL '2 days', true),
((SELECT id FROM users WHERE telephone = '+237677123460'), 'INFO', 'Nouvelle course disponible dans votre secteur.', CURRENT_TIMESTAMP - INTERVAL '3 hours', false);

-- Insérer des actions admin de test
INSERT INTO admin_actions (admin_id, chauffeur_id, action, raison, date_action) VALUES
('admin_system', (SELECT id FROM users WHERE telephone = '+237677123458'), 'APPROVE', 'Documents validés et complets', CURRENT_TIMESTAMP - INTERVAL '1 day'),
('admin_system', (SELECT id FROM users WHERE telephone = '+237677123459'), 'REJECT', 'Carte grise illisible', CURRENT_TIMESTAMP - INTERVAL '2 days'),
('admin_system', (SELECT id FROM users WHERE telephone = '+237677123460'), 'PENDING', 'En cours de vérification', CURRENT_TIMESTAMP - INTERVAL '3 hours');

-- Afficher un résumé des données insérées
DO $$
BEGIN
    DECLARE 
        chauffeurs_count INTEGER;
        clients_count INTEGER;
        courses_count INTEGER;
        documents_count INTEGER;
    BEGIN
        SELECT COUNT(*) INTO chauffeurs_count FROM users WHERE role = 'chauffeur';
        SELECT COUNT(*) INTO clients_count FROM users WHERE role = 'client';
        SELECT COUNT(*) INTO courses_count FROM courses;
        SELECT COUNT(*) INTO documents_count FROM documents_chauffeur;
        
        RAISE NOTICE '=== Données de test insérées avec succès ===';
        RAISE NOTICE 'Chauffeurs: %', chauffeurs_count;
        RAISE NOTICE 'Clients: %', clients_count;
        RAISE NOTICE 'Courses: %', courses_count;
        RAISE NOTICE 'Documents: %', documents_count;
        RAISE NOTICE '==========================================';
    END;
END $$;

-- Afficher les chauffeurs en attente pour vérification
SELECT 
    u.id, u.nom, u.prenom, u.telephone, u.email,
    c.statut, c.date_validation,
    COUNT(d.id) as nb_documents,
    v.marque, v.modele, v.plaque
FROM users u
LEFT JOIN chauffeurs c ON c.id = u.id
LEFT JOIN documents_chauffeur d ON d.chauffeur_id = u.id
LEFT JOIN vehicules v ON v.chauffeur_id = u.id
WHERE u.role = 'chauffeur' AND (c.statut = 'PENDING' OR c.statut IS NULL)
GROUP BY u.id, u.nom, u.prenom, u.telephone, u.email, c.statut, c.date_validation, v.marque, v.modele, v.plaque
ORDER BY u.created_at DESC;

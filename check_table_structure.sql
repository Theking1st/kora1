-- Vérifier la structure exacte de la table courses
SELECT column_name, data_type, is_nullable, column_default 
FROM information_schema.columns 
WHERE table_name = 'courses' 
ORDER BY ordinal_position;

-- Afficher la structure complète
\d courses;

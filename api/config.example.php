<?php
// Copier vers api/config.local.php (local) ou ~/config.php (serveur UBO, HORS public_html).
// Ne JAMAIS commiter le fichier rempli.
return [
    'DB_DSN'       => 'mysql:host=localhost;dbname=musee;charset=utf8mb4',
    'DB_USER'      => 'musee',
    'DB_PASS'      => 'change-me',
    'GROQ_API_KEY' => '',
    'GROQ_MODEL'   => 'llama-3.3-70b-versatile',
];

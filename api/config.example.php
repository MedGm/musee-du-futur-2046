<?php
// Copier vers api/config.local.php (local) ou ~/config.php (serveur UBO, HORS public_html).
// Ne JAMAIS commiter le fichier rempli.
return [
    'DB_DSN'      => 'mysql:host=localhost;dbname=musee;charset=utf8mb4',
    'DB_USER'     => 'musee',
    'DB_PASS'     => 'change-me',
    'AI_PROVIDER' => 'openai',   // 'openai' ou 'groq'
    'AI_API_KEY'  => '',         // sk-... (OpenAI) ou gsk_... (Groq)
    'AI_MODEL'    => '',         // vide = modèle par défaut du fournisseur
];

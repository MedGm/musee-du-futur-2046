// Coordonnées utilisées par toutes les pages légales — à tenir à jour ici, une seule fois.
export const LEGAL = {
  SITE_NAME: 'Musée du Futur 2006–2046',
  SITE_URL: 'https://nuit-info.univ-brest.fr/~team4/',
  TEAM: 'TryCatch',
  MEMBERS: 'EL GORRIM Mohamed, ELAMRI Abderrafea, KCHIBAL Ismail, LYAMANI Ismail',
  DIRECTOR: 'EL GORRIM Mohamed',
  CONTACT_EMAIL: import.meta.env.VITE_LEGAL_CONTACT_EMAIL || 'mohamedelgorrim.contact@gmail.com',
  HOST: 'Université de Bretagne Occidentale (UBO)',
  HOST_ADDRESS: '3 rue des Archives, CS 93837, 29238 Brest Cedex 3, France',
  HOST_PHONE: '02 98 01 60 00',
  // Fournisseur d'IA appelé par le serveur (Chrono, croupier). Doit correspondre à AI_PROVIDER dans la config serveur.
  // Vérifié le 4/12 : AI_PROVIDER = 'openai' sur le serveur UBO (modèle gpt-4o-mini, API).
  AI_PROCESSOR: import.meta.env.VITE_LEGAL_AI_PROCESSOR || 'OpenAI (API, sous-traitant ; OpenAI Ireland Ltd pour les utilisateurs de l’EEE)',
  AI_COUNTRY: import.meta.env.VITE_LEGAL_AI_COUNTRY || 'traitement possible aux États-Unis',
  AI_TRANSFER: import.meta.env.VITE_LEGAL_AI_TRANSFER || 'transfert encadré par les clauses contractuelles types de l’accord de traitement (DPA) d’OpenAI ; données de l’API non utilisées pour l’entraînement par défaut, conservées jusqu’à 30 jours par OpenAI pour la détection des abus',
  UPDATED: '4 décembre 2026',
}

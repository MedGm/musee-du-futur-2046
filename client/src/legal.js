// Coordonnées utilisées par toutes les pages légales — à tenir à jour ici, une seule fois.
// TODO(C) : remplacer CONTACT_EMAIL par l'adresse d'équipe créée pour l'occasion (SITE_URL déjà réglé sur ~team4).
export const LEGAL = {
  SITE_NAME: 'Musée du Futur 2006–2046',
  SITE_URL: 'https://nuit-info.univ-brest.fr/~team4/',
  TEAM: 'TryCatch',
  MEMBERS: 'EL GORRIM Mohamed, ELAMRI Abderrafea, KCHIBAL Ismail, LYAMANI Ismail',
  DIRECTOR: 'EL GORRIM Mohamed',
  CONTACT_EMAIL: import.meta.env.VITE_LEGAL_CONTACT_EMAIL || '',
  HOST: 'Université de Bretagne Occidentale (UBO)',
  HOST_ADDRESS: '3 rue des Archives, CS 93837, 29238 Brest Cedex 3, France',
  HOST_PHONE: '02 98 01 60 00',
  // Fournisseur d'IA appelé par le serveur (Chrono, croupier). Doit correspondre à AI_PROVIDER dans la config serveur.
  // TODO(C) : vérifier l'entité contractante exacte et la garantie de transfert hors UE (DPF / clauses types) dans les conditions OpenAI.
  AI_PROCESSOR: import.meta.env.VITE_LEGAL_AI_PROCESSOR || '',
  AI_COUNTRY: import.meta.env.VITE_LEGAL_AI_COUNTRY || '',
  AI_TRANSFER: import.meta.env.VITE_LEGAL_AI_TRANSFER || '',
  UPDATED: '4 décembre 2026',
}

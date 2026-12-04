# Préparer le rendu du jury

1. Vérifier le responsable du traitement, le contact d’équipe, les journaux UBO, le fournisseur réel et les modalités de transfert et de conservation.
2. Renseigner les variables Vite publiques avant compilation. Utiliser VITE_LEGAL_CONTACT_EMAIL, VITE_LEGAL_AI_PROCESSOR, VITE_LEGAL_AI_COUNTRY et VITE_LEGAL_AI_TRANSFER. Ne placer aucune clé API dans ces variables.
3. Vérifier que la version web et PHP déployée est la même. Configurer une tâche CLI si disponible, par exemple toutes les cinq minutes avec php ~/public_html/api/purge.php. À défaut, les requêtes vers les statistiques, le livre d’or ou les décisions déclenchent au plus une purge réussie par période de dix minutes. En l’absence de trafic, la suppression physique est retardée.
4. Suivre la visite témoin, vérifier le refus de sauvegarde et collecter les preuves depuis le site déployé. Compléter rendu.md avec les faits confirmés.
5. Générer d’abord une version HTML imprimable avec pandoc docs/conforme/rendu.md -s -o docs/conforme/rendu.html. Imprimer en PDF A4 sous conformite-TryCatch.pdf et vérifier les liens et la limite de quatre pages avant dépôt.

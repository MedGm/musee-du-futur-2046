// « Note du dossier » : là où vit l'humour d'une fiche, à côté du résumé sérieux.
export default function DossierNote({ title = 'Note du dossier', children, as: Heading = 'h2' }) {
  return (
    <aside className="dossier-note" aria-label={title}>
      <Heading>{title}</Heading>
      <p>{children}</p>
    </aside>
  )
}

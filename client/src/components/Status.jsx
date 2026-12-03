// Messages de chargement / erreur accessibles, réutilisés par toutes les pages.
export function Loading({ label = 'Chargement…' }) {
  return <p role="status" className="status">{label}</p>
}

export function ErrorMsg({ message }) {
  return <p role="alert" className="status status-error">Oups : {message}</p>
}

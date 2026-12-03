import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <section>
      <h1>Salle introuvable</h1>
      <p>Cette salle n'existe pas… ou pas encore. Elle sera peut-être construite en 2047.</p>
      <p><Link to="/">Retour au hall</Link></p>
    </section>
  )
}

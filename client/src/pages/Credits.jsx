import { useContent } from '../hooks/useContent.js'
import { Loading, ErrorMsg } from '../components/Status.jsx'

export default function Credits() {
  const { data, error, loading } = useContent()
  if (loading) return <Loading />
  if (error) return <ErrorMsg message={error} />
  const credits = [...new Set(data.exhibits.map((e) => e.credit))]
  return (
    <section>
      <h1>Crédits</h1>
      <h2>Équipe TryCatch</h2>
      <p>EL GORRIM Mohamed, ELAMRI Abderrafea, KCHIBAL Ismail, LYAMANI Ismail — UBO, département informatique, Nuit de l'Info 2026.</p>
      <h2>Images</h2>
      <ul>{credits.map((c) => <li key={c}>{c}</li>)}</ul>
      <h2>Police</h2>
      <p>Atkinson Hyperlegible (Braille Institute, licence SIL Open Font), hébergée sur ce site.</p>
      <h2>Contenus</h2>
      <p>Les fiches « Réel » résument des faits publics. Les fiches « Souvenir du futur » sont des fictions écrites par l'équipe.</p>
    </section>
  )
}

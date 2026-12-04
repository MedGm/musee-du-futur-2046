import { useContent } from '../hooks/useContent.js'
import { Loading, ErrorMsg } from '../components/Status.jsx'
import Polaroid from '../components/Dossier/Polaroid.jsx'
import { CHARACTERS, AI_PORTRAIT_NOTICE } from '../story/characters.js'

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
      <h2>Personnages du dossier</h2>
      <ul className="staff">
        {Object.values(CHARACTERS).map((c, i) => (
          <li key={c.id}>
            <Polaroid character={c} size="sm" tilt={i % 2 ? 3 : -3} caption={c.name} />
            <p>{c.name} — {c.role}. <em>{AI_PORTRAIT_NOTICE}.</em></p>
          </li>
        ))}
      </ul>
      <h2>Modèles 3D et ciel</h2>
      <p>
        Buste en marbre (marble_bust_01), cadre doré (fancy_picture_frame_01), chandelier (Chandelier_01) et ciel de coucher de soleil
        (qwantani_sunset_puresky) : <strong>Poly Haven</strong>, licence CC0 (domaine public), hébergés sur ce site. Les autres objets 3D
        (galerie, pilastres, socles) sont construits par le code de l'équipe avec three.js (licence MIT).
      </p>
      <h2>Polices</h2>
      <p>
        Atkinson Hyperlegible (Braille Institute), Fraunces (Undercase Type), Special Elite (Astigmatic), Archivo Black (Omnibus-Type) :
        licence SIL Open Font, hébergées sur ce site.
      </p>
      <h2>Contenus</h2>
      <p>
        Les fiches « Réel » résument des faits publics. Les fiches « Souvenir du futur » et l'histoire du Dossier 2046 sont des fictions
        écrites par l'équipe. Le portrait d'Agent Banane a été généré par IA. Les peintures de la galerie signalées « Peinture générée par IA » ont été créées par l'équipe avec un générateur d'images (GPT Image).
      </p>
    </section>
  )
}

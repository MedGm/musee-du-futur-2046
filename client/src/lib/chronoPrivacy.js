import { LEGAL } from '../legal.js'
import { isGhost } from './visitPrivacy.js'
import { savesProgress } from './privacyStorage.js'

export function privacyAnswer(question) {
  const q = question.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  if (/fantome|discret/.test(q)) return 'Le mode Fantôme suspend la mesure d’audience et les appels IA dans cet onglet. Le musée reçoit encore les demandes de pages et les publications volontaires.'
  if (/\bip\b|audience|statistique|visite[s]? unique/.test(q)) return 'Le musée déduplique les visites avec un pseudonyme quotidien calculé à partir de l’adresse IP et du navigateur. Les compteurs publics sont regroupés par page et par jour.'
  if (/refus|jeton|sauvegard|progression/.test(q)) return isGhost() ? 'Vos gains Fantôme restent ici et disparaissent en quittant le mode ou en rechargeant.' : savesProgress() ? 'La sauvegarde est activée. Vous pouvez la retirer dans votre passeport.' : 'Vous gardez vos jetons en mémoire pendant la visite. Rechargez la page pour repartir de zéro.'
  if (/\bia\b|fournisseur|qui recoit|ou (va|vont) m(es|a) question/.test(q)) return 'Je réponds localement aux questions de confidentialité reconnues. En visite classique, les autres questions passent par le musée et peuvent être transmises à ' + (LEGAL.AI_PROCESSOR || 'un fournisseur IA à confirmer') + '.'
  if (/effac|supprim|oublier|retirer/.test(q)) return 'Ouvrez le passeport pour effacer les données du navigateur. Pour une publication, utilisez le contact indiqué dans la politique de confidentialité.'
  if (/donnee|vie privee|confidentialite|rgpd|cookie|traceur/.test(q)) return 'Dans votre passeport, consultez les réglages enregistrés et le reçu de la visite. Le journal temporaire décrit les opérations sans recopier vos messages.'
  return null
}

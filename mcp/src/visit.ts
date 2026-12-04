import { randomUUID } from 'node:crypto'
import { z } from 'zod'

const QUIZ_TTL_MS = 10 * 60 * 1000
const exhibitIds = (max: number) => z.array(z.string().min(1).max(128)).min(1).max(max)
  .refine((ids) => new Set(ids).size === ids.length, 'Sélectionnez des fiches différentes.')

export const startQuizSchema = z.object({
  exhibit_ids: exhibitIds(40).describe('Identifiants des fiches publiques du parcours, dans l’ordre de visite.'),
})
export const answerQuizSchema = z.object({
  quiz_id: z.uuid().describe('Identifiant de la partie en cours.'),
  round: z.number().int().min(1).max(40).describe('Numéro de la question affichée, à partir de 1.'),
  guess: z.enum(['believe', 'bluff']).describe('« believe » pour croire le croupier, « bluff » pour le démasquer.'),
})
export const generateNewspaperSchema = z.object({
  exhibit_ids: exhibitIds(5).describe('De une à cinq fiches publiques choisies dans le parcours.'),
})

const truth = z.enum(['real', 'future'])
const card = z.object({ title: z.string().min(1), room: z.string().min(1) })
const exhibit = card.extend({ id: z.string().min(1), year: z.number().int() })
const collection = z.object({ exhibits: z.array(exhibit.extend({ real: z.boolean(), secret: z.boolean() })) })
const dealSchema = z.object({
  targeted: z.literal(true), deal: z.string().min(1), exhibit: card, claim: truth, line: z.string(),
})
const resolution = z.object({
  exhibit, truth, win: z.boolean(), bluffed: z.boolean(), explanation: z.string(),
})
const feedback = resolution.omit({ exhibit: true }).extend({
  round: z.number().int(), title: z.string(), year: z.number().int(), url: z.url(),
})
export const quizResultSchema = z.object({
  quiz_id: z.uuid(), round: z.number().int(), total: z.number().int(), score: z.number().int(),
  finished: z.boolean(),
  question: card.extend({ claim: truth, line: z.string() }).optional(),
  feedback: feedback.optional(),
  mistakes: z.array(feedback),
  notice: z.string().optional(),
})
const edition = z.object({
  mode: z.literal('visit'), headline: z.string().min(1), subhead: z.string(), body: z.string().min(1),
  quote: z.string(), source: z.enum(['ai', 'fallback']),
})
export const newspaperResultSchema = edition.extend({
  exhibits: z.array(exhibit.extend({ real: z.boolean(), url: z.url() })).min(1).max(5),
})

export type QuizResult = z.infer<typeof quizResultSchema>
export type NewspaperResult = z.infer<typeof newspaperResultSchema>
type Answer = z.infer<typeof answerQuizSchema>
type Api = (path: string, init?: RequestInit) => Promise<unknown>

interface Quiz {
  id: string
  ids: string[]
  round: number
  deal: z.infer<typeof dealSchema>
  answers: z.infer<typeof feedback>[]
  streak: number
  pending?: Promise<QuizResult>
  timer?: NodeJS.Timeout
}

function snapshot(quiz: Quiz, notice?: string): QuizResult {
  const finished = quiz.answers.length === quiz.ids.length
  const { exhibit, claim, line } = quiz.deal
  return quizResultSchema.parse({
    quiz_id: quiz.id, round: quiz.round, total: quiz.ids.length, finished,
    score: quiz.answers.filter((answer) => answer.win).length,
    mistakes: quiz.answers.filter((answer) => !answer.win),
    ...(finished ? {} : { question: { ...exhibit, claim, line } }),
    ...(notice ? { notice } : { feedback: quiz.answers.at(-1) }),
  })
}

export function createVisitTools(api: Api, site: string) {
  const sessions = new Map<string, Quiz>()
  let disposed = false
  const post = (path: string, body: object) => api(path, { method: 'POST', body: JSON.stringify(body) })
  const url = (id: string) => `${site}#/fiche/${encodeURIComponent(id)}`

  function touch(quiz: Quiz) {
    clearTimeout(quiz.timer)
    if (disposed) return
    quiz.timer = setTimeout(() => sessions.delete(quiz.id), QUIZ_TTL_MS).unref()
  }

  async function select(ids: string[]) {
    const { exhibits } = collection.parse(await api('exhibits.php'))
    const publicExhibits = new Map(exhibits.filter((e) => !e.secret).map((e) => [e.id, e]))
    return ids.map((id) => {
      const selected = publicExhibits.get(id)
      if (!selected) throw new Error('Le parcours contient une fiche introuvable dans la collection publique.')
      return selected
    })
  }

  async function draw(id: string, streak: number) {
    const data = await post('bluff.php', { action: 'deal', exhibit_id: id, streak })
    if (!data || typeof data !== 'object' || !('targeted' in data) || !data.targeted) {
      throw new Error('L’API du musée doit être mise à jour pour proposer le quiz du parcours.')
    }
    return dealSchema.parse(data)
  }

  async function startQuiz(input: z.infer<typeof startQuizSchema>) {
    const { exhibit_ids: ids } = startQuizSchema.parse(input)
    await select(ids)
    const quiz: Quiz = {
      id: randomUUID(), ids, round: 1, deal: await draw(ids[0], 0), streak: 0, answers: [],
    }
    if (disposed) throw new Error('La connexion MCP a été fermée.')
    sessions.set(quiz.id, quiz)
    touch(quiz)
    return snapshot(quiz)
  }

  async function play(quiz: Quiz, guess: Answer['guess']) {
    // En cas d’échec de la donne suivante, reprendre après la réponse déjà comptée.
    if (quiz.answers.length < quiz.round) {
      const id = quiz.ids[quiz.round - 1]
      let data
      try {
        data = await post('bluff.php', { action: 'resolve', deal: quiz.deal.deal, guess })
      } catch (error) {
        if (!(error instanceof Error && 'status' in error && error.status === 422)) throw error
        quiz.deal = await draw(id, quiz.streak)
        return snapshot(quiz, 'La donne a expiré. Le croupier a redistribué la même fiche. À vous de jouer !')
      }
      const { exhibit, win, bluffed, truth, explanation } = resolution.parse(data)
      if (exhibit.id !== id) throw new Error('La réponse du croupier ne correspond pas à cette fiche.')
      quiz.answers.push({
        round: quiz.round, title: exhibit.title, year: exhibit.year, url: url(id), win, bluffed, truth, explanation,
      })
      quiz.streak = win ? Math.max(1, quiz.streak + 1) : Math.min(-1, quiz.streak - 1)
    }
    if (quiz.round < quiz.ids.length) {
      quiz.deal = await draw(quiz.ids[quiz.round], quiz.streak)
      quiz.round++
    }
    return snapshot(quiz)
  }

  async function answerQuiz(input: Answer): Promise<QuizResult> {
    const { quiz_id, round, guess } = answerQuizSchema.parse(input)
    const quiz = sessions.get(quiz_id)
    if (!quiz) throw new Error('Partie inconnue ou expirée. Relancez le quiz du parcours.')
    if (round > quiz.round) throw new Error('Répondez d’abord à la question en cours.')
    touch(quiz)
    // Les appels simultanés partagent une seule résolution et une seule donne.
    if (quiz.pending) return quiz.pending
    if (round < quiz.round || quiz.answers.length === quiz.ids.length) return snapshot(quiz)
    quiz.pending = play(quiz, guess).finally(() => {
      quiz.pending = undefined
    })
    return quiz.pending
  }

  async function generateNewspaper(input: z.infer<typeof generateNewspaperSchema>): Promise<NewspaperResult> {
    const { exhibit_ids } = generateNewspaperSchema.parse(input)
    const selected = await select(exhibit_ids)
    const result = edition.parse(await post('future.php', { mode: 'visit', exhibit_ids }))
    return newspaperResultSchema.parse({
      ...result,
      exhibits: selected.map(({ id, title, year, room, real }) => ({ id, title, year, room, real, url: url(id) })),
    })
  }

  function dispose() {
    disposed = true
    for (const quiz of sessions.values()) clearTimeout(quiz.timer)
    sessions.clear()
  }

  return { startQuiz, answerQuiz, generateNewspaper, dispose }
}

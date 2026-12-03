import { describe, expect, it, vi } from 'vitest'
import { createVisitTools } from './visit.js'

const exhibits = ['a', 'b'].map((id) => ({
  id, title: id, room: 'espace', year: 2020, real: true, secret: false,
}))

function fixture() {
  const api = vi.fn(async (_path: string, init?: RequestInit): Promise<unknown> => {
    if (!init) return { exhibits }
    const body = JSON.parse(String(init.body))
    if (body.action === 'deal') {
      return { targeted: true, deal: body.exhibit_id, exhibit: { title: body.exhibit_id, room: 'espace' }, claim: 'real', line: 'Parole du croupier.' }
    }
    return { exhibit: exhibits.find((e) => e.id === body.deal), truth: 'real', win: true, bluffed: false, explanation: 'La fiche confirme ce fait.' }
  })
  return { api, tools: createVisitTools(api, 'https://museum.example/') }
}

describe('quiz du parcours', () => {
  it('ne compte qu’une fois les réponses simultanées et répétées', async () => {
    const { api, tools } = fixture()
    const started = await tools.startQuiz({ exhibit_ids: ['a', 'b'] })
    const args = { quiz_id: started.quiz_id, round: 1, guess: 'believe' as const }
    const [first, duplicate] = await Promise.all([tools.answerQuiz(args), tools.answerQuiz(args)])
    expect(first).toEqual(duplicate)
    expect(await tools.answerQuiz(args)).toEqual(first)
    expect(first).toMatchObject({ round: 2, score: 1, feedback: { title: 'a' }, question: { title: 'b' } })
    expect(api).toHaveBeenCalledTimes(4)
  })

  it('redistribue une donne expirée sans compter la réponse', async () => {
    const { api, tools } = fixture()
    const started = await tools.startQuiz({ exhibit_ids: ['a'] })
    api.mockRejectedValueOnce(Object.assign(new Error('Donne expirée'), { status: 422 }))
    const args = { quiz_id: started.quiz_id, round: 1, guess: 'believe' as const }
    const refreshed = await tools.answerQuiz(args)
    expect(refreshed).toMatchObject({ round: 1, score: 0, finished: false, question: { title: 'a' } })
    expect(refreshed.notice).toContain('expiré')
    expect(await tools.answerQuiz(args)).toMatchObject({ score: 1, finished: true })
  })
})

import { app, card, connect, element, message } from './common.js'

function render(result) {
  const quiz = result.structuredContent
  card.className = 'quiz'
  card.replaceChildren(element('h1', 'Vrai ou Bluff ?'))
  if (!quiz || result.isError) {
    card.append(element('p', message(result)))
    return
  }
  card.append(element('p', quiz.finished ? `Score final ${quiz.score}/${quiz.total}` : `Question ${quiz.round}/${quiz.total} · Score ${quiz.score}/${quiz.total}`, 'score'))
  if (quiz.notice) card.append(element('p', quiz.notice))
  const feedback = quiz.feedback
  if (feedback) {
    const outcome = feedback.win ? 'Bonne réponse' : 'Réponse incorrecte'
    const claim = feedback.bluffed ? 'Le croupier bluffait.' : 'Le croupier disait vrai.'
    const truth = feedback.truth === 'real' ? 'Réalité' : 'Fiction'
    card.append(element('h2', `${outcome} · ${truth}`), element('p', `${claim} ${feedback.title} (${feedback.year}) — ${feedback.explanation}`))
  }
  if (quiz.finished) {
    if (quiz.mistakes.length) {
      const list = element('ul')
      for (const item of quiz.mistakes) list.append(element('li', `${item.title} — ${item.explanation}`))
      card.append(element('h2', 'À revoir'), list)
    }
    return
  }
  if (!quiz.question) return
  const question = quiz.question
  card.append(element('h2', question.title), element('p', question.claim === 'real' ? 'Le croupier affirme que cette invention est réelle.' : 'Le croupier affirme que cette invention est fictive.'), element('blockquote', question.line))
  const controls = element('div', '', 'controls')
  const status = element('p')
  status.setAttribute('role', 'status')
  for (const [label, guess] of [['Je te crois', 'believe'], ['Bluff !', 'bluff']]) {
    const button = element('button', label)
    button.addEventListener('click', async () => {
      for (const item of controls.children) item.disabled = true
      status.textContent = 'Le croupier vérifie…'
      try {
        const reply = await app.callServerTool({ name: 'answer_quiz', arguments: { quiz_id: quiz.quiz_id, round: quiz.round, guess } })
        if (reply.isError) throw new Error(message(reply))
        render(reply)
        const heading = card.querySelector('h1')
        heading.tabIndex = -1
        heading.focus()
      } catch (error) {
        status.textContent = error.message
        for (const item of controls.children) item.disabled = false
      }
    })
    controls.append(button)
  }
  card.append(controls, status)
}

connect(render)

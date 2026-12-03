import { card, connect, element, message } from './common.js'

connect((result) => {
  const edition = result.structuredContent
  card.className = 'newspaper'
  card.replaceChildren(element('h1', 'Le Chronos'), element('p', '4 décembre 2046 · Édition fictive', 'date'))
  if (!edition || result.isError) {
    card.append(element('p', message(result)))
    return
  }
  card.append(element('h2', edition.headline), element('p', edition.subhead, 'subhead'), element('p', edition.body, 'article'))
  if (edition.quote) card.append(element('blockquote', edition.quote))
  const list = element('ul')
  for (const exhibit of edition.exhibits) {
    list.append(element('li', `${exhibit.title} (${exhibit.year}) · ${exhibit.real ? 'Réalité' : 'Fiction'}`))
  }
  card.append(element('h3', 'Fiches à la Une'), list)
  if (edition.source === 'fallback') card.append(element('p', 'Édition de secours', 'date'))
})

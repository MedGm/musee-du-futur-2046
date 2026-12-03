import { App } from '@modelcontextprotocol/ext-apps'

export const card = document.querySelector('#card')
export const app = new App({ name: 'Musée du Futur', version: '1.0.0' })

export function element(tag, value, className) {
  const node = document.createElement(tag)
  if (value) node.textContent = value
  if (className) node.className = className
  return node
}

export function message(result) {
  return result.content?.find((item) => item.type === 'text')?.text ?? 'Réponse indisponible.'
}

export function connect(render) {
  app.ontoolresult = render
  app.connect().catch(() => card.replaceChildren(element('p', 'Connexion au musée indisponible.')))
}

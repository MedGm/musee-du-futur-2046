// Captures du Casino Chronos en ligne via le protocole DevTools de Chrome (Node 22, sans dépendance).
import { spawn } from 'node:child_process'
import { writeFileSync } from 'node:fs'

const OUT = process.argv[2]
const SITE = 'https://nuit-info.univ-brest.fr/~team4/'
const PORT = 9333
const chrome = spawn('google-chrome', ['--headless=new', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--hide-scrollbars', `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${OUT}/profile`, '--window-size=1400,900', 'about:blank'], { stdio: 'ignore' })
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

let targets
for (let i = 0; i < 40 && !targets?.length; i++) {
  await sleep(250)
  try { targets = (await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()).filter((t) => t.type === 'page') } catch { /* pas prêt */ }
}
const ws = new WebSocket(targets[0].webSocketDebuggerUrl)
await new Promise((r) => ws.addEventListener('open', r))
let id = 0
const pending = new Map()
ws.addEventListener('message', (m) => { const d = JSON.parse(m.data); if (pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id) } })
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
const js = async (expr) => (await send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result?.result?.value

async function shot(name, selector, pad = 12) {
  const box = selector && await js(`(() => { const e = document.querySelector(${JSON.stringify(selector)}); if (!e) return null;
    e.scrollIntoView({ block: 'start' }); window.scrollBy(0, -90); const r = e.getBoundingClientRect();
    return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height } })()`)
  // Les boutons flottants (Chrono, roulette) débordent sur les captures recadrées : masqués le temps de la photo.
  if (box) await js(`document.querySelectorAll('.roulette, .chrono').forEach((e) => { e.style.visibility = 'hidden' }); true`)
  await sleep(600)
  const params = { format: 'png' }
  if (box) Object.assign(params, { clip: { x: box.x - pad, y: box.y - pad, width: box.w + 2 * pad, height: box.h + 2 * pad, scale: 1.5 }, captureBeyondViewport: true })
  const r = await send('Page.captureScreenshot', params)
  writeFileSync(`${OUT}/${name}.png`, Buffer.from(r.result.data, 'base64'))
  if (box) await js(`document.querySelectorAll('.roulette, .chrono').forEach((e) => { e.style.visibility = '' }); true`)
  console.log('ok', name, box ? `${Math.round(box.w)}x${Math.round(box.h)}` : 'viewport')
}
const click = (sel, text) => js(`(() => { const b = [...document.querySelectorAll(${JSON.stringify(sel)})].find((e) => e.textContent.includes(${JSON.stringify(text)})); if (b) b.click(); return !!b })()`)
async function waitFor(expr, ms = 20000) { for (let t = 0; t < ms; t += 300) { if (await js(expr)) return true; await sleep(300) } return false }

await send('Page.enable')
await send('Emulation.setDeviceMetricsOverride', { width: 1400, height: 900, deviceScaleFactor: 1, mobile: false })
await send('Page.navigate', { url: SITE })
await sleep(2500)
const hand = ['smartphone-2007', 'crispr-2012', 'vaccins-arnm-2020', 'vaccin-grippe-2031', 'recifs-2044', 'jwst-2022', 'fusion-2039', 'accord-paris-2015']
// Progression sauvegardée (choix du visiteur, page « Mes données ») : sinon les jetons restent en mémoire de la page.
await js(`localStorage.setItem('musee.saveProgress', 'yes'); localStorage.setItem('musee.tokens', JSON.stringify({ count: 12, earnedFrom: ${JSON.stringify(hand)} }));
  localStorage.setItem('musee.chrono', JSON.stringify({ muted: true, minimized: true, frequency: 'normal', clippy: false })); true`)

// La galerie du temps : un tableau ouvert depuis la frise, son panneau d'époque et le jeton gagné.
await send('Page.navigate', { url: SITE + '#/fiche/ingenuity-2021' })
await waitFor(`!document.querySelector('.rotonde-status') && !!document.querySelector('.rotonde-panel')`, 60000)
await sleep(8000) // rendu logiciel (SwiftShader) : on laisse les tableaux s'accrocher et la caméra se poser
await shot('galerie')

await send('Page.navigate', { url: SITE + '#/casino' })
await sleep(3000)
await send('Page.reload')
await sleep(3000)
await shot('casino-hero')

await click('button', 'Distribuer une carte')
await waitFor(`!!document.querySelector('.bluff-round')`)
await sleep(800)
await shot('bluff-deal', '.casino-table')
await click('button', 'Bluff !')
await waitFor(`!!document.querySelector('.bluff-result')`)
await sleep(800)
await shot('bluff-result', '.casino-table')

for (const t of ['Le smartphone tactile', 'CRISPR', 'Les vaccins à ARN', 'Le vaccin universel', 'Le retour des récifs']) await click('.tcg-card', t)
await sleep(400)
await shot('hand-album', '.casino-table:nth-of-type(2)')
await click('button', 'Abattre ma main')
await sleep(600)
await click('button', 'Écrire mon 2046')
await waitFor(`!!document.querySelector('.newspaper')`, 40000)
await sleep(1500)
await shot('newspaper', '.newspaper')

await send('Page.navigate', { url: SITE + '#/la-banque-a-saute' })
await sleep(2500)
await shot('404')

chrome.kill()
process.exit(0)

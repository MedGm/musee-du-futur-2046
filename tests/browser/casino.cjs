const { chromium } = require('playwright-core')
const assert = require('node:assert/strict')
const content = require('../../content/exhibits.json')
const data = { ...content, exhibits: content.exhibits.filter(e => !e.secret) }
const ids = ['smartphone-2007','accord-paris-2015','ingenuity-2021','vaccin-grippe-2031','musee-2046']
const base = process.env.CASINO_TEST_URL || 'http://127.0.0.1:5175/'
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--no-proxy-server']})
 try {
 async function setup(seed, empty=false){
  const c=await browser.newContext({reducedMotion:'reduce'})
  await c.addInitScript(({seed,ids})=>{
   const original=HTMLCanvasElement.prototype.getContext
   HTMLCanvasElement.prototype.getContext=function(t,...a){return t.startsWith('webgl')?null:original.call(this,t,...a)}
   if(seed && !localStorage.getItem('seeded')){
    localStorage.setItem('musee.saveProgress','yes')
    localStorage.setItem('musee.tokens',JSON.stringify({count:5,earnedFrom:ids}))
    localStorage.setItem('seeded','1')
   }
   Math.random=()=>.5
  },{seed,ids})
  const p=await c.newPage();p.setDefaultTimeout(12000)
  const posts=[];const errors=[];let fail=false
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('**/api/**',r=>{
   const url=r.request().url()
   const body=r.request().postDataJSON()
   if(r.request().method()==='POST')posts.push(url)
   if(url.includes('exhibits.php'))return r.fulfill({json:empty?{rooms:data.rooms,exhibits:[]}:data})
   if(url.includes('hit.php'))return r.fulfill({status:204})
   if(url.includes('bluff.php')) {
    if(body.action==='deal') return r.fulfill({json:{exhibit:{title:'Une invention'},claim:'real',deal:'test',line:'Une affirmation',source:'fallback'}})
    if(fail)return r.fulfill({status:503,json:{error:'Connexion interrompue'}})
    return r.fulfill({json:{win:true,bluffed:false,truth:'real',exhibit:data.exhibits[0],explanation:'Une preuve',source:'fallback'}})
   }
   if(url.includes('croupier.php'))return r.fulfill({json:{line:'Une explication très longue. '.repeat(60),source:'fallback'}})
   return r.fulfill({json:{headline:'Mon futur',body:'Une fiction',source:'fallback'}})
  })
  await p.goto(base+'#/casino')
  await p.locator('.casino-page').waitFor()
  return {c,p,posts,errors,setFail:()=>{fail=true}}
 }
 const zero=await setup(false)
 assert.equal(await zero.p.getByRole('button',{name:'Distribuer une carte',exact:true}).isDisabled(),true)
 assert.equal(zero.posts.filter(u=>u.includes('bluff.php')).length,0)
 await zero.c.close()
 const t=await setup(true);const p=t.p
 const button=name=>p.getByRole('button',{name,exact:true})
 await button('Distribuer une carte').click()
 await button('Je te crois').click()
 await p.locator('.bluff-result').waitFor()
 assert.match(await p.locator('.bluff-result').innerText(),/Bilan net\s+\+1/)
 await button('Nouvelle donne').click();t.setFail()
 await button('Je te crois').click()
 await p.getByRole('alert').waitFor()
 assert.match(await p.locator('.casino-table').first().innerText(),/Mise remboursée/)
 assert.equal(await p.locator('.casino-bank strong').innerText(),'6')
 await button('tirer 5 cartes au hasard').click()
 await button('Abattre ma main (1 jeton)').click()
 assert.match(await p.locator('.hand-result').innerText(),/Bilan net\s+\+7/)
 assert.equal(await p.locator('.casino-bank strong').innerText(),'13')
 await button('Revoir cette main (sans mise)').click()
 assert.equal(await p.locator('.casino-bank strong').innerText(),'13')
 await p.evaluate(()=>{location.hash='#/frise'})
 await p.getByRole('link',{name:'Casino',exact:true}).first().click()
 await button('tirer 5 cartes au hasard').click()
 await button('Revoir cette main (sans mise)').click()
 assert.equal(await p.locator('.casino-bank strong').innerText(),'13')
 await button('🗞️ Écrire mon 2046').click()
 await p.locator('.newspaper').waitFor()
 await button('Approcher de la roulette').click()
 await p.waitForFunction(()=>document.activeElement.id==='roulette-panel')
 assert.equal(await p.locator('.chrono').isVisible(),false)
 await button('Miser 1 jeton').click()
 await p.locator('.roulette-result a').waitFor()
 await p.waitForFunction(()=>document.querySelector('.croupier')?.innerText.includes('très longue'))
 for(const width of [320,375,390,768,1440]){
  await p.setViewportSize({width,height:667})
  const box=await p.locator('.roulette-panel').boundingBox()
  assert.ok(box.y>=0 && box.y+box.height<=667,JSON.stringify({width,box}))
  assert.equal(await p.locator('.roulette-panel').evaluate(e=>e.scrollWidth<=e.clientWidth),true)
 }
 await p.keyboard.press('Escape')
 await p.waitForFunction(()=>document.activeElement.textContent==='Approcher de la roulette')
 assert.equal(await p.locator('.roulette-panel').count(),0)
 assert.deepEqual(t.errors,[])
 await t.c.close()
 const empty=await setup(true,true)
 await empty.p.getByRole('button',{name:'Approcher de la roulette',exact:true}).click()
 assert.equal(await empty.p.getByRole('button',{name:'Catalogue indisponible',exact:true}).isDisabled(),true)
 assert.equal(await empty.p.locator('.roulette-toggle .chip').innerText(),'5')
 await empty.c.close()
 console.log('PASS empty balance, net settlement, refund, unique hands across navigation, journal, responsive roulette, focus, Escape, Chrono overlap, empty catalogue')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

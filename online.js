/* Erstellt: 30.12.2026 | Letzte Änderung: 30.12.2026 */
import {setupChat,syncChat,localizeChat} from './chat.js?v=0.1.36'
import {t,read,save,config,playSound} from './preferences.js?v=0.1.36'

const el=id=>document.getElementById(id)
const button=el('onlineButton'), dialog=el('offers'), nickname=el('onlineName')
const presets=config.clock.presets
const interval=Math.max(500, Number(document.querySelector('meta[name=poll]').content)||1000)
const errors={
  busy:()=>t('Server ausgelastet. Bitte später versuchen.', 'Server busy. Try again later.'),
  name:()=>t('Bitte 1–20 Buchstaben oder Zahlen eingeben. Erlaubt sind auch Leerzeichen, Punkt, _ und -.', 'Use 1–20 letters or digits. Spaces, dots, _ and - are also allowed.'),
  changed:()=>t('Der Spielstand oder das Angebot hat sich geändert.', 'The game or offer has changed.'),
  illegal:()=>t('Ungültiger Zug.', 'Illegal move.'),
  offline:()=>t('Online-Verbindung unterbrochen. Neuer Versuch …', 'Connection lost. Retrying…'),
  storage:()=>t('Online-Speicher nicht verfügbar.', 'Online storage unavailable.')
}
const timeLabel=([base,inc,de,en])=>base ? t(de,en)+' · '+base/60+'+'+inc : t('Unbegrenzt','Unlimited')
const color=c=>c==='w'?t('Weiß','White'):c==='b'?t('Schwarz','Black'):t('Zufall','Random')
const choices={off:[0,0],...presets}
let token=read('seat')
if (!/^[a-f0-9]{64}$/.test(token)) {
  token=Array.from(crypto.getRandomValues(new Uint8Array(32)),n=>n.toString(16).padStart(2,'0')).join('')
}
let latest={offers:[],online:0},previous='',timer,chain=Promise.resolve(),receive,canOpen,startBot
let actionPending=false,noticeUntil=0
function render(force=false) {
  const {offers,own,online,game}=latest
  el('netDot').classList.toggle('connected',online>0)
  const others=offers.filter(o=>o.id!==own)
  el('visitors').textContent=online||'–'
  el('available').textContent=offers.length
  el('available').nextElementSibling.textContent=offers.length===1?t('offenes Angebot','open offer'):t('offene Angebote','open offers')
  el('visitors').nextElementSibling.textContent=online===1?t('Spieler online','player online'):t('Spieler online','players online')
  el('browseOffers').classList.toggle('invite',others.length>0)
  el('makeOffer').querySelector('span').textContent=own?t('Angebot zurückziehen','Withdraw offer'):t('Spielangebot machen','Create game offer')
  el('makeOffer').setAttribute('aria-haspopup',own?'false':'dialog')
  const seconds=Math.ceil(latest.remaining/1000)
  const countdown=own && latest.remaining!=null ? Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0') : ''
  el('homeStatus').textContent=countdown?t('Dein Angebot ist online. Stockfish springt ein in ','Your offer is live. Stockfish joins in ')+countdown:own?t('Dein Angebot ist online. Du wirst automatisch zum Brett geleitet.','Your offer is live. The board opens automatically when matched.'):''

  el('offerCountdown').hidden=!countdown
  el('offerCountdown').textContent=countdown?el('homeStatus').textContent:''
  button.hidden=!!game
  el('netMatch').hidden=!game
  el('cancelOffer').hidden=!own
  button.classList.toggle('invite',!!others.length||!!own)
  el('onlineCount').textContent=own?(countdown?'Stockfish · '+countdown:t('Warte …','Waiting…')):others.length?
    others.length+' '+t(others.length===1?'Angebot':'Angebote',others.length===1?'offer':'offers'):online+' online'
  if (game) {
    el('showResult').hidden=el('exitMatch').hidden=!game.end
    if (game.end) {
      const mine=game.rematch===game.side
      const incoming=game.rematch && !mine
      const note=el('rematchNote')
      note.hidden=false
      note.textContent=game.left?t('Dein Gegner hat das Brett verlassen.','Your opponent has left the board.')
        :mine?t('Revanche angeboten. Warte auf Zustimmung …','Rematch offered. Waiting for your opponent…')
        :incoming?t('Dein Gegner bietet eine Revanche mit Farbwechsel an.','Your opponent offers a rematch with colors reversed.')
        :game.declined?t('Revanche abgelehnt.','Rematch declined.')
        :t('Revanche mit Farbwechsel und gleicher Bedenkzeit.','Rematch with reversed colors and the same time control.')
      el('newGame').querySelector('span').textContent=game.left?t('Spielangebote','Game offers')
        :mine?t('Zurückziehen','Withdraw'):incoming?t('Annehmen','Accept'):t('Neue Partie','New game')
      el('noRematch').hidden=!incoming
      el('noRematch').textContent=t('Ablehnen','Decline')
    }
    el('netDraw').hidden=!!game.end||!game.draw||game.draw===game.side
    el('connection').textContent=game.end?t('Partie beendet','Game finished'):!game.connected?
      t('Gegner offline · Uhr läuft weiter','Opponent offline · Clock continues'):
      game.draw===game.side?t('Remis angeboten','Draw offered'):t('Verbunden','Connected')
    return
  }
  const key=JSON.stringify([offers,own])
  if (!force && previous===key) return
  previous=key
  el('offerForm').hidden=!!own
  el('withdraw').hidden=!own
  nickname.disabled=!!own
  el('offerList').replaceChildren()
  for (const o of offers) {
    const row=document.createElement('div'), info=document.createElement('div'), sub=document.createElement('small')
    row.className='invitation'
    info.textContent=o.name
    sub.textContent=color(o.color)+' · '+timeLabel(Object.values(choices).find(a=>a[0]===o.base&&a[1]===o.inc)||[0,0])
    info.append(sub)
    row.append(info)
    if (!own) {
      const join=document.createElement('button')
      join.textContent=t('Annehmen','Join')
      join.onclick=()=>submit('join',{id:o.id})
      row.append(join)
    }
    el('offerList').append(row)
  }
}
export function localizeOnline() {
  localizeChat()
  const select=el('offerTime')
  const current=select.value||read('offerTime')||'blitz5'
  select.replaceChildren(...Object.entries(choices).map(([key,v])=>new Option(timeLabel(v),key)))
  select.value=Object.hasOwn(choices,current)?current:'blitz5'
  nickname.placeholder=t('Spielername','Display name')
  render(true)
}
function submit(action,options) {
  if (!nickname.value.trim()) { el('offerError').textContent=errors.name(); nickname.focus(); return }
  save('seat',token)
  save('onlineName',nickname.value.trim())
  send(action,{...options,name:nickname.value.trim()})
}
async function request(action,options) {
  clearTimeout(timer)
  const controller=new AbortController()
  const abort=setTimeout(()=>controller.abort(),9000)
  try {
    const response=await fetch('online.php',{method:'POST',headers:{'Content-Type':'application/json','X-Web-Chess':'1'},
      body:JSON.stringify({token,action,...options}),signal:controller.signal})
    const data=await response.json()
    if (!response.ok) throw new Error(data.error)
    const incoming=data.offers.some(o=>o.id!==data.own&&!latest.offers.some(old=>old.id===o.id))
    const hadGame=!!latest.game
    latest=data
    if (data.game || Date.now()>=noticeUntil) el('netNotice').textContent=''
    if (el('offerError').textContent===errors.offline()) el('offerError').textContent=''
    if (action!=='poll') el('offerError').textContent=''
    if (data.game || action==='create' || action==='cancel') dialog.close()
    if (!data.game && hadGame) {
      syncChat(null)
      history.replaceState(null,'',options.openOffers?'#offers':'#home')
      location.reload()
      return
    }
    render()
    if (data.game) { receive(data.game); syncChat(data.game) }
    else if (data.bot) {
      startBot(data.bot)
      noticeUntil=Date.now()+8000
      el('netNotice').textContent=t('Kein Gegner gefunden. Stockfish ist eingesprungen.','No opponent joined. Stockfish has stepped in.')
    }
    else if (location.hash==='#offers') {
      history.replaceState(null,'',location.pathname+location.search)
      dialog.showModal()
    }
    else if (incoming&&!data.own&&!dialog.open&&!document.querySelector('dialog[open]')) {
      playSound('move')
      if (canOpen()) dialog.showModal()
    }
    return true
  } catch (e) {
    if (!errors[e.message] || e.message==='storage') {
      el('netDot').classList.remove('connected')
      el('onlineCount').textContent='Offline'
      el('visitors').textContent='–'
      el('homeStatus').textContent=t('Onlinespiel derzeit nicht erreichbar.','Online games are currently unavailable.')
    }
    const message=(errors[e.message]||errors.offline)()
    el(dialog.open?'offerError':'netNotice').textContent=message
    if (!errors[e.message]&&action!=='poll') console.warn('Online',e.message)
  } finally {
    clearTimeout(abort)
    const delay=latest.own && latest.remaining!=null ? Math.min(1000,Math.max(100,latest.remaining)) :
      latest.game?interval:Math.max(2500,interval)
    timer=setTimeout(()=>send('poll'),delay)
  }
}
function send(action,options={}) {
  if (action!=='poll'&&actionPending) return
  if (action!=='poll') actionPending=true
  chain=chain.then(()=>request(action,options)).finally(()=>{if(action!=='poll') actionPending=false})
}
export function onlineAction(action,options={}) {
  if (latest.game) send(action,{id:latest.game.id,...options})
}
export function connectOnline(onGame,allowDialog,onBot) {
  setupChat(options=>{
    const chat=latest.game?.chat?.id
    chain=chain.then(()=>chat&&latest.game?.chat?.id===chat&&request('chat',{id:latest.game.id,...options}))
    return chain
  },call=>{
    fetch('online.php',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json','X-Web-Chess':'1'},
      body:JSON.stringify({token,id:latest.game.id,action:'chat',cmd:'hangup',call})}).catch(()=>{})
  })
  startBot=onBot
  receive=onGame
  canOpen=allowDialog
  nickname.value=read('onlineName')||''
  el('offerColor').value=read('offerColor',['any','w','b'])||'any'
  button.onclick=()=>{el('offerError').textContent='';dialog.showModal()}
  el('closeOffers').onclick=()=>dialog.close()
  el('makeOffer').onclick=()=>latest.own?el('cancelOffer').click():button.click()
  el('home-online').onclick=el('browseOffers').onclick=()=>button.click()
  el('publish').onclick=()=>{
    const choice=el('offerTime').value
    const [base,inc]=choices[choice]
    const color=el('offerColor').value
    save('offerTime',choice)
    save('offerColor',color)
    submit('create',{base,inc,color})
  }
  el('withdraw').onclick=el('cancelOffer').onclick=()=>send('cancel',{id:latest.own})
  el('agree').onclick=()=>onlineAction('accept')
  el('reject').onclick=()=>onlineAction('decline')
  el('exitMatch').onclick=()=>onlineAction('leave')
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)send('poll')})
  send('poll')
}

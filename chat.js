/* Erstellt: 30.12.2026 | Letzte Änderung: 30.12.2026 */
import {t,read,save,config,playSound} from './preferences.js?v=0.1.36'

const el=id=>document.getElementById(id)
const log=el('chatLog'), input=el('chatInput'), remote=el('remoteVideo'), self=el('selfVideo')
let game, send, closeSignal, last=0, mode='', folded=false, consent='', session, calling=false
let error='', messageTimer, unread=0
const icons=['😊','😂','👍','👏','🤔','♟️','🤝','❤️']
const descriptions={
  blocked:()=>t('Kamera oder Mikrofon nicht verfügbar. Bitte Berechtigung und Gerät prüfen.','Device unavailable. Check your camera, microphone and permissions.'),
  secure:()=>t('Für Anrufe brauchst du HTTPS und einen WebRTC-fähigen Browser.','Calls require HTTPS and a WebRTC-capable browser.'),
  failed:()=>t('Verbindung fehlgeschlagen. Bitte erneut versuchen.','Connection failed. Please try again.'),
  send:()=>t('Nicht gesendet. Bitte erneut versuchen.','Not sent. Please try again.'),
  ended:()=>t('Anruf beendet.','Call ended.'),
  other:()=>t('Anruf in einem anderen Tab.','Call in another tab.'),
  left:()=>t('Dein Gegner hat das Brett verlassen.','Your opponent has left the board.')
}
function notice(key) {
  error=key
  el('chatAlert').hidden=!key
  el('chatAlert').textContent=key?descriptions[key]():''
}
function notify(text) {
  if (el('chatSound').checked) playSound('warning')
  if (!text || !el('chatRead').checked || !window.speechSynthesis) return
  const utterance=new SpeechSynthesisUtterance(text)
  utterance.lang=t('de-DE','en-US')
  const voice=speechSynthesis.getVoices().find(v=>v.localService&&v.lang.startsWith(utterance.lang.slice(0,2)))
  if (voice) utterance.voice=voice
  speechSynthesis.speak(utterance)
}
function messages() {
  const follow=log.scrollHeight-log.scrollTop-log.clientHeight<30
  log.replaceChildren()
  for (const msg of game.chat.messages) {
    const row=document.createElement('p'),author=document.createElement('strong'),time=document.createElement('time')
    const mine=msg.from===game.side
    row.classList.toggle('mine',mine)
    time.textContent=new Date(msg.at).toLocaleTimeString(t('de-DE','en-GB'),{hour:'2-digit',minute:'2-digit'})
    author.textContent=mine?t('Du','You'):game.names[msg.from]
    row.append(time,author,document.createTextNode(msg.text))
    log.append(row)
  }
  if (follow) log.scrollTop=log.scrollHeight
}
function show() {
  if (!game) return
  const call=game.chat.call
  const incoming=call && call.from!==game.side && !call.accepted
  const connected=session?.pc.connectionState==='connected'
  el('chatBody').hidden=folded
  el('hideChat').textContent=folded?t('Anzeigen','Show'):t('Ausblenden','Hide')
  el('chatText').hidden=!!call||mode!=='text'
  el('chatMedia').hidden=!call
  el('textMode').querySelector('span').textContent=unread?'Text ('+unread+')':'Text'
  for (const key of ['text','voice','video']) {
    const button=el(key+'Mode')
    button.disabled=!!call || (key!=='text' && (game.left||!game.connected||calling))
    button.setAttribute('aria-pressed',String(key===(call?.kind||mode)))
  }
  input.placeholder=t('Nachricht …','Message…')
  input.setAttribute('aria-label',input.placeholder)
  input.disabled=el('chatSend').disabled=game.left
  if (game.left) notice('left')
  else notice(error)
  if (!call) return
  const title=call.kind==='video'?t('Videochat','Video call'):t('Sprachchat','Voice call')
  el('callStatus').textContent=incoming?game.names[call.from]+t(' lädt dich ein · ',' invites you · ')+title:
    !call.accepted?t('Warte auf Zustimmung …','Waiting for acceptance…'):
    consent!==call.id?descriptions.other():connected?title+t(' · Verbunden',' · Connected'):t('Verbindung wird aufgebaut …','Connecting…')
  el('takeCall').hidden=!incoming
  el('endCall').textContent=incoming?t('Ablehnen','Decline'):call.accepted?t('Auflegen','Hang up'):t('Abbrechen','Cancel')
  el('screens').hidden=call.kind!=='video'||!session?.stream
  el('muteMic').hidden=!session?.stream
  el('muteMic').textContent=session?.stream?.getAudioTracks()[0]?.enabled?t('Stummschalten','Mute'):t('Mikrofon an','Unmute')
}
function release() {
  const old=session
  session=null
  consent=''
  clearTimeout(messageTimer)
  if (old) {
    old.pc.close()
    old.stream?.getTracks().forEach(track=>track.stop())
  }
  self.srcObject=remote.srcObject=null
  el('playMedia').hidden=true
}
async function hangup(reason='ended') {
  const id=game?.chat.call?.id
  release()
  notice(reason)
  if (id) await send({cmd:'hangup',call:id})
}
function gather(pc) {
  if (pc.iceGatheringState==='complete') return Promise.resolve()
  return new Promise(resolve=>{
    const timeout=setTimeout(done,4000)
    function done() {
      clearTimeout(timeout)
      pc.removeEventListener('icegatheringstatechange',check)
      resolve()
    }
    function check(){ if (pc.iceGatheringState==='complete') done() }
    pc.addEventListener('icegatheringstatechange',check)
  })
}
async function playRemote() {
  try { await remote.play(); el('playMedia').hidden=true }
  catch { if (session) el('playMedia').hidden=false }
}
async function negotiate(call) {
  if (consent!==call.id || !call.accepted || session?.busy) return
  let current=session
  const caller=call.from===game.side
  try {
    if (!current) {
      const pc=new RTCPeerConnection({iceServers:config.iceServers||[]})
      current=session={pc,busy:true}
      messageTimer=setTimeout(()=>{if(session===current) hangup('failed')},45000)
      pc.ontrack=event=>{
        if (session!==current || remote.srcObject===event.streams[0]) return
        remote.srcObject=event.streams[0]
        playRemote()
      }
      pc.onconnectionstatechange=()=>{
        if (session!==current) return
        if (pc.connectionState==='disconnected') {
          clearTimeout(messageTimer)
          messageTimer=setTimeout(()=>{if(session===current) hangup('failed')},15000)
        }
        if (pc.connectionState==='failed') return hangup('failed')
        if (pc.connectionState==='connected') {
          clearTimeout(messageTimer)
          if (caller) send({cmd:'connected',call:call.id})
        }
        show()
      }
      const stream=await navigator.mediaDevices.getUserMedia({audio:true,video:call.kind==='video'})
      if (session!==current) { stream.getTracks().forEach(track=>track.stop()); return }
      current.stream=stream
      for (const track of stream.getTracks()) {
        pc.addTrack(track,stream)
        track.onended=()=>{if (session===current) hangup()}
      }
      if (call.kind==='video') self.srcObject=stream
      show()
    }
    current.busy=true
    const pc=current.pc
    if (caller && call.answer && !pc.remoteDescription) {
      await pc.setRemoteDescription({type:'answer',sdp:call.answer})
    } else if (!pc.localDescription && (caller||call.offer)) {
      if (!caller) await pc.setRemoteDescription({type:'offer',sdp:call.offer})
      await pc.setLocalDescription(caller?await pc.createOffer():await pc.createAnswer())
      await gather(pc)
      if (session!==current) return
      const ok=await send({cmd:'signal',call:call.id,sdp:pc.localDescription.sdp})
      if (!ok && session===current) hangup('failed')
    }
  } catch (e) {
    if (consent===call.id) hangup(['NotAllowedError','NotFoundError','NotReadableError'].includes(e.name)?'blocked':'failed')
  } finally { if (current) current.busy=false }
}
function supported() {
  if (navigator.mediaDevices?.getUserMedia && window.RTCPeerConnection) return true
  notice('secure')
  return false
}
async function invite(kind) {
  if (!supported() || calling || game.chat.call) return
  calling=true
  notice('')
  show()
  const ok=await send({cmd:'invite',kind})
  calling=false
  if (ok && game.chat.call?.from===game.side) consent=game.chat.call.id
  else if (!ok) notice('failed')
  show()
}
function openText() {
  folded=false
  mode='text'
  unread=0
  show()
  log.scrollTop=log.scrollHeight
}
export function localizeChat() {
  if (!game) return
  show()
  messages()
}
export function syncChat(next) {
  if (!next?.chat) {
    release()
    game=null
    el('chat').hidden=true
    return
  }
  const fresh=next.chat.id!==game?.chat.id
  const before=game?.chat.call,call=next.chat.call
  const open=next.chat.textOpen
  const invited=open && open.from!==next.side && open.id!==game?.chat.textOpen?.id
  game=next
  el('chat').hidden=false
  const latest=next.chat.messages.at(-1)?.n||0
  if (fresh) {
    release()
    folded=false
    mode=latest?'text':''
    try {
      if (sessionStorage.getItem('webChess.chat')===next.chat.id) mode='text'
      sessionStorage.setItem('webChess.chat',next.chat.id)
    } catch {}
    last=latest
    unread=0
    input.value=''
    notice('')
  }
  if (before && before.id!==call?.id) {
    release()
    if (!error) notice('ended')
    openText()
  }
  if (call && before?.id!==call.id) {
    folded=false
    notice('')
    if (call.from!==game.side && !call.accepted) notify()
  }
  if (!call && invited) openText()
  if (latest!==last || fresh) {
    for (const msg of next.chat.messages) {
      if (msg.n<=last||msg.from===game.side) continue
      if (call) unread++
      else openText()
      notify(msg.text)
    }
    messages()
    last=latest
  }
  if (call?.accepted && consent===call.id) negotiate(call)
  show()
}
export function setupChat(post,close) {
  send=post
  closeSignal=close
  for (const id of ['chatSound','chatRead']) {
    el(id).checked=read(id)==='true'
    el(id).onchange=()=>{
      save(id,el(id).checked)
      if (id==='chatRead'&&!el(id).checked) window.speechSynthesis?.cancel()
    }
  }
  el('chatRead').disabled=!window.speechSynthesis
  el('hideChat').onclick=()=>{folded=!folded;show()}
  el('textMode').onclick=()=>{
    if (mode!=='text' && !game.left) send({cmd:'openText'})
    openText()
    input.focus()
  }
  el('voiceMode').onclick=()=>invite('voice')
  el('videoMode').onclick=()=>invite('video')
  el('takeCall').onclick=async()=>{
    if (!supported()) return
    consent=game.chat.call.id
    if (!await send({cmd:'answerCall',call:consent})) { consent='';notice('failed') }
  }
  el('endCall').onclick=()=>hangup()
  el('muteMic').onclick=()=>{
    for (const track of session?.stream?.getAudioTracks()||[]) track.enabled=!track.enabled
    show()
  }
  el('playMedia').onclick=playRemote
  for (const emoji of icons) {
    const button=document.createElement('button')
    button.type='button'
    button.textContent=emoji
    button.onclick=()=>{
      if (input.value.length+emoji.length<=input.maxLength) input.setRangeText(emoji,input.selectionStart,input.selectionEnd,'end')
      input.focus()
    }
    el('emojis').append(button)
  }
  el('chatForm').onsubmit=async e=>{
    e.preventDefault()
    const text=input.value.trim()
    if (!text||game.left||input.readOnly) return
    input.readOnly=true
    notice('')
    if (await send({cmd:'text',text})) input.value=''
    else notice('send')
    input.readOnly=false
    input.focus()
  }
  window.addEventListener('pagehide',()=>{
    if (consent && game?.chat.call?.id===consent) closeSignal(consent)
    release()
  })
}

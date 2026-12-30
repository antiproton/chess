/* Erstellt: 29.12.2026 | Letzte Änderung: 30.12.2026 */
const language = document.getElementById('language')
const sound = document.getElementById('sound')
const labels = [...document.querySelectorAll('[data-en]')].map(node => [node, node.textContent])

export const config = JSON.parse(document.getElementById('settingsData').textContent)
for (const [key, color] of Object.entries(config.board)) {
  document.getElementById('board').style.setProperty('--board-' + key, color)
}

// Keep the storage keys and sound format from earlier releases.
export function read(key, allowed) {
  let stored = null
  try {
    stored = window.chessStorage && key !== 'seat'
      ? window.chessStorage.get(key)
      : localStorage.getItem('webChess.' + key)
  } catch {}
  const fallback = String(config.defaults[key])
  if (key === 'sound') {
    if (stored === 'on') return 'true'
    if (stored === 'off') return 'false'
  }
  if (stored === null || (allowed && !allowed.includes(stored))) return fallback
  return stored
}
export function save(key, value) {
  try {
    if (window.chessStorage && key !== 'seat') window.chessStorage.set(key, String(value))
    else localStorage.setItem('webChess.' + key, value)
  } catch {}
}
language.value = read('language', ['de', 'en'])
sound.checked = read('sound') === 'true'

export const t = (de, en) => language.value === 'de' ? de : en

const themeButton = document.getElementById('theme')
function applyTheme(mode) {
  document.documentElement.dataset.theme = mode
  const label = mode === 'dark' ? t('Helles Design', 'Light theme') : t('Dunkles Design', 'Dark theme')
  themeButton.title = label
  themeButton.setAttribute('aria-label', label)
}
themeButton.onclick = () => {
  const mode = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'
  save('theme', mode)
  applyTheme(mode)
}
function translate() {
  applyTheme(document.documentElement.dataset.theme || read('theme', ['dark', 'light']))
  document.documentElement.lang = language.value
  document.title = t('Online Schach', 'Online Chess') + ' – Web Chess'
  for (const [node, de] of labels) node.textContent = t(de, node.dataset.en)
  language.setAttribute('aria-label', t('Sprache', 'Language'))
  document.querySelector('main > section').setAttribute('aria-label', t('Schachbrett', 'Chessboard'))
  document.getElementById('save').title = t('Partie speichern', 'Save game')
}
translate()
export function listen(onLanguage) {
  language.onchange = () => {
    save('language', language.value)
    translate()
    onLanguage()
  }
}

// Activate audio from a user gesture. Generate short percussive sounds locally.
let context
function activate() {
  if (!sound.checked || !window.AudioContext) return
  try {
    context ??= new AudioContext()
    if (context.state === 'suspended') context.resume().catch(() => {})
  } catch { /* Audio is optional */ }
}
for (const event of ['pointerdown', 'keydown', 'click']) {
  document.addEventListener(event, activate, true)
}
sound.onchange = () => {
  save('sound', sound.checked ? 'on' : 'off')
  if (sound.checked) { activate(); playSound('move') }
}
export function playSound(kind) {
  if (!sound.checked || !context || context.state === 'closed') return
  const now = context.currentTime
  function tap(hz, offset, duration, volume) {
    const start = now + offset
    const osc = context.createOscillator()
    const gain = context.createGain()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(hz, start)
    osc.frequency.exponentialRampToValueAtTime(hz * 0.6, start + duration)
    gain.gain.setValueAtTime(0, start)
    gain.gain.linearRampToValueAtTime(volume, start + 0.003)
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration)
    osc.connect(gain).connect(context.destination)
    osc.start(start)
    osc.stop(start + duration)
  }
  if (kind === 'warning') {
    tap(1450, 0, 0.18, 0.18)
    tap(1450, 0.2, 0.18, 0.18)
    return
  }
  tap(kind === 'capture' ? 350 : 540, 0, 0.13, 0.24)
  tap(1320, 0, 0.04, 0.08)
  if (kind === 'capture') tap(260, 0.075, 0.16, 0.27)
  if (kind === 'check') tap(1040, 0.1, 0.38, 0.18)
  if (kind === 'end') tap(440, 0.15, 0.75, 0.26)
}

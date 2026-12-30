/* Erstellt: 29.12.2026 | Letzte Änderung: 30.12.2026 */
import {connectOnline, localizeOnline, onlineAction} from './online.js?v=0.1.36'
import { ChessClock, formatTime } from './clock.js?v=0.1.15'
import { bookMove } from './openings.js?v=0.1.18'
import { Chess } from './vendor/chess.js'

import { t, listen, playSound, read, save, config } from './preferences.js?v=0.1.36'

const el = id => document.getElementById(id)
const color = side => side === 'w' ? t('Weiß', 'White') : t('Schwarz', 'Black')
const board = Chessboard('board', { position: 'start', pieceTheme: 'pieces/{piece}.png' })
let game, human, paused, selected, drag, timer, last, pending, botMode = false
let workers = {}
let failed, decision, drawReply
let match = null
let waiting = true, prepared = false
const moves = []

const evaluation = el('evaluation')
const meter = el('meter')
let analyst, requested, running, ready, position, estimate
evaluation.checked = read('evaluation', ['true','false']) !== 'false'

function paintScore() {
  const whiteBelow = board.orientation() === 'white'
  const value = estimate?.value ?? 0
  const share = estimate?.mate ? 50 + 50 * Math.sign(value) : 50 + 49 * Math.tanh(value / 500)
  if (estimate) meter.style.setProperty('--white', share + '%')
  meter.classList.toggle('flipped', !whiteBelow)
  const sign = !estimate?.mate && Math.abs(value) < 5 ? '' : value > 0 ? '+' : value < 0 ? '−' : ''
  const number = (Math.abs(value) / 100).toFixed(1)
  const label = estimate?.finished ? t('Matt', 'Mate') : !estimate ? '…' : estimate.mate ? sign + 'M' + Math.abs(value)
    : sign + t(number.replace('.', ','), number)
  const leader = value > 0 ? 'w' : 'b'
  const advantage = estimate?.finished ? t('Matt', 'Mate')
    : estimate?.mate ? t('Matt in ', 'Mate in ') + Math.abs(value)
    : '+' + t(number.replace('.', ','), number)
  const detail = !estimate ? '…' : sign ? color(leader) + ' ' + advantage : t('Ausgeglichen', 'Equal')
  const symbol = !sign ? '' : leader === 'w' ? '♔ ' : '♚ '
  meter.title = t('Stellungsbewertung', 'Position evaluation') + ' · ' + detail
  meter.setAttribute('aria-label', meter.title)
  meter.lastElementChild.textContent = label
  if (estimate) meter.classList.toggle('black-leads', value < 0)
  el('evaluationValue').textContent = symbol + detail
  el('evaluationValue').title = meter.title
}

function scoreInfo(data, side) {
  if (!evaluation.checked || !data.startsWith('info ') || /lowerbound|upperbound/.test(data)) return
  const match = data.match(/\bscore (cp|mate) (-?\d+)/)
  if (!match || /multipv (?!1\b)/.test(data)) return
  const depth = Number(data.match(/\bdepth (\d+)/)?.[1])
  if (depth < 5 && match[1] !== 'mate') return
  const value = Number(match[2]) * (side === 'w' ? 1 : -1)
  const mate = match[1] === 'mate'
  if (estimate?.value === value && estimate.mate === mate) return
  estimate = {mate, value}
  paintScore()
}

function releaseAnalyst() {
  analyst?.terminate()
  analyst = running = ready = null
}

function analyse() {
  if (!requested || running || !ready) return
  running = requested
  analyst.postMessage('position startpos moves ' + running.line)
  analyst.postMessage('go depth 12')
}

function evaluatePosition() {
  const enabled = !match && evaluation.checked
  meter.hidden = el('evaluationValue').hidden = !enabled
  document.documentElement.classList.toggle('with-evaluation', enabled)
  requested = null
  if (!enabled) {
    releaseAnalyst()
    return
  }
  const line = moves.join(' ')
  if (position !== line) {
    position = line
    estimate = line ? null : {value:0}
  }
  if (game.isCheckmate()) estimate = {mate:true, finished:true, value:game.turn() === 'w' ? -1 : 1}
  else if (game.isDraw() || decision === 'agreement') estimate = {value:0}
  else if (line && (paused || over() || human === game.turn())) {
    requested = {line, side:game.turn()}
  }
  paintScore()
  if (running) analyst.postMessage('stop')
  if (!requested) return
  if (analyst) return analyse()
  try {
    const worker = new Worker('vendor/stockfish-18-lite-single.js')
    analyst = worker
    worker.onerror = () => {
      if (worker === analyst) {
        releaseAnalyst()
        if (!estimate) el('evaluationValue').textContent = '—'
      }
    }
    worker.onmessage = ({data}) => {
      if (worker !== analyst) return
      if (data === 'uciok') worker.postMessage('isready')
      if (data === 'readyok') {
        ready = true
        analyse()
      }
      if (running && running === requested) scoreInfo(data, running.side)
      if (data.startsWith('bestmove ')) {
        if (running === requested) requested = null
        running = null
        analyse()
      }
    }
    worker.postMessage('uci')
  } catch {
    releaseAnalyst()
    el('evaluationValue').textContent = '—'
  }
}

evaluation.onchange = () => {
  save('evaluation', evaluation.checked)
  evaluatePosition()
}

function strengthLabel(value) {
  return value === 'unlimited' ? t('Unbegrenzt', 'Unlimited') : value + ' Elo'
}

// Approximate migration of earlier Skill Level choices, not a rating conversion.
const legacy = new Map(Object.entries({
  0: '1320', 3: '1500', 6: '1700', 10: '2100', 15: '2500', 20: 'unlimited'
}))
const levels = config.levels.map(String).filter(value =>
  value === 'unlimited' || (/^\d{4}$/.test(value) && +value >= 1320 && +value <= 3190))
if (!levels.length) levels.push('1700')

for (const side of ['w', 'b']) {
  const key = 'level.' + side
  const select = el(side)
  for (const value of levels) select.add(new Option(strengthLabel(value), value))
  const stored = read(key)
  const value = legacy.get(stored) ?? stored
  const fallback = String(config.defaults[key])
  select.value = [value, fallback].find(v => levels.includes(v)) ?? levels[0]
  if (legacy.has(stored)) save(key, select.value)
  select.onchange = () => {
    save(key, select.value)
    saveGame()
    render()
  }
}
function configure(bots, persist = true) {
  botMode = bots
  if (persist) save('mode', bots ? 'bots' : 'human')
  el('human').setAttribute('aria-pressed', !bots)
  el('bots').setAttribute('aria-pressed', bots)
  el('color').hidden = bots
  el('whiteLevel').hidden = !bots && el('side').value === 'w'
  el('blackLevel').hidden = !bots && el('side').value === 'b'
  if (persist) preview()
}
el('human').onclick = () => configure(false)
el('bots').onclick = () => configure(true)
el('side').value = read('side', ['w', 'b'])
el('side').onchange = () => {
  save('side', el('side').value)
  configure(false)
}

function stop() {
  cancelOffer()
  clearTimeout(timer)
  Object.values(workers).forEach(worker => worker.terminate())
  workers = {}
}
function name(side, player = human) {
  return side === player ? t('Du', 'You') : 'Stockfish · ' + strengthLabel(el(side).value)
}
const controls = el('timeControl')
const presets = config.clock.presets
const fields = {minutes:el('minutes'), seconds:el('secondsBase'), increment:el('increment')}
let clock, flagged, ticker, currentControl
const warned = new Set()

function translateControls() {
  const previous = controls.value || read('timeControl', ['off', ...Object.keys(presets), 'custom'])
  controls.replaceChildren(new Option(t('Unbegrenzt', 'Unlimited'), 'off'))
  for (const [id, [base, bonus, de, en]] of Object.entries(presets)) {
    const duration = base % 60 ? base + ' s' : base / 60 + ' min'
    controls.add(new Option(t(de, en) + ' · ' + duration + ' + ' + bonus + ' s', id))
  }
  controls.add(new Option(t('Individuell', 'Custom'), 'custom'))
  controls.value = previous
  el('customTime').hidden = controls.value !== 'custom'
}
controls.onchange = () => {
  save('timeControl', controls.value)
  preview()
  el('customTime').hidden = controls.value !== 'custom'
}
for (const [key, field] of Object.entries(fields)) {
  field.value = read(key)
  if (!field.validity.valid) field.value = config.defaults[key]
  field.oninput = () => {
    fields.seconds.setCustomValidity('')
    preview()
    if (key === 'increment') {
      if (field.validity.valid) save(key, field.value)
    } else if (fields.minutes.validity.valid && fields.seconds.validity.valid &&
               fields.minutes.valueAsNumber + fields.seconds.valueAsNumber > 0) {
      save('minutes', fields.minutes.value)
      save('seconds', fields.seconds.value)
    }
  }
}
function timeSettings(validate = true) {
  if (controls.value !== 'custom') return presets[controls.value] || [0, 0]
  const base = fields.minutes.valueAsNumber * 60 + fields.seconds.valueAsNumber
  fields.seconds.setCustomValidity(base === 0 ? t('Mindestens eine Sekunde wählen.', 'Choose at least one second.') : '')
  for (const field of Object.values(fields)) if (!(validate ? field.reportValidity() : field.validity.valid)) return null
  return [base, fields.increment.valueAsNumber]
}
function over() {
  return Boolean(flagged || decision) || game.isGameOver()
}
function drawClocks(state = clock.snapshot()) {
  for (const side of ['w', 'b']) {
    const display = el('clock-' + side)
    const value = formatTime(state[side], state.countUp)
    if (display.textContent !== value) display.textContent = value
    const low = !state.countUp && state[side] < config.clock.warningSeconds * 1000
    display.classList.toggle('low', low)
    display.classList.toggle('expired', flagged === side)
    if (!low) warned.delete(side)
    if (low && state.active === side && state[side] && !warned.has(side)) {
      warned.add(side)
      playSound('warning')
    }
  }
}
function checkTime(at = performance.now()) {
  if (flagged) return false
  const state = clock.snapshot(at)
  if (!state.countUp && state.active && !state[state.active]) {
    flagged = state.active
    clock.pause(at)
    selected = pending = null
    if (drag) drag.piece.style.cssText = ''
    drag = null
    if (el('promotion').open) el('promotion').close()
    playSound('end')
    refresh()
    return false
  }
  drawClocks(state)
  return true
}

// One game per tab and installation. Store completed moves rather than just FEN
// so repetition, castling rights, en passant and PGN survive a reload.
const gameKey = 'webChess.game.v1:' + new URL('.', location.href).pathname
const previousKey = gameKey + ':previous'
function saveGame() {
  if (match || !clock || waiting) return
  const {White, Black} = game.getHeaders()
  try {
    sessionStorage.setItem(gameKey, JSON.stringify({
      started: true, moves, human, paused, failed, flagged, decision, drawReply, currentControl, White, Black, pending,
      orientation: board.orientation(), levels: {w:el('w').value, b:el('b').value},
      state: clock.snapshot(), savedAt: Date.now(), resultOpen: el('result').open
    }))
  } catch { /* Continue playing if the browser blocks storage. */ }
}

function readGame() {
  try {
    const data = JSON.parse(sessionStorage.getItem(gameKey))
    if (data?.prepared === true) {
      prepared = true
      return null
    }
    if (!data || data.starting) return null
    const {state, currentControl:control, human, paused, flagged, savedAt} = data
    const validTime = n => Number.isFinite(n) && n >= 0
    if (![null, 'w', 'b'].includes(human) || ![null, 'w', 'b'].includes(flagged) ||
        !Array.isArray(control) || !Array.isArray(data.moves) ||
        ![control[0], control[1], state.w, state.b, savedAt].every(validTime) ||
        state.countUp !== (control[0] === 0) || state.increment !== control[1] * 1000 ||
        !['white', 'black'].includes(data.orientation)) return null
    // Older versions automatically saved a running clock on the untouched board.
    if (!data.started && !data.moves.length && !paused && !flagged) return null
    const replay = new Chess()
    const history = data.moves.map(uci => {
      if (!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(uci)) throw Error('Invalid move')
      return replay.move({from:uci.slice(0,2), to:uci.slice(2,4), promotion:uci[4]})
    })
    if (data.decision && (!human || !['agreement', 'resignation'].includes(data.decision))) return null
    const active = paused || flagged || data.decision || replay.isGameOver() ? null : replay.turn()
    if (!human && active && state.active === null) {
      state.active = active
      state.at = performance.now()
      return {...data, replay, history}
    }
    if (state.active !== active || (flagged && flagged !== replay.turn())) return null
    // performance.now() has a new origin after navigation. Charge elapsed wall
    // time only to the side whose clock was running, without another increment.
    state.at = performance.now() - Math.max(0, Date.now() - savedAt)
    return {...data, replay, history}
  } catch { return null }
}

function restoreGame(data) {
  waiting = false
  game = data.replay
  human = data.human
  currentControl = data.currentControl
  paused = data.paused
  failed = data.failed
  flagged = data.flagged
  decision = data.decision || null
  drawReply = data.drawReply || null
  for (const side of ['w', 'b']) {
    const level = data.levels?.[side]
    if (levels.includes(level)) el(side).value = level
  }
  game.header('White', data.White, 'Black', data.Black)
  const [base, bonus] = currentControl
  clock = new ChessClock(base, bonus)
  clock.restore(data.state)
  game.header('TimeControl', clock.countUp ? '-' : base + '+' + bonus)
  board.orientation(data.orientation)
  board.position(game.fen(), false)
  for (const move of data.history) {
    last = move
    appendMove(move)
  }
  if (!over()) {
    render()
    ticker = setInterval(() => checkTime(), 100)
    if (!checkTime()) return
    if (data.pending && human === game.turn()) {
      selected = data.pending.from
      attempt(data.pending.to)
    }
  }
  refresh(data.resultOpen)
}

function preview() {
  if (waiting) setup(timeSettings(false) || [0, 0], true)
}

function setup(settings, previewOnly = false) {
  waiting = previewOnly
  currentControl = settings
  const [base, bonus] = settings
  clearInterval(ticker)
  decision = drawReply = flagged = drag = null
  warned.clear()
  stop()
  game = new Chess()
  human = botMode ? null : el('side').value
  failed = paused = false
  last = selected = pending = null
  moves.length = 0
  game.header('White', name('w'), 'Black', name('b'))
  board.orientation(read('orientation.' + (human || 'bots'), ['white', 'black']))
  board.position(game.fen(), false)
  el('moves').textContent = ''
  clock = new ChessClock(base, bonus)
  if (waiting) {
    evaluatePosition()
    clock.pause(clock.at)
    updateDisplay()
    return
  }
  game.header('TimeControl', clock.countUp ? '-' : base + '+' + bonus)
  ticker = setInterval(() => checkTime(), 100)
  refresh()
}
function prepareGame(settings) {
  prepared = true
  try { sessionStorage.setItem(gameKey, JSON.stringify({prepared:true})) } catch {}
  setup(settings, true)
  el('begin').focus()
}
el('begin').onclick = () => {
  if (!waiting || !prepared) return
  const settings = timeSettings()
  if (!settings) return
  prepared = false
  setup(settings)
}
el('start').onclick = () => {
  const settings = timeSettings()
  if (!settings) return
  if (waiting || over()) return prepareGame(settings)
  const player = botMode ? null : el('side').value
  el('nextWhite').textContent = name('w', player)
  el('nextBlack').textContent = name('b', player)
  const [base, bonus] = settings
  el('nextTime').textContent = controls.value === 'custom'
    ? Math.floor(base / 60) + ':' + String(base % 60).padStart(2, '0') + ' + ' + bonus + ' s'
    : controls.selectedOptions[0].text
  el('restartNow').onclick = () => {
    if (!checkTime() || over()) return
    el('restart').close()
    prepareGame(settings)
  }
  el('restart').showModal()
}
el('flip').onclick = () => {
  board.flip()
  paintScore()
  if (!match) save('orientation.' + (human || 'bots'), board.orientation())
  saveGame()
  render()
}
el('pause').onclick = () => {
  const at = performance.now()
  if (waiting || !checkTime(at) || over()) return
  if (paused) clock.resume(game.turn())
  else clock.pause(at)
  failed = false
  paused = !paused
  selected = null
  stop()
  refresh()
}
function showHistory(open) {
  const log = el('moves')
  log.hidden = !open
  el('toggleMoves').setAttribute('aria-expanded', String(open))
  if (open) log.scrollTop = log.scrollHeight
}
el('toggleMoves').onclick = () => {
  const open = el('moves').hidden
  showHistory(open)
  save('historyOpen', String(open))
}
showHistory(read('historyOpen') === 'true')

el('save').onclick = () => {
  const link = document.createElement('a')
  link.download = 'web-chess.pgn'
  link.href = URL.createObjectURL(new Blob([game.pgn()], {type:'application/x-chess-pgn'}))
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 5000)
}

function gameSummary() {
  const [base, bonus, de, en] = currentControl
  const summary = document.createElement('span')
  summary.className = 'game-summary'
  const control = document.createElement('strong')
  const mode = document.createElement('span')
  mode.textContent = match ? t('Mensch vs Mensch','Human vs Human') : human ? t('Mensch vs Bot', 'Human vs Bot') : 'Bot vs Bot'
  if (base) {
    const label = de ? t(de, en) : t('Individuell', 'Custom')
    const minutes = Math.floor(base / 60)
    const duration = base % 60 ? minutes + ':' + String(base % 60).padStart(2, '0') : minutes
    control.textContent = label + ' · ' + duration + '+' + bonus
  } else {
    control.textContent = t('Unbegrenzt', 'Unlimited')
  }
  summary.append(control, mode)
  return summary
}

function render() {
  const whiteBelow = board.orientation() === 'white'
  for (const side of ['w','b']) {
    const row = el((side === 'w') === whiteBelow ? 'bottom' : 'top')
    row.innerHTML = '<img alt="" src="pieces/' + side + 'K.png"><span class="player-name"></span>'
    const player = row.lastChild
    const title = document.createElement('strong')
    title.textContent = match ? match.names[side] : side === human ? t('Du', 'You') : 'Stockfish'
    const detail = document.createElement('span')
    detail.textContent = match ? color(side) + (side===human ? t(" · Du"," · You") : "") : color(side) + (side === human ? '' : ' · ' + strengthLabel(el(side).value))
    player.append(title, detail)
    row.dataset.side = side
    const display = document.createElement('span')
    display.className = 'clock'
    display.id = 'clock-' + side
    display.setAttribute('role', 'timer')
    display.setAttribute('aria-label', color(side))
    if (row.id === 'top') row.append(gameSummary())
    row.append(display)
    row.classList.toggle('active', !waiting && !paused && !over() && game.turn() === side)
  }
  drawClocks()
  const targets = selected ? game.moves({square:selected, verbose:true}).map(m => m.to) : []
  for (const square of el('board').querySelectorAll('[data-square]')) {
    const key = square.dataset.square
    square.classList.toggle('last', key === last?.from || key === last?.to)
    square.classList.toggle('chosen', key === selected)
    square.classList.toggle('target', targets.includes(key))
  }
}
function localize() {
  localizeOnline()
  homeControls()
  paintScore()
  translateControls()
  for (const id of ['w', 'b']) {
    for (const option of el(id).options) option.textContent = strengthLabel(option.value)
  }
  updateDisplay()
}
let drawWorker, drawTimer
function cancelOffer() {
  clearTimeout(drawTimer)
  drawWorker?.terminate()
  drawWorker = null
}

function endByDecision(reason) {
  const at = performance.now()
  if (!human || waiting || over() || !checkTime(at)) return
  clock.pause(at)
  if (drag) drag.piece.style.cssText = ''
  drag = null
  if (el('promotion').open) el('promotion').close()
  decision = reason
  failed = paused = false
  selected = pending = null
  playSound('end')
  refresh()
}

el('resign').onclick = () => {
  if (!el('resign').disabled) el('confirmResign').showModal()
}
el('acceptResign').onclick = () => {
  el('confirmResign').close()
  if (match) return onlineAction('resign')
  endByDecision('resignation')
}

el('offerDraw').onclick = () => {
  if (match) return onlineAction('draw')
  if (el('offerDraw').disabled || !checkTime()) return
  let score = null
  let worker
  const finish = () => {
    if (worker !== drawWorker) return
    cancelOffer()
    if (over() || !checkTime()) return
    const rule = config.engine.draw ?? {fullMoves:20, marginCp:30, advantageCp:100}
    const threshold = moves.length >= 2 * rule.fullMoves ? -rule.marginCp : rule.advantageCp
    if (score !== null && score >= threshold) {
      endByDecision('agreement')
      return
    }
    drawReply = score === null ? 'error' : 'declined'
    updateDisplay()
    saveGame()
  }
  try {
    worker = new Worker('vendor/stockfish-18-lite-single.js')
    drawWorker = worker
    drawReply = null
    updateDisplay()
    const abort = () => { score = null; finish() }
    worker.onerror = abort
    worker.onmessage = ({data}) => {
      if (worker !== drawWorker) return
      if (data === 'uciok') worker.postMessage('isready')
      if (data === 'readyok') {
        worker.postMessage('position startpos' + (moves.length ? ' moves ' + moves.join(' ') : ''))
        worker.postMessage('go depth 10')
      }
      // Stockfish scores the position from the side to move (the human).
      const match = data.match(/\bscore (cp|mate) (-?\d+)/)
      if (match && !/lowerbound|upperbound/.test(data)) {
        score = match[1] === 'mate' ? Math.sign(Number(match[2])) * 100000 : Number(match[2])
      }
      if (data.startsWith('bestmove ')) finish()
    }
    drawTimer = setTimeout(abort, config.engine.timeoutMs)
    worker.postMessage('uci')
  } catch {
    cancelOffer()
    drawReply = 'error'
    updateDisplay()
  }
}

function resultDetails() {
  if (decision === 'agreement') {
    return {score:'½–½', pgn:'1/2-1/2', outcome:t('Remis', 'Draw'), reason:t('Remis vereinbart', 'Draw by agreement')}
  }
  const loser = decision === 'resignation' ? (match?.loser || human) : flagged || (game.isCheckmate() ? game.turn() : null)
  if (loser) {
    const winner = loser === 'w' ? 'b' : 'w'
    return {
      score: winner === 'w' ? '1–0' : '0–1',
      pgn: winner === 'w' ? '1-0' : '0-1',
      outcome: color(winner) + t(' gewinnt', ' wins'),
      reason: decision === 'resignation' ? color(loser) + t(' hat aufgegeben', ' resigned')
        : flagged ? t('Zeitüberschreitung', 'Time expired') : t('Schachmatt', 'Checkmate')
    }
  }
  let reason = t('50-Züge-Regel', '50-move rule')
  if (game.isStalemate()) reason = t('Patt', 'Stalemate')
  else if (game.isThreefoldRepetition()) reason = t('Stellungswiederholung', 'Threefold repetition')
  else if (game.isInsufficientMaterial()) reason = t('Zu wenig Material', 'Insufficient material')
  return {score:'½–½', pgn:'1/2-1/2', outcome:t('Remis', 'Draw'), reason}
}
el('showResult').onclick = () => el('result').showModal()
el('noRematch').onclick = () => onlineAction('cancelRematch')
el('newGame').onclick = () => {
  if (match) {
    if (match.left) return onlineAction('leave',{openOffers:true})
    if (match.rematch===human) return onlineAction('cancelRematch')
    return onlineAction('rematch',{accept:!!match.rematch})
  }
  el('result').close()
  el('start').click()
}

function updateDisplay() {
  const side = game.turn()
  const finished = over()
  if (!moves.length) el('moves').textContent = t('Noch keine Züge', 'No moves yet')
  el('start').hidden = prepared
  el('begin').hidden = !prepared
  el('pause').disabled = waiting || finished
  el('pause').classList.toggle('paused', paused)
  el('pause').querySelector('span').textContent = paused ? t('Fortsetzen', 'Resume') : 'Pause'
  el('save').disabled = !moves.length && !finished
  el('actions').hidden = !human
  el('resign').disabled = !human || waiting || finished
  el('offerDraw').disabled = !human || waiting || finished || paused || side !== human ||
    Boolean(drawWorker) || drawReply === 'declined'
  if (match) el('offerDraw').disabled = finished || !!match.draw
  const reply = el('drawReply')
  reply.hidden = !human || waiting || finished || paused || !(drawWorker || drawReply)
  reply.textContent = drawWorker ? t('Stockfish prüft das Remisangebot …', 'Stockfish is evaluating the offer…')
    : drawReply === 'declined' ? t('Remis abgelehnt. Du bist am Zug.', 'Draw declined. Your move.')
    : t('Prüfung fehlgeschlagen. Bitte erneut versuchen.', 'Evaluation failed. Please try again.')
  let message = color(side) + t(' ist am Zug', ' to move')
  if (match && side===human) message=t('Du bist am Zug','Your move')
  if (game.inCheck()) message += t(' · Schach', ' · Check')
  if (waiting) message = prepared
    ? t('Bereit · Zum Spielen „Start“ wählen', 'Ready · Select “Start” to play')
    : t('„Neue Partie“ zum Vorbereiten wählen', 'Select “New game” to prepare the board')
  if (paused) message = t('Partie pausiert', 'Game paused')
  if (failed) message = t('Stockfish-Fehler · Mit Fortsetzen erneut versuchen', 'Stockfish error · Press Resume to retry')
  if (finished) {
    const {score, outcome, reason} = resultDetails()
    el('score').textContent = score
    el('outcome').textContent = outcome
    el('reason').textContent = reason
    message = score + ' · ' + outcome + ' · ' + reason
  }
  el('status').dataset.state = finished ? 'end' : paused ? 'paused' : match && side===human ? 'mine' : side
  el('status').textContent = message
  render()
}
function refresh(showResult = true) {
  evaluatePosition()
  updateDisplay()
  if (over()) {
    clearInterval(ticker)
    stop()
    game.header('Result', resultDetails().pgn)
    if (flagged) game.header('Termination', 'time forfeit')
    if (decision) game.header('Termination', 'normal')
    if (el('restart').open) el('restart').close()
    if (el('confirmResign').open) el('confirmResign').close()
    if (showResult) el('result').showModal()
  } else if (!match && !paused && game.turn() !== human) {
    think(game.turn())
  }
  saveGame()
}
function play(move) {
  if (match) {
    if (!over() && game.turn()===human) onlineAction('move',{move:move.from+move.to+(move.promotion||''),ply:moves.length})
    return
  }
  const at = performance.now()
  if (paused || over() || !checkTime(at)) return
  cancelOffer()
  drawReply = null
  last = game.move(move)
  clock.complete(last.color, at, game.isGameOver())
  playSound(over() ? 'end' : game.inCheck() ? 'check' : last.captured ? 'capture' : 'move')
  selected = null
  board.position(game.fen(), false)
  appendMove(last)
  refresh()
}
function appendMove(move) {
  moves.push(move.from + move.to + (move.promotion || ''))
  const log = el('moves')
  if (moves.length === 1) log.textContent = ''
  if (move.color === 'w') {
    const row = document.createElement('div')
    row.textContent = Math.ceil(moves.length / 2) + '.'
    log.append(row)
  }
  const cell = document.createElement('span')
  cell.textContent = move.san
  log.lastChild.append(cell)
  log.scrollTop = log.scrollHeight
}

function think(side) {
  const startedAt = performance.now()
  const minimum = human ? 0 : (config.engine.botMoveIntervalMs ?? 1500)
  const scheduleMove = move => {
    const now = performance.now()
    const delay = Math.max(0, minimum - (now - startedAt))
    if (delay > 0) {
      if (!checkTime(now)) return
      clock.pause(now)
      saveGame()
    }
    timer = setTimeout(() => {
      if (delay > 0) clock.resume(side)
      play(move)
    }, delay)
  }
  const opening = moves.length < config.engine.openingPlies
  if (opening && config.engine.openingBook) {
    const move = bookMove(game)
    if (move) {
      scheduleMove(move)
      return
    }
  }
  const fail = () => {
    const at = performance.now()
    if (!checkTime(at)) return
    clock.pause(at)
    stop()
    failed = paused = true
    refresh()
  }
  try {
    let worker = workers[side]
    const search = () => {
      const strength = el(side).value
      const limited = strength !== 'unlimited'
      worker.postMessage('setoption name Skill Level value 20')
      worker.postMessage('setoption name UCI_LimitStrength value ' + limited)
      if (limited) worker.postMessage('setoption name UCI_Elo value ' + strength)
      worker.postMessage('position startpos' + (moves.length ? ' moves ' + moves.join(' ') : ''))
      // Read both clocks after the worker has loaded. Stockfish budgets its own time.
      clearTimeout(timer)
      const now = performance.now()
      if (!checkTime(now)) return
      const state = clock.snapshot(now)
      const budget = color => state.countUp
        ? config.engine.virtualClockMs
        : Math.max(1, Math.floor(state[color]))
      const inc = state.countUp ? 0 : state.increment
      // In timed games the chess clock, not the startup watchdog, ends the turn.
      if (state.countUp) timer = setTimeout(fail, config.engine.timeoutMs)
      const depth = config.engine.openingDepth
      const limit = opening && Number.isInteger(depth) && depth > 0 ? ' depth ' + depth : ''
      worker.postMessage(`go wtime ${budget('w')} btime ${budget('b')} winc ${inc} binc ${inc}${limit}`)
    }
    const fresh = !worker
    if (fresh) worker = workers[side] = new Worker('vendor/stockfish-18-lite-single.js')
    worker.onerror = () => { if (workers[side] === worker) fail() }
    worker.onmessage = ({data}) => {
      if (worker !== workers[side] || side !== game.turn()) return
      if (data === 'uciok') worker.postMessage('isready')
      if (data === 'readyok') search()
      scoreInfo(data, side)
      if (data.startsWith('bestmove ')) {
        clearTimeout(timer)
        const uci = data.split(' ')[1]
        const move = game.moves({verbose:true}).find(move => move.lan === uci)
        if (move) scheduleMove(move)
        else fail()
      }
    }
    timer = setTimeout(fail, config.engine.timeoutMs)
    if (fresh) worker.postMessage('uci')
    else search()
  } catch { fail() }
}

function startOfferBot({base,inc,side}) {
  if (match) return
  if (!waiting && !over()) {
    if (!paused) el('pause').click()
    try {
      const current=sessionStorage.getItem(gameKey)
      if (current && !sessionStorage.getItem(previousKey)) sessionStorage.setItem(previousKey,current)
    } catch {}
  }
  for (const modal of document.querySelectorAll('dialog[open]')) modal.close()
  prepared=false
  el('side').value=side
  configure(false,false)
  controls.value=Object.keys(presets).find(k=>presets[k][0]===base && presets[k][1]===inc) || 'off'
  el('customTime').hidden=true
  showPage(true,true)
  setup(presets[controls.value] || [base,inc])
  board.orientation(side==='w'?'white':'black')
  render()
  saveGame()
  playSound('move')
}

function syncOnline(next) {
  const fresh = match?.id !== next.id
  const changed = fresh || next.moves.length !== moves.length || match.end !== next.end || match.draw !== next.draw
  if (fresh) {
    if (!waiting && !paused && !over()) el('pause').click()
    stop()
    clearInterval(ticker)
    for (const modal of document.querySelectorAll('dialog[open]')) modal.close()
    document.body.classList.add('in-match')
    document.querySelector('.brand').removeAttribute('href')
    warned.clear()
    waiting = prepared = failed = paused = false
    selected = last = pending = drag = drawReply = null
    game = new Chess()
    human = next.side
    moves.length = 0
    el('moves').textContent = ''
    game.header('White', next.names.w, 'Black', next.names.b, 'TimeControl', next.base ? next.base+'+'+next.inc : '-')
    currentControl = Object.values(presets).find(a=>a[0]===next.base && a[1]===next.inc) || [next.base,next.inc]
    board.orientation(human==='w'?'white':'black')
    clock = new ChessClock(next.base,next.inc)
    ticker = setInterval(()=>drawClocks(),100)
    playSound('move')
  }
  const invited = !fresh && next.rematch && next.rematch!==human && match.rematch!==next.rematch
  match = next
  if (fresh) showPage(true,true)
  flagged = next.end==='timeout' ? next.loser : null
  decision = ['resignation','agreement'].includes(next.end) ? next.end : null
  const moved = moves.length !== next.moves.length
  if (fresh || moved || next.end) {
    selected = pending = null
    if (drag) drag.piece.style.cssText = ''
    drag = null
    if (el('promotion').open) el('promotion').close()
    for (const uci of next.moves.slice(moves.length)) {
      last = game.move({from:uci.slice(0,2),to:uci.slice(2,4),promotion:uci[4]})
      appendMove(last)
    }
    if (fresh || moved) board.position(game.fen(),false)
  }
  clock.restore({...next.time,active:next.end?null:game.turn(),at:performance.now(),
    countUp:!next.base,increment:next.inc*1000})
  if (invited && !el('result').open) {
    playSound('move')
    el('result').showModal()
  }
  if (!changed) return
  if (next.end) playSound('end')
  else if (moved) playSound(game.inCheck()?'check':last?.captured?'capture':'move')
  refresh()
}

function squareAt(e) {
  return document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-square]')?.dataset.square
}
function attempt(to) {
  const move = game.moves({square:selected, verbose:true}).find(m => m.to === to)
  if (!move) { selected = null; render(); return }
  if (!move.promotion) return play({from:selected, to})
  pending = {from:selected, to}
  el('promotion').returnValue = ''
  el('promotion').showModal()
  saveGame()
}
el('promotion').onclose = () => {
  const promotion = el('promotion').returnValue
  if (promotion && pending) play({...pending, promotion})
  pending = null
  saveGame()
}

const surface = el('board')
surface.ondragstart = () => false
surface.onpointerdown = e => {
  if (waiting || e.button || drag || paused || game.turn() !== human || over()) return
  const square = squareAt(e)
  if (!square) return
  if (game.get(square)?.color !== human) {
    if (selected) attempt(square)
    return
  }
  surface.setPointerCapture(e.pointerId)
  drag = {id:e.pointerId, x:e.clientX, y:e.clientY, repeat:selected === square,
    piece:surface.querySelector('[data-square="' + square + '"] img')}
  selected = square
  render()
}
surface.onpointermove = e => {
  if (drag?.id !== e.pointerId) return
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y
  drag.piece.style.cssText = 'pointer-events:none;position:relative;z-index:5;transform:translate(' + dx + 'px,' + dy + 'px)'
}
surface.onpointerup = surface.onpointercancel = e => {
  if (drag?.id !== e.pointerId) return
  const {piece, repeat} = drag
  drag = null
  piece.style.cssText = ''
  const to = squareAt(e)
  if (!selected || paused || game.turn() !== human) return
  if (to && to !== selected && e.type === 'pointerup') attempt(to)
  else if (repeat) { selected = null; render() }
}
let boardWidth = 0
function fitBoard() {
  const width = el('board').clientWidth
  if (width === boardWidth) return
  boardWidth = width
  board.resize()
  render()
}
if ('ResizeObserver' in window) new ResizeObserver(fitBoard).observe(el('board'))
else window.onresize = fitBoard
el('swapGame').onclick=()=>{
  if (match) return
  const previous=sessionStorage.getItem(previousKey)
  if (!previous) return
  const current=sessionStorage.getItem(gameKey)
  if (current && !waiting && !over()) sessionStorage.setItem(previousKey,current)
  else sessionStorage.removeItem(previousKey)
  sessionStorage.setItem(gameKey,previous)
  window.removeEventListener('pagehide',saveGame)
  history.replaceState(null,'','#play')
  location.reload()
}
function homeControls() {
  try { el('swapGame').hidden=!!match || !sessionStorage.getItem(previousKey) } catch {}
  el('backToGame').hidden=(!prepared && waiting) || !!match
  el('backToGame').textContent=over()?t('Ergebnis ansehen','View result'):
    prepared?t('Zum Brett','View board'):t('Partie fortsetzen','Resume game')
}
function showPage(play,replace=false) {
  if (!play && match) play=true
  if (!play && !waiting && !paused && !over()) el('pause').click()
  document.body.classList.toggle('at-home',!play)
  const hash=play?'#play':'#home'
  if (location.hash!==hash) history[replace?'replaceState':'pushState'](null,'',hash)
  if (play) {
    boardWidth=0
    fitBoard()
  } else homeControls()
  window.scrollTo(0,0)
}
document.querySelector('.brand').onclick=e=>{
  e.preventDefault()
  if (!match) showPage(false)
}
window.addEventListener('hashchange',()=>showPage(location.hash==='#play',true))
el('backToGame').onclick=()=>{
  showPage(true)
  if (over()) el('result').showModal()
  else if (paused) el('pause').click()
}
for (const mode of ['human','bots']) {
  el('home-'+mode).onclick=()=>{
    if (match) return showPage(true)
    showPage(true)
    configure(mode==='bots')
    el('start').click()
  }
}
document.querySelector('.modeHeading a').onclick=e=>{
  e.preventDefault()
  el('guide').open=true
  el('guide').scrollIntoView({block:'nearest'})
}
configure(read('mode', ['human', 'bots']) === 'bots', false)
translateControls()
const savedGame = readGame()
if (savedGame) {
  if (location.hash!=='#home' && location.hash!=='#offers') {
    document.body.classList.remove('at-home')
    history.replaceState(null,'','#play')
  }
  if (savedGame.human) el('side').value=savedGame.human
  configure(!savedGame.human,false)
  restoreGame(savedGame)
  if (location.hash==='#home') showPage(false,true)
}
else preview()
window.addEventListener('pagehide', saveGame)
el('result').addEventListener('close', saveGame)
localize()
listen(localize)
connectOnline(syncOnline,()=>waiting || paused,startOfferBot)

/*
 * Web Chess | game.js
 * Spielregeln, Bedienung, Stockfish-Anbindung und PGN-Export
 * Projekt: antiproton/chess | Lizenz: GPL-3.0
 * Erstellt: 29.12.2026 09:16:15 | Zuletzt geändert: 29.12.2026 | Version: 0.1.6
 * Änderungsverlauf (Europe/Berlin)
 * 29.12.2026  0.1.6  Ziel-Elo je Bot an Stockfish übergeben und bisherige Stufen übernehmen.
 * 29.12.2026  0.1.5  Dateikopf und Änderungsverlauf ergänzt.
 * 29.12.2026 09:36:51  0.1.4  Engine-Zeiten und Spielvorgaben aus der Konfiguration übernommen.
 * 29.12.2026 09:33:59  0.1.3  Zugverlauf ein- und ausblendbar gemacht.
 * 29.12.2026 09:28:30  0.1.2  Spielmodus, Farbe, Spielstärken und Ausrichtung gespeichert.
 * 29.12.2026 09:21:07  0.1.1  Zugtempo, Übersetzungen und Ton integriert.
 * 29.12.2026 09:16:15  0.1.0  Partiesteuerung und Stockfish eingebunden.
 */
import { Chess } from './vendor/chess.js'

import { t, interval, listen, playSound, read, save, config } from './preferences.js?v=0.1.5'

const el = id => document.getElementById(id)
const color = side => side === 'w' ? t('Weiß', 'White') : t('Schwarz', 'Black')
const board = Chessboard('board', { position: 'start', pieceTheme: 'pieces/{piece}.png' })
let game, human, paused, selected, drag, timer, last, pending, botMode = false
let workers = {}
let readyMove, turnStart, failed

function scheduleMove() {
  if (!readyMove) return
  clearTimeout(timer)
  const delay = Math.max(0, turnStart + interval() - performance.now())
  timer = setTimeout(() => {
    const move = readyMove
    readyMove = null
    play(move)
  }, delay)
}
const moves = []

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
}
el('human').onclick = () => configure(false)
el('bots').onclick = () => configure(true)
el('side').value = read('side', ['w', 'b'])
el('side').onchange = () => {
  save('side', el('side').value)
  configure(false)
}

function stop() {
  readyMove = null
  clearTimeout(timer)
  Object.values(workers).forEach(worker => worker.terminate())
  workers = {}
}
function name(side) {
  return side === human ? t('Du', 'You') : 'Stockfish · ' + strengthLabel(el(side).value)
}
function start() {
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
  refresh()
}
el('start').onclick = () => {
  if (!moves.length || game.isGameOver() || confirm(t('Aktuelle Partie beenden und neu starten?', 'End this game and start a new one?'))) start()
}
el('flip').onclick = () => {
  board.flip()
  save('orientation.' + (human || 'bots'), board.orientation())
  render()
}
el('pause').onclick = () => {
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

function render() {
  const whiteBelow = board.orientation() === 'white'
  for (const side of ['w','b']) {
    const row = el((side === 'w') === whiteBelow ? 'bottom' : 'top')
    row.innerHTML = '<img alt="" src="pieces/' + side + 'K.png">' + name(side) + ' · ' + color(side)
    row.classList.toggle('active', !paused && !game.isGameOver() && game.turn() === side)
  }
  const targets = selected ? game.moves({square:selected, verbose:true}).map(m => m.to) : []
  for (const square of el('board').querySelectorAll('[data-square]')) {
    const key = square.dataset.square
    square.classList.toggle('last', key === last?.from || key === last?.to)
    square.classList.toggle('chosen', key === selected)
    square.classList.toggle('target', targets.includes(key))
  }
}
function localize() {
  for (const id of ['w', 'b']) {
    for (const option of el(id).options) option.textContent = strengthLabel(option.value)
  }
  updateDisplay()
}
function updateDisplay() {
  const side = game.turn()
  const over = game.isGameOver()
  if (!moves.length) el('moves').textContent = t('Noch keine Züge', 'No moves yet')
  el('pause').disabled = over
  el('pause').textContent = paused ? t('Fortsetzen', 'Resume') : 'Pause'
  el('save').disabled = !moves.length
  let message = color(side) + t(' ist am Zug', ' to move')
  if (game.inCheck()) message += t(' · Schach', ' · Check')
  if (paused) message = t('Partie pausiert', 'Game paused')
  if (failed) message = t('Stockfish-Fehler · Mit Fortsetzen erneut versuchen', 'Stockfish error · Press Resume to retry')
  if (over) {
    if (game.isCheckmate()) message = t('Schachmatt · ', 'Checkmate · ') + color(last.color) + t(' gewinnt', ' wins')
    else if (game.isStalemate()) message = t('Remis · Patt', 'Draw · Stalemate')
    else if (game.isThreefoldRepetition()) message = t('Remis · Stellungswiederholung', 'Draw · Threefold repetition')
    else if (game.isInsufficientMaterial()) message = t('Remis · Zu wenig Material', 'Draw · Insufficient material')
    else message = t('Remis · 50-Züge-Regel', 'Draw · 50-move rule')
  }
  el('status').textContent = message
  render()
}
function refresh() {
  updateDisplay()
  if (game.isGameOver()) {
    stop()
    game.header('Result', game.isCheckmate() ? (game.turn() === 'w' ? '0-1' : '1-0') : '1/2-1/2')
  } else if (!paused && game.turn() !== human) {
    turnStart = performance.now()
    think(game.turn())
  }
}
function play(move) {
  last = game.move(move)
  playSound(game.isGameOver() ? 'end' : game.inCheck() ? 'check' : last.captured ? 'capture' : 'move')
  selected = null
  moves.push(last.from + last.to + (last.promotion || ''))
  board.position(game.fen(), false)
  const log = el('moves')
  if (moves.length === 1) log.textContent = ''
  if (last.color === 'w') {
    const row = document.createElement('div')
    row.textContent = Math.ceil(moves.length / 2) + '.'
    log.append(row)
  }
  const cell = document.createElement('span')
  cell.textContent = last.san
  log.lastChild.append(cell)
  log.scrollTop = log.scrollHeight
  refresh()
}

function think(side) {
  const fail = () => {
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
      worker.postMessage('go movetime ' + config.engine.searchMs)
    }
    const fresh = !worker
    if (fresh) worker = workers[side] = new Worker('vendor/stockfish-18-lite-single.js')
    worker.onerror = () => { if (workers[side] === worker) fail() }
    worker.onmessage = ({data}) => {
      if (worker !== workers[side] || side !== game.turn()) return
      if (data === 'uciok') worker.postMessage('isready')
      if (data === 'readyok') search()
      if (data.startsWith('bestmove ')) {
        clearTimeout(timer)
        const uci = data.split(' ')[1]
        readyMove = game.moves({verbose:true}).find(move => move.lan === uci)
        if (readyMove) scheduleMove()
        else fail()
      }
    }
    timer = setTimeout(fail, config.engine.timeoutMs)
    if (fresh) worker.postMessage('uci')
    else search()
  } catch { fail() }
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
}
el('promotion').onclose = () => {
  const promotion = el('promotion').returnValue
  if (promotion && pending) play({...pending, promotion})
  pending = null
}

const surface = el('board')
surface.ondragstart = () => false
surface.onpointerdown = e => {
  if (e.button || drag || paused || game.turn() !== human || game.isGameOver()) return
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
window.onresize = () => { board.resize(); render() }
configure(read('mode', ['human', 'bots']) === 'bots', false)
start()
localize()
listen(localize, scheduleMove)

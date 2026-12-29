/*
 * Web Chess | clock.js
 * Schachuhren mit Fischer-Zeitgutschrift und getrenntem Zeitgeber
 * Projekt: antiproton/chess | Lizenz: GPL-3.0
 * Erstellt: 29.12.2026 | Zuletzt geändert: 29.12.2026 | Version: 0.1.15
 * Änderungsverlauf (Europe/Berlin)
 * 29.12.2026  0.1.15  Doppelpunkt vor Zehntelsekunden in beiden Sprachen.
 * 29.12.2026  0.1.14  Letzte zehn Sekunden der Restzeit mit Zehnteln anzeigen.
 * 29.12.2026  0.1.9  Verbrauchte Zeit im unbegrenzten Modus je Seite addieren.
 * 29.12.2026  0.1.8  Zeitberechnung, Zustandsübernahme und Anzeigeformat ergänzt.
 */

// All timestamps and balances use milliseconds in the same time domain.
// An online client can supply a server-aligned now() and apply server snapshots.
export class ChessClock {
  constructor(seconds, increment, now = () => performance.now()) {
    this.now = now
    this.restore({
      w: seconds * 1000, b: seconds * 1000, increment: increment * 1000,
      active: 'w', countUp: seconds === 0, at: now()
    })
  }
  restore({w, b, active, at, increment, countUp = false}) {
    this.countUp = countUp
    this.balance = {w, b}
    this.active = active
    this.at = at
    this.increment = increment
  }
  snapshot(at = this.now()) {
    const state = {...this.balance, active:this.active, at, increment:this.increment, countUp:this.countUp}
    if (this.active) {
      const elapsed = Math.max(0, at - this.at)
      state[this.active] = this.countUp ? state[this.active] + elapsed : Math.max(0, state[this.active] - elapsed)
    }
    return state
  }
  pause(at = this.now()) {
    this.restore({...this.snapshot(at), active:null})
  }
  resume(side) {
    if (!this.active && (this.countUp || (this.balance.w && this.balance.b))) {
      this.active = side
      this.at = this.now()
    }
  }
  complete(side, at, over) {
    if (this.active !== side) return
    const state = this.snapshot(at)
    if (!this.countUp && state[side] > 0) state[side] += this.increment
    state.active = over || (!this.countUp && !state[side]) ? null : side === 'w' ? 'b' : 'w'
    this.restore(state)
  }
}

export function formatTime(ms, countUp = false) {
  if (!countUp && ms <= 10000) {
    // Round up so an active clock never displays zero before the flag falls.
    const tenths = Math.ceil(Math.max(0, ms) / 100)
    return '00:' + String(Math.floor(tenths / 10)).padStart(2, '0') + ':' + tenths % 10
  }
  const total = countUp ? Math.floor(ms / 1000) : Math.ceil(ms / 1000)
  const pad = n => String(n).padStart(2, '0')
  const hours = Math.floor(total / 3600)
  return (hours ? hours + ':' : '') + pad(Math.floor(total / 60) % 60) + ':' + pad(total % 60)
}

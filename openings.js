/*
 * Web Chess | openings.js
 * Lokale Eröffnungsvarianten in internationaler Schachnotation
 * Projekt: antiproton/chess | Lizenz: GPL-3.0
 * Erstellt: 29.12.2026 | Zuletzt geändert: 29.12.2026 | Version: 0.1.18
 * Änderungsverlauf (Europe/Berlin)
 * 29.12.2026  0.1.18  Eröffnungsbuch mit zufälliger Variantenwahl angelegt.
 */

// Eine Variante pro Zeile, SAN ohne Zugnummern. Rochade mit dem Buchstaben O.
// Häufigere Fortsetzungen erhalten durch die Anzahl der Varianten mehr Gewicht.
export const lines = [
  // Offene Spiele
  'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5',
  'e4 e5 Nf3 Nc6 Bb5 Nf6 O-O Nxe4 d4 Nd6 Bxc6 dxc6',
  'e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O',
  'e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Bc5 O-O d6 c3 a6',
  'e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nc3 Bb4 Nxc6 bxc6',
  'e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 d4 d5 Bd3 Be7',
  'e4 e5 Nc3 Nf6 Bc4 Nc6 d3 Bc5 Nf3 d6',
  'e4 e5 Bc4 Nf6 d3 Bc5 Nf3 Nc6 O-O d6',
  'e4 e5 f4 exf4 Nf3 d5 exd5 Nf6 Bc4 Nxd5',
  // Sizilianisch
  'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be3 e5',
  'e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6 Be3 Bg7',
  'e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5 Ndb5 d6',
  'e4 c5 Nf3 e6 d4 cxd4 Nxd4 Nc6 Nc3 Qc7 Be3 a6',
  'e4 c5 Nf3 Nc6 Bb5 g6 O-O Bg7 Re1 e5',
  'e4 c5 c3 Nf6 e5 Nd5 d4 cxd4 Nf3 Nc6',
  'e4 c5 Nc3 Nc6 g3 g6 Bg2 Bg7 d3 d6',
  // Französisch, Caro-Kann, Skandinavisch und Pirc
  'e4 e6 d4 d5 Nc3 Bb4 e5 c5 a3 Bxc3+ bxc3 Ne7',
  'e4 e6 d4 d5 e5 c5 c3 Nc6 Nf3 Qb6 Bd3 cxd4',
  'e4 e6 d4 d5 exd5 exd5 Nf3 Nf6 Bd3 Bd6',
  'e4 e6 d4 d5 Nd2 c5 exd5 exd5 Ngf3 Nc6',
  'e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 h4 h6',
  'e4 c6 d4 d5 e5 Bf5 Nf3 e6 Be2 c5 O-O Nc6',
  'e4 c6 d4 d5 exd5 cxd5 Bd3 Nc6 c3 Nf6',
  'e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 c6',
  'e4 d6 d4 Nf6 Nc3 g6 Nf3 Bg7 Be2 O-O',
  // Damengambit, Slawisch und Londoner System
  'd4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 Nbd7',
  'd4 d5 c4 e6 Nf3 Nf6 Nc3 Be7 Bf4 O-O e3 c5',
  'd4 d5 c4 dxc4 Nf3 Nf6 e3 e6 Bxc4 c5 O-O a6',
  'd4 d5 c4 c6 Nf3 Nf6 Nc3 dxc4 a4 Bf5 e3 e6',
  'd4 d5 c4 c6 Nc3 Nf6 Nf3 e6 e3 Nbd7 Bd3 dxc4',
  'd4 d5 Bf4 Nf6 e3 c5 c3 Nc6 Nd2 Bf5',
  'd4 d5 Nf3 Nf6 Bf4 e6 e3 c5 c3 Nc6',
  'd4 d5 Nf3 Nf6 c4 e6 Nc3 Be7 Bg5 O-O',
  // Indische Verteidigungen
  'd4 Nf6 c4 g6 Nc3 Bg7 e4 d6 Nf3 O-O Be2 e5',
  'd4 Nf6 c4 g6 Nc3 d5 cxd5 Nxd5 e4 Nxc3 bxc3 Bg7',
  'd4 Nf6 c4 e6 Nc3 Bb4 e3 O-O Bd3 d5 Nf3 c5',
  'd4 Nf6 c4 e6 Nf3 b6 g3 Bb7 Bg2 Be7 O-O O-O',
  'd4 Nf6 c4 e6 g3 d5 Bg2 Be7 Nf3 O-O O-O dxc4',
  'd4 Nf6 Nf3 g6 c4 Bg7 Nc3 d6 e4 O-O',
  'd4 Nf6 Bf4 d5 e3 c5 c3 Nc6 Nd2 e6',
  // Englisch, Réti und Flankeneröffnungen
  'c4 e5 Nc3 Nf6 g3 d5 cxd5 Nxd5 Bg2 Nb6',
  'c4 c5 Nc3 Nc6 g3 g6 Bg2 Bg7 Nf3 Nf6',
  'c4 Nf6 Nc3 e6 Nf3 d5 d4 Be7 Bg5 O-O',
  'Nf3 d5 g3 Nf6 Bg2 e6 O-O Be7 d3 O-O',
  'Nf3 d5 c4 e6 d4 Nf6 Nc3 Be7 Bg5 O-O',
  'Nf3 Nf6 c4 g6 Nc3 Bg7 d4 O-O e4 d6',
  'g3 d5 Bg2 e5 d3 Nf6 Nf3 Nc6 O-O Be7',
  'b3 e5 Bb2 Nc6 e3 Nf6 Bb5 Bd6 Nf3 e4',
  'f4 d5 Nf3 Nf6 e3 g6 b3 Bg7 Bb2 O-O'
]

const choices = new Map()
for (const line of lines) {
  let prefix = ''
  for (const san of line.split(' ')) {
    if (!choices.has(prefix)) choices.set(prefix, [])
    choices.get(prefix).push(san)
    prefix += san + ' '
  }
}

export function bookMove(game) {
  const options = choices.get(game.history().map(san => san + ' ').join(''))
  if (!options) return null
  const san = options[Math.floor(Math.random() * options.length)]
  return game.moves({verbose:true}).find(move => move.san === san) || null
}

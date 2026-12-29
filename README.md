<!--
Web Chess | README.md
Player guide, installation and licensing
Project: antiproton/chess | License: GPL-3.0
Created: 2026-12-29 09:04:40 | Updated: 2026-12-29 | Version: 0.1.18
Change history (Europe/Berlin)
2026-12-29  0.1.18  Documented the local opening book and early search limits.
2026-12-29  0.1.17  Clarified when clocks and bots start on a fresh page.
2026-12-29  0.1.16  Documented automatic same-tab game recovery after reload.
2026-12-29  0.1.14  Documented game results and the final ten seconds.
2026-12-29  0.1.13  Documented the current game mode and time control above the board.
2026-12-29  0.1.12  Documented automatic Stockfish time management.
2026-12-29  0.1.10  Added a preview and instructions for switching themes.
2026-12-29  0.1.9  Documented elapsed time in unlimited games.
2026-12-29  0.1.8  Added time controls, increments and timeout rules.
2026-12-29  0.1.6  Documented target Elo settings and unlimited strength.
2026-12-29           Docs   Added a direct link to the game and revised the English guide.
2026-12-29 09:39:55  0.1.5  Added file headers and change history.
2026-12-29 09:36:51  0.1.4  Centralized game, board and engine defaults in config.php.
2026-12-29 09:33:59  0.1.3  Moved the entry point to index.php and made move history collapsible.
2026-12-29 09:28:30  0.1.2  Added wooden squares, a blue frame and persistent preferences.
2026-12-29 09:21:07  0.1.1  Added German and English controls, sounds and adjustable bot timing.
2026-12-29 09:16:15  0.1.0  Added Stockfish 18 Lite, two game modes and PGN export.
2026-12-29 09:04:40  Start  Created the repository, README and Git settings.
-->

# Web Chess

**[Play Web Chess on netreal.de](https://netreal.de/chess/)**

Play as White or Black against Stockfish 18 Lite, or watch two bots play each other. The engine runs in your browser. You can switch between English and German at any time using the menu in the top right.

Use the sun or moon button to switch between dark and light themes. Your browser remembers the selection. The board fits the available window height on desktop. On phones, move history appears directly below the board.

[![Web Chess in dark mode with two Stockfish engines](docs/web-chess.png)](https://netreal.de/chess/)

## How to play

On a fresh page, the board previews your settings. Both clocks and the bots wait until you select **New game**. Reloading an existing game still resumes it automatically.

1. Choose **Human vs Bot** or **Bot vs Bot**.
2. Pick your color and set the difficulty for each bot. Select **New game** to apply the mode and color.
3. Drag a piece or select it and then tap its destination.

Each bot has its own **Target Elo**. Choose from 1320, 1500, 1700, 1900, 2100, 2300, 2500, 2700, 2900 or 3190 Elo. Both bots default to 1700. **Unlimited** turns off strength limiting. These are engine targets. Actual performance depends on hardware and search time.

Changes apply to the next search. Saved choices from older versions are mapped approximately to the new settings.

You can pause the game, flip the board, toggle sound and expand **Move history**.

**Reloading the same tab resumes your game automatically.** The position, move history, side to move, time control and clocks are restored from browser session storage. The active clock keeps running during a reload. Stockfish restarts any interrupted search. Paused games stay paused and finished games keep their result. Select **New game** to start over.

Export a PGN before closing the tab if you want to keep a permanent record. Recovery requires session storage and does not sync across devices. Your browser remembers the language, sound, game mode, color, bot levels, theme, board orientation and move history visibility.

## Opening book

Both bots can play directly from [49 opening lines](openings.js). The book matches the exact move sequence and randomly selects a continuation, weighted by how many lines include it. Legal book moves are shared across difficulty settings.

Outside the book, Stockfish uses the game clocks and a depth limit of 10 for the first 16 half-moves (eight turns per side). After that it manages its time normally. In [config.php](config.php), set `openingBook` to false to skip book moves, `openingDepth` to 0 to remove the early depth cap, or `openingPlies` to 0 to disable both.

## Chess clocks

The upper player row shows the current game mode and time control. Choose a time control and select **New game** to apply it. With **Unlimited** (the default), both clocks start at **00:00**. Only the side to move accumulates time. There are no time warnings or losses on time.

Timed presets are 1+0, 3+2, 5+0, 10+0, 15+10 and 60+30. For example, 3+2 gives each side three minutes plus two seconds after each completed move. **Custom** lets you set minutes, seconds and an increment.

White's clock starts when the game begins. Stockfish allocates its own thinking time using both remaining clock times and the increment. The board plays the engine’s move immediately. In unlimited games, the engine receives a fresh virtual clock of 30 seconds for each search so it can still manage its time. This does not limit either player’s clock. Both clocks stop during a pause and at the end of the game. In timed games, below 30 seconds the clock turns red and a warning sounds if audio is enabled and unlocked. The countdown shows tenths of a second for the final ten seconds. Running out of time loses the game. The PGN includes the time control and result.

At game end, the result window shows the score (White first) and reason. Choose **View board** to inspect the final position and export the PGN, or **New game** to play again.

The browser remembers the selected control across reloads. The clock module supports timestamped snapshots for future online play. This version runs locally against bots.

## Run locally

Use PHP 7.3 or later. All runtime files are included. No build step or database is required.

- **XAMPP** — Clone this repository into `htdocs/chess`, start Apache and open [localhost/chess](http://localhost/chess/).
- **PHP development server** — Run `php -S localhost:8080` from the repository root and open [localhost:8080](http://localhost:8080/).

When updating manually, remove any old `index.html` so the server loads `index.php`. Serve `.wasm` files as `application/wasm`.

## Configuration

Edit [config.php](config.php) to change the defaults, available difficulty levels, time controls, virtual clock and board colors. These values are public. Saved preferences override defaults in the same browser.

[Version history and file register](CHANGELOG.md) (German)

## Sources and licenses

Web Chess is distributed under [GPLv3](LICENSE). Runtime files are included. The npm lockfile records their upstream packages.

- Stockfish.js 18.0.0, single-thread Lite build, GPLv3. [Corresponding upstream source and build instructions](https://github.com/nmrugg/stockfish.js/tree/3f5d4d17bee569cbec41d5f6abed23717eb17c01). Worker and WASM from stockfish/src.
- [Chessboard.js](https://chessboardjs.com/) 1.0.0 and jQuery 3.7.1 (MIT), [chess.js](https://github.com/jhlywa/chess.js) 1.4.0 (BSD-2-Clause). See [third-party notices](vendor/NOTICES.txt).
- Wikipedia chess pieces by Cburnett from stockfish/examples/img/chesspieces/wikipedia, shared under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). [Original set](https://commons.wikimedia.org/wiki/Category:SVG_chess_pieces/Standard).

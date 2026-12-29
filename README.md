# Web Chess · Online Schach 0.1.4

Play either side against Stockfish 18 Lite or watch two independently configured engines play. German and English interface, tap or drag moves, pause, flip the board and export PGN. Mode and color apply on **Neue Partie**. Each bot reads its skill setting before searching. Refreshing clears the game.

## Run

Clone the repository into XAMPP's htdocs/chess folder, start Apache and visit http://localhost/chess/ or run `php -S localhost:8080` from the repository root and visit http://localhost:8080/. Serve .wasm as application/wasm. PHP serves index.php. Remove any older index.html when updating manually. No build, external CDN or database required.

## Sources and licenses

Web Chess is distributed under GPLv3 (LICENSE). Runtime files are included. The npm lockfile records their upstream packages.

- Stockfish.js 18.0.0, single-thread Lite build, GPLv3. [Corresponding upstream source and build instructions](https://github.com/nmrugg/stockfish.js/tree/3f5d4d17bee569cbec41d5f6abed23717eb17c01). Worker and WASM from stockfish/src.
- [Chessboard.js](https://chessboardjs.com/) 1.0.0 and jQuery 3.7.1 (MIT), [chess.js](https://github.com/jhlywa/chess.js) 1.4.0 (BSD-2-Clause). See vendor/NOTICES.txt.
- Wikipedia chess pieces by Cburnett from stockfish/examples/img/chesspieces/wikipedia, shared under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). [Original set](https://commons.wikimedia.org/wiki/Category:SVG_chess_pieces/Standard).

## Preferences

Edit `config.php` to set site defaults, available difficulty levels, speed limits, engine timing and board colors. Use PHP 7.3 or later. Configuration values are public. Keep a copy of custom settings before updating. Individual choices override defaults in the same browser and are never written back to PHP. Clear site storage to use all site defaults again.

Switch languages during play. Sound effects are synthesized locally with Web Audio after a user gesture. The slider sets the minimum bot turn duration (0.5–5 s), including the fixed 500 ms engine search. Loading or slower devices may take longer. Browser local storage remembers language, sound, speed, game mode, color, both skill levels, board orientation and move history visibility. The move history starts collapsed. PGN export remains available when collapsed. A reload starts a fresh game using these settings.

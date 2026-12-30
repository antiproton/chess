<!-- Created: 2026-12-29 | Updated: 2026-12-30 -->

# Web Chess

**[Play Web Chess on netreal.de](https://netreal.de/chess/)**

Play another person online, challenge Stockfish 18 Lite, or watch two bots play each other. The engine runs in your browser. You can switch between English and German at any time using the menu in the top right.

Use the sun or moon button to switch between dark and light themes. Your browser remembers the selection. The board fits the available window height on desktop. On phones, move history appears directly below the board.

[![Web Chess in dark mode with two Stockfish engines](docs/web-chess.png)](https://netreal.de/chess/)

## Home page

The home page shows live player and offer counts. Select **Create game offer** to publish an invitation, or select the open offer count to browse available opponents. You can also choose any of the three game modes from the cards. **How to play** opens the quick guide.

While playing locally, select the knight in the header to pause and go home. **Resume game** restores the board and clocks. Online matches remain at the board until the game ends and you choose **Leave board**. The language and theme switches apply to both screens.

## Human vs Human

1. Open **Human vs Human**. Use a nickname of up to 20 letters, digits, spaces, periods, underscores or hyphens.
2. Select **Join** next to a public offer, or choose your preferred color and time control and select **Post game offer**. To cancel, select **Withdraw offer**.
3. Two offers with identical time controls and compatible colors match automatically. You can continue playing locally while waiting. A match pauses the local game and opens the online board for both players. White’s clock starts immediately.
4. Play with your own color at the bottom. You can flip the board, offer a draw, resign or export a PGN. Clocks keep running if a player disconnects. Engine evaluation and pausing are disabled during online games.
5. Reopen the same installation in the same browser profile to reconnect. After the game, select **New game** to offer a rematch. Acceptance starts a fresh game with colors reversed and the same time control. Either player may decline or withdraw a pending invitation. Save your PGN before accepting. If your opponent has left, **Game offers** opens the offer list. To return to local play, choose **View board**, then **Leave board**. The previous local session is restored if available.

If an offer has no taker after two minutes, the next poll from the offer owner opens a local game against Stockfish. The deadline survives a reload. The offered color (including random), time control and configured engine strength apply. Withdraw the offer to stop the countdown. If you were already playing locally, use **Switch to previous game** on the home page to return to the paused game in that tab. One previous game is kept. Set `online.botAfterSeconds` in `config.php` to change the delay for new offers (default 120, zero disables it).

Use separate browsers or profiles on the same deployment to test two players. The badge shows the number of online visitors or open offers. New offers appear automatically when the local board is idle or paused.

### Chat during online games

The chat panel is available to the two seated players. Select **Text** to open the conversation for both players. Send up to 500 characters with Enter or **Send**. Emoji buttons insert a symbol at the cursor. Notification sounds follow both the chat sound setting and the main sound switch. **Read aloud** is optional and uses browser speech synthesis. Voice availability and processing depend on the browser and operating system.

Select **Voice** or **Video** to invite your opponent. Microphone and camera access are requested only after acceptance. Video includes sound. Both players can mute their microphone or hang up. Hiding the panel does not end a call. A call stays active through the result and rematches. Leaving the board, reloading the page or hanging up ends media sharing. Reopening the game restores the text history without restarting the camera.

Use HTTPS or localhost. The WebRTC connection uses the public Cloudflare STUN endpoint configured in `iceServers` in `config.php`. Some networks require a TURN relay. No relay is bundled. Supply short-lived credentials for your own TURN service if needed. The ICE settings are visible in the browser. Do not embed private API keys or long-lived relay passwords.

### Hosting and data

Use HTTPS and PHP with write access to the `data/` directory. Deploy `data/.htaccess` on Apache and deny public access to `data/` in equivalent server configurations. Keep runtime files private and out of updates and Git. The PHP endpoint locks the shared state during updates and validates turns, moves, clocks and results. The design is intended for small installations with a shared filesystem.

Presence uses a random identifier. The browser remembers the seat token and nickname when posting or joining. The server stores hashed identifiers, nicknames, offers, clock data and game state. Only the participants can retrieve their moves via the API. Offer names are public. Chat messages are stored as plain text in the protected game state. The default history is 50 messages per table, configurable with `online.chatHistory` (1–100). The history follows rematches and expires with the table. The server temporarily exchanges connection details for calls. Web Chess does not record audio or video. Calls can expose network addresses to the peer and connection services. Update the site's privacy notice to cover online play, chat, speech synthesis and connection services.

The `online` section in `config.php` controls polling (1 second during play), presence (30 seconds) and expiry (one hour of inactivity). Expired records are removed on the next request. An active participant keeps the game alive. Finished games are removed after both players leave or on expiry.

Run `node tests/online.mjs` with Node.js 18+ and PHP CLI on the path to test the API in a temporary directory.

## Playing with bots

Selecting a local mode prepares the board with your saved settings. Both clocks and the bots wait until you select **Start**. Reloading an existing game still resumes it automatically.

1. Choose **Human vs Bot** or **Bot vs Bot**.
2. Pick your color and set the difficulty for each bot.
3. Select **Start** to begin play.
4. Drag a piece or select it and then tap its destination.

Each bot has its own **Target Elo**. Choose from 1320, 1500, 1700, 1900, 2100, 2300, 2500, 2700, 2900 or 3190 Elo. Both bots default to 1700. **Unlimited** turns off strength limiting. These are engine targets. Actual performance depends on hardware and search time.

Changes apply to the next search. Saved choices from older versions are mapped approximately to the new settings.

You can pause the game, flip the board, toggle sound and expand **Move history**.

**Reloading the same tab resumes your game automatically.** The position, move history, side to move, time control and clocks are restored from browser session storage. The active clock keeps running during a reload. Stockfish restarts any interrupted search. Paused games stay paused and finished games keep their result. During a game, select **New game** and confirm **Reset board** to clear the game and restore the starting position. The clocks and bots stay idle even after a reload. Adjust your settings, then select **Start** to begin.

Export a PGN before closing the tab if you want to keep a permanent record. Recovery requires session storage and does not sync across devices. Your browser remembers the language, sound, game mode, color, bot levels, theme, board orientation and move history visibility.

## Position evaluation

The Game controls panel names the favored side. **♚ Black +1.2** means Black leads by about 1.2 pawns. A score that rounds to zero appears as **Equal**.

The bar to the left of the board follows its orientation. A larger white segment and a positive score favor White. A negative score favors Black. Scores are in pawn units. For example, **−1.5** means Black has an estimated advantage of one and a half pawns, and **+M3** means White can force mate in three moves.

During bot turns the bar uses Stockfish’s search output. Book moves can pass without an evaluation. On your turn or while paused, a separate depth-12 search evaluates the position. The bar keeps its last split while the number shows **…**. These estimates can vary with search depth and playing strength.

Use **Position evaluation** in Game controls to hide or restore the bar. Your browser remembers the setting. The default is set by `defaults.evaluation` in `config.php`.

## Resigning and offering a draw

In **Human vs Bot**, select **Resign** and confirm to concede the game. You can also select **Offer draw** on your turn. Your clock keeps running while Stockfish evaluates the position. Moving withdraws a pending offer. If the bot declines, you can offer again on your next turn.

By default, the bot accepts when Stockfish gives you an advantage of at least 100 centipawns. After 20 full moves, it also accepts if the bot leads by at most 30 centipawns or you have any advantage. Adjust these thresholds in `config.php` under `engine.draw`.

In **Bot vs Bot**, each move takes at least 1.5 seconds to appear, including opening moves. Engine thinking time counts toward this interval. Any extra display delay leaves the chess clocks untouched. Set `engine.botMoveIntervalMs` in `config.php` to change the interval in milliseconds or use `0` to disable it. Human vs Bot keeps its usual speed.

## Opening book

Both bots can play directly from [49 opening lines](openings.js). The book matches the exact move sequence and randomly selects a continuation, weighted by how many lines include it. Legal book moves are shared across difficulty settings.

Outside the book, Stockfish uses the game clocks and a depth limit of 10 for the first 16 half-moves (eight turns per side). After that it manages its time normally. In [config.php](config.php), set `openingBook` to false to skip book moves, `openingDepth` to 0 to remove the early depth cap, or `openingPlies` to 0 to disable both.

## Chess clocks

The upper player row shows the current game mode and time control. Choose a time control and select **Start** on the prepared board to apply it. With **Unlimited** (the default), both clocks start at **00:00**. Only the side to move accumulates time. There are no time warnings or losses on time.

Timed presets are 1+0, 3+2, 5+0, 10+0, 15+10 and 60+30. For example, 3+2 gives each side three minutes plus two seconds after each completed move. **Custom** lets you set minutes, seconds and an increment.

White's clock starts when the game begins. Stockfish allocates its own thinking time using both remaining clock times and the increment. The board plays the engine’s move immediately. In unlimited games, the engine receives a fresh virtual clock of 30 seconds for each search so it can still manage its time. This does not limit either player’s clock. Both clocks stop during a pause and at the end of the game. In timed games, below 30 seconds the clock turns red and a warning sounds if audio is enabled and unlocked. The countdown shows tenths of a second for the final ten seconds. Running out of time loses the game. The PGN includes the time control and result.

At game end, the result window shows the score (White first) and reason. Choose **View board** to inspect the final position and export the PGN, or **New game** to prepare the next game.

The browser remembers the selected control across reloads. Online time controls are chosen separately in the offer dialog.

## Run locally

Use PHP 7.3 or later. All runtime files are included. No build step or database is required.

- **XAMPP** — Clone this repository into `htdocs/chess`, start Apache and open [localhost/chess](http://localhost/chess/).
- **PHP development server** — Run `php -S localhost:8080` from the repository root and open [localhost:8080](http://localhost:8080/).

When updating manually, remove any old `index.html` so the server loads `index.php`. Serve `.wasm` files as `application/wasm`.

## Configuration

With the local site addition active, set `genialschachBrand` to `false` in `config.php` to restore the default name without affecting the legal notices or cookie choices.

Optional site additions can be supplied in a private, ignored `genialschach.local.php` beside `index.php`. Only install trusted PHP code. Without that file the game runs standalone. Set `siteExtras` to `false` in `config.php` to disable the local addition. Disabling it also restores the default preference storage behavior.

Edit [config.php](config.php) to change the defaults, available difficulty levels, time controls, virtual clock and board colors. These values are public. Saved preferences override defaults in the same browser.

[Version history and file register](CHANGELOG.md) (German)

## Sources and licenses

Web Chess is distributed under [GPLv3](LICENSE). Runtime files are included. The npm lockfile records their upstream packages.

- Stockfish.js 18.0.0, single-thread Lite build, GPLv3. [Corresponding upstream source and build instructions](https://github.com/nmrugg/stockfish.js/tree/3f5d4d17bee569cbec41d5f6abed23717eb17c01). Worker and WASM from stockfish/src.
- [Chessboard.js](https://chessboardjs.com/) 1.0.0 and jQuery 3.7.1 (MIT), [chess.js](https://github.com/jhlywa/chess.js) 1.4.0 (BSD-2-Clause). See [third-party notices](vendor/NOTICES.txt).
- Wikipedia chess pieces by Cburnett from stockfish/examples/img/chesspieces/wikipedia, shared under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). [Original set](https://commons.wikimedia.org/wiki/Category:SVG_chess_pieces/Standard).

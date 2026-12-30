<?php
/* Erstellt: 29.12.2026 | Letzte Änderung: 30.12.2026 */
$version = '0.1.29';
$config = require __DIR__ . '/config.php';
$publicSettings = array_intersect_key($config, array_flip(['defaults', 'levels', 'engine', 'board', 'clock']));
?>
<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Online Schach – Web Chess</title>
<link rel="icon" type="image/png" sizes="80x80" href="pieces/wN.png">
<link rel="stylesheet" href="vendor/chessboard-1.0.0.min.css">
<link rel="stylesheet" href="style.css?v=<?= $version ?>">
<meta name="poll" content="<?= (int)$config['online']['pollMs'] ?>">
<script id="settingsData" type="application/json"><?= json_encode($publicSettings, JSON_HEX_TAG | JSON_THROW_ON_ERROR) ?></script>
</head>
<body>
<header><div class="bar">
<div class="brand"><img src="pieces/wN.png" alt=""><span data-en="Online Chess">Online Schach</span></div>
<small>WEB CHESS &nbsp; / &nbsp; <?= $version ?></small>
<button id="theme" type="button" aria-label="Helles Design"><svg class="icon sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></svg><svg class="icon moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 14A9 9 0 0 1 10 3a9 9 0 1 0 10.5 11Z"/></svg></button>
<div class="languages"><svg class="icon globe" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></svg><select id="language" aria-label="Sprache"><option value="de" lang="de">Deutsch</option><option value="en" lang="en">English</option></select></div>
</div></header>
<main>
<section aria-label="Schachbrett">
<div id="top" class="player"></div>
<div class="board-row">
<div id="meter" role="img" hidden><div></div><b aria-hidden="true"></b></div>
<div id="board"></div>
</div>
<div id="bottom" class="player"></div>
</section>
<aside>
<section class="panel">
<div class="panel-title">
<h1><svg class="icon controls" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h3m5 0h10M3 12h10m5 0h3M3 18h5m5 0h8"/><circle cx="8.5" cy="6" r="2"/><circle cx="15.5" cy="12" r="2"/><circle cx="10.5" cy="18" r="2"/></svg><span data-en="Game controls">Spielsteuerung</span></h1>
<label class="sound"><input type="checkbox" id="sound"><span data-en="Sound">Ton</span></label>
</div>
<div id="netPanel">
<button id="onlineButton"><span id="netDot" class="netDot"></span><span data-en="Human vs Human">Mensch vs Mensch</span><span id="onlineCount">…</span></button>
<button id="cancelOffer" hidden data-en="Withdraw offer">Angebot zurückziehen</button>
<div id="netMatch" hidden>
<strong data-en="Online game">Online-Partie</strong>
<span id="connection"></span>
<div id="netDraw" hidden><p data-en="Your opponent offers a draw.">Dein Gegner bietet Remis an.</p>
<div class="tools"><button id="agree" data-en="Accept">Annehmen</button><button id="reject" data-en="Decline">Ablehnen</button></div></div>
<button id="exitMatch" hidden data-en="Leave board">Brett verlassen</button>
</div>
<div id="netNotice" role="status"></div>
</div>
<div class="tabs"><button id="human"><svg class="icon user" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="7" r="4"/><path d="M4.5 21v-2a7.5 5 0 0 1 15 0v2"/></svg><span data-en="Human vs Bot">Mensch vs Bot</span></button><button id="bots"><svg class="icon bot" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="7" width="16" height="13" rx="4"/><path d="M12 7V3h-2M2 12v3m20-3v3M9 12v2m6-2v2m-5 3h4"/></svg>Bot vs Bot</button></div>
<div id="settings">
<label id="color"><span data-en="My color">Meine Farbe</span><select id="side"><option value="w" data-en="White">Weiß</option><option value="b" data-en="Black">Schwarz</option></select></label>
<label id="whiteLevel"><span data-en="White · Target Elo">Weiß · Ziel-Elo</span><select id="w"></select></label>
<label id="blackLevel"><span data-en="Black · Target Elo">Schwarz · Ziel-Elo</span><select id="b"></select></label>
</div>
<div class="time-settings">
<label><span data-en="Time control · next game">Bedenkzeit · nächste Partie</span>
<span class="control-select"><svg class="icon dial" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg><select id="timeControl"></select></span></label>
<div id="customTime" hidden>
<label><span data-en="Minutes">Minuten</span><input id="minutes" type="number" min="0" max="1440" required></label>
<label><span data-en="Seconds">Sekunden</span><input id="secondsBase" type="number" min="0" max="59" required></label>
<label><span data-en="+ sec/move">+ Sek./Zug</span><input id="increment" type="number" min="0" max="3600" required></label>
</div>
</div>
<button id="start"><svg class="icon plus" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v16M4 12h16"/></svg><span data-en="New game">Neue Partie</span></button>
<button id="begin" hidden><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6 4v16l13-8Z"/></svg>Start</button>
<div class="tools"><button id="flip"><svg class="icon flip" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11a8 8 0 0 1 14-4l2 2m0-5v5h-5m5 4a8 8 0 0 1-14 4l-2-2m0 5v-5h5"/></svg><span data-en="Flip board">Brett drehen</span></button><button id="pause"><svg class="icon pause" viewBox="0 0 24 24" aria-hidden="true"><path stroke-width="4" d="M8 5v14M16 5v14"/></svg><svg class="icon play" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4v16l13-8Z" fill="currentColor"/></svg><span>Pause</span></button></div>
<div id="actions" hidden>
<button id="offerDraw" disabled><span data-en="Offer draw">Remis anbieten</span></button>
<button id="resign" disabled><span data-en="Resign">Aufgeben</span></button>
</div>
<label class="sound eval-control"><input type="checkbox" id="evaluation"><span data-en="Position evaluation">Stellungsbewertung</span><output id="evaluationValue" for="evaluation"></output></label>
<p id="drawReply" role="status" hidden></p>
</section>
<section class="panel log">
<div id="status" role="status"></div>
<h2>
<button type="button" id="toggleMoves" aria-controls="moves" aria-expanded="false"><svg class="icon list" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5"/></svg>
<span data-en="Move history">Zugverlauf</span>
</button>
<button id="save" title="Partie speichern"><svg class="icon download" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg>PGN</button></h2>
<div id="moves" hidden></div>
</section>
<footer>
<nav>
<a href="https://netreal.de/impressum.php" target="_blank" rel="noopener noreferrer" data-en="Legal notice">Impressum</a>
<a href="https://netreal.de/datenschutz.php#schach" target="_blank" rel="noopener noreferrer" data-en="Privacy">Datenschutz</a>
<a href="https://github.com/antiproton/chess" target="_blank" rel="noopener noreferrer" data-en="Source &amp; licenses">Quellcode &amp; Lizenzen</a>
</nav>
<div>© <?= date('Y') ?> Dr. Ralf Urban · NetReal · Stockfish 18 Lite</div>
</footer>
</aside>
</main>
<dialog id="offers" aria-labelledby="offersTitle">
<h2 id="offersTitle"><span data-en="Human vs Human">Mensch vs Mensch</span><button type="button" id="closeOffers" aria-label="Schließen / Close">×</button></h2>
<label><span data-en="Your display name">Dein Spielername</span><input id="onlineName" maxlength="20" autocomplete="nickname" placeholder="Spieler" required></label>
<div id="offerList"></div>
<div id="offerForm">
<div class="offerFields">
<label><span data-en="Your color">Deine Farbe</span><select id="offerColor"><option value="any" data-en="Random">Zufall</option><option value="w" data-en="White">Weiß</option><option value="b" data-en="Black">Schwarz</option></select></label>
<label><span data-en="Time control">Bedenkzeit</span><select id="offerTime"></select></label>
</div>
<button id="publish" data-en="Post game offer">Spielangebot machen</button>
<p data-en="Compatible offers are matched automatically. The game starts as soon as both players are matched.">Passende Angebote werden automatisch verbunden. Die Partie beginnt sofort nach der Annahme.</p>
</div>
<button id="withdraw" data-en="Withdraw offer" hidden>Angebot zurückziehen</button>
<p data-en="Your nickname is public while waiting. The server stores moves, names and clocks for online play. Use a pseudonym.">Dein Name ist im Angebot öffentlich. Für das Spiel speichert der Server Namen, Züge und Uhren. Nutze ein Pseudonym.</p>
<details><summary data-en="Online play and privacy">Datenschutz beim Onlinespiel</summary>
<p data-en="The server counts active visitors using a random identifier. When you join or post, this browser saves the identifier and your nickname to reconnect. The server stores a hash of the identifier, your name, game settings, moves, result and clocks. The opponent sees your name and game.">Der Server zählt aktive Besucher anhand einer zufälligen Kennung. Beim Anbieten oder Annehmen speichert dieser Browser die Kennung und deinen Namen für die Rückkehr. Der Server speichert einen Prüfwert der Kennung, deinen Namen, Einstellungen, Züge, Ergebnis und Uhrstände. Dein Gegner sieht deinen Namen und die Partie.</p>
<p data-en="Inactive offers and games expire after <?= (int)$config['online']['inactiveSeconds'] ?> seconds and are removed on the next request. You can clear saved preferences in your browser.">Inaktive Angebote und Partien verfallen nach <?= (int)$config['online']['inactiveSeconds'] ?> Sekunden und werden beim nächsten Zugriff entfernt. Gespeicherte Einstellungen kannst du im Browser löschen.</p>
</details>
<p id="offerError" role="alert"></p>
</dialog>
<dialog id="restart" aria-labelledby="restartTitle" aria-describedby="restartNote">
<h2 id="restartTitle"><img src="pieces/wN.png" alt=""><span data-en="Reset the board?">Brett zurücksetzen?</span></h2>
<p id="restartNote" data-en="The current game will end. The pieces return to their starting squares and the clocks stay stopped until you select “Start”.">Die aktuelle Partie endet. Die Figuren kehren in die Grundstellung zurück. Die Uhren bleiben bis zum Klick auf „Start“ stehen.</p>
<dl>
<div><dt><img src="pieces/wK.png" alt=""><span data-en="White">Weiß</span></dt><dd id="nextWhite"></dd></div>
<div><dt><img src="pieces/bK.png" alt=""><span data-en="Black">Schwarz</span></dt><dd id="nextBlack"></dd></div>
<div><dt><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/></svg><span data-en="Time control">Bedenkzeit</span></dt><dd id="nextTime"></dd></div>
</dl>
<form method="dialog">
<button autofocus data-en="Cancel">Abbrechen</button>
<button type="button" id="restartNow" data-en="Reset board">Neu starten</button>
</form>
</dialog>
<dialog id="confirmResign" aria-labelledby="resignTitle">
<h2 id="resignTitle" data-en="Resign this game?">Partie aufgeben?</h2>
<p data-en="Your opponent will win the game.">Dein Gegner gewinnt die Partie.</p>
<form method="dialog">
<button autofocus data-en="Cancel">Abbrechen</button>
<button type="button" id="acceptResign" data-en="Resign">Aufgeben</button>
</form>
</dialog>
<dialog id="result" aria-labelledby="outcome" aria-describedby="reason">
<h2 id="outcome"></h2>
<div class="scoreline">
<span><img src="pieces/wK.png" alt=""><span data-en="White">Weiß</span></span>
<strong id="score"></strong>
<span><img src="pieces/bK.png" alt=""><span data-en="Black">Schwarz</span></span>
</div>
<p id="reason"></p>
<form method="dialog">
<button autofocus><span data-en="View board">Zum Brett</span></button>
<button type="button" id="newGame"><span data-en="New game">Neue Partie</span></button>
</form>
</dialog>
<dialog id="promotion"><h2><span data-en="Pawn promotion">Bauernumwandlung</span></h2><form method="dialog"><button value="q"><span data-en="Queen">Dame</span></button><button value="r"><span data-en="Rook">Turm</span></button><button value="b"><span data-en="Bishop">Läufer</span></button><button value="n"><span data-en="Knight">Springer</span></button></form></dialog>
<script src="vendor/jquery.min.js"></script>
<script src="vendor/chessboard-1.0.0.min.js"></script>
<script type="module" src="game.js?v=<?= $version ?>"></script>
</body></html>

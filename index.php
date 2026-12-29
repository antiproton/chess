<?php
/*
 * Web Chess | index.php
 * Startseite, Bedienelemente und Übergabe der PHP-Einstellungen
 * Projekt: antiproton/chess | Lizenz: GPL-3.0
 * Erstellt: 29.12.2026 09:16:15 | Zuletzt geändert: 29.12.2026 | Version: 0.1.9
 * Änderungsverlauf (Europe/Berlin)
 * 29.12.2026  0.1.9  Version für die dauerhaft sichtbaren Schachuhren aktualisiert.
 * 29.12.2026  0.1.8  Zweisprachige Auswahl der Bedenkzeit ergänzt.
 * 29.12.2026  0.1.7  Weißen Springer als Favicon eingebunden.
 * 29.12.2026  0.1.6  Bot-Auswahl als Ziel-Elo gekennzeichnet.
 * 29.12.2026  0.1.5  Dateikopf und Änderungsverlauf ergänzt.
 * 29.12.2026 09:36:51  0.1.4  Einstellungen aus config.php eingebunden.
 * 29.12.2026 09:33:59  0.1.3  In index.php umbenannt und Zugverlauf einklappbar gemacht.
 * 29.12.2026 09:28:30  0.1.2  Brett und Bedienelemente neu gestaltet.
 * 29.12.2026 09:21:07  0.1.1  Sprachwahl, Ton und Zeitregler ergänzt.
 * 29.12.2026 09:16:15  0.1.0  Startseite als index.html erstellt.
 */
$version = '0.1.9';
$config = require __DIR__ . '/config.php';
$publicSettings = array_intersect_key($config, array_flip(['defaults', 'levels', 'speed', 'engine', 'board', 'clock']));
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
<script id="settingsData" type="application/json"><?= json_encode($publicSettings, JSON_HEX_TAG | JSON_THROW_ON_ERROR) ?></script>
</head>
<body>
<header><div><img src="pieces/wN.png" alt=""> <span data-en="Online Chess">Online Schach</span></div><small>WEB CHESS &nbsp; / &nbsp; <?= $version ?></small><select id="language" aria-label="Sprache"><option value="de" lang="de">Deutsch</option><option value="en" lang="en">English</option></select></header>
<main>
<section aria-label="Schachbrett">
<div id="top" class="player"></div>
<div id="board"></div>
<div id="bottom" class="player"></div>
</section>
<aside>
<section class="panel">
<h1><span data-en="Game controls">Spielsteuerung</span></h1>
<div class="tabs"><button id="human"><span data-en="Human vs Bot">Mensch vs Bot</span></button><button id="bots">Bot vs Bot</button></div>
<div id="settings">
<label id="color"><span data-en="My color">Meine Farbe</span><select id="side"><option value="w" data-en="White">Weiß</option><option value="b" data-en="Black">Schwarz</option></select></label>
<label id="whiteLevel"><span data-en="White · Target Elo">Weiß · Ziel-Elo</span><select id="w"></select></label>
<label id="blackLevel"><span data-en="Black · Target Elo">Schwarz · Ziel-Elo</span><select id="b"></select></label>
</div>
<div class="time-settings">
<label><span data-en="Time control · next game">Bedenkzeit · nächste Partie</span>
<select id="timeControl"></select></label>
<div id="customTime" hidden>
<label><span data-en="Minutes">Minuten</span><input id="minutes" type="number" min="0" max="1440" required></label>
<label><span data-en="Seconds">Sekunden</span><input id="secondsBase" type="number" min="0" max="59" required></label>
<label><span data-en="+ sec/move">+ Sek./Zug</span><input id="increment" type="number" min="0" max="3600" required></label>
</div>
</div>
<div class="preferences">
<label for="speed"><span data-en="Bot move time">Zeit pro Bot-Zug</span> <output id="seconds" for="speed"></output></label>
<label class="sound"><input type="checkbox" id="sound"><span data-en="Sound">Ton</span></label>
<input id="speed" type="range">
</div>
<button id="start"><span data-en="New game">Neue Partie</span></button>
<div class="tools"><button id="flip"><span data-en="⇅ Flip board">⇅ Brett drehen</span></button><button id="pause">Pause</button></div>
</section>
<section class="panel log">
<div id="status" role="status"></div>
<h2>
<button type="button" id="toggleMoves" aria-controls="moves" aria-expanded="false">
<span data-en="Move history">Zugverlauf</span>
</button>
<button id="save" title="Partie speichern">PGN ↓</button></h2>
<div id="moves" hidden></div>
</section>
<footer>Stockfish 18 Lite · <a href="https://github.com/antiproton/chess"><span data-en="Source &amp; licenses">Quellcode &amp; Lizenzen</span></a></footer>
</aside>
</main>
<dialog id="promotion"><h2><span data-en="Pawn promotion">Bauernumwandlung</span></h2><form method="dialog"><button value="q"><span data-en="Queen">Dame</span></button><button value="r"><span data-en="Rook">Turm</span></button><button value="b"><span data-en="Bishop">Läufer</span></button><button value="n"><span data-en="Knight">Springer</span></button></form></dialog>
<script src="vendor/jquery.min.js"></script>
<script src="vendor/chessboard-1.0.0.min.js"></script>
<script type="module" src="game.js?v=<?= $version ?>"></script>
</body></html>

<?php
/*
 * Web Chess | index.php
 * Startseite, Bedienelemente und Übergabe der PHP-Einstellungen
 * Projekt: antiproton/chess | Lizenz: GPL-3.0
 * Erstellt: 29.12.2026 09:16:15 | Zuletzt geändert: 29.12.2026 | Version: 0.1.18
 * Änderungsverlauf (Europe/Berlin)
 * 29.12.2026  0.1.18  Versionsstand für das lokale Eröffnungsbuch angepasst.
 * 29.12.2026  0.1.17  Versionsstand für den manuellen Start aktualisiert.
 * 29.12.2026  0.1.16  Versionsstand für die automatische Wiederaufnahme aktualisiert.
 * 29.12.2026  0.1.15  Doppelpunkt vor Zehntelsekunden in beiden Sprachen.
 * 29.12.2026  0.1.14  Zweisprachiges Ergebnisfenster ergänzt.
 * 29.12.2026  0.1.13  Versionsstand für die Spielartanzeige aktualisiert.
 * 29.12.2026  0.1.12  Zugzeitregler entfernt und Tonschalter neben die Überschrift gesetzt.
 * 29.12.2026  0.1.11  Versionsstand für das größere Brett aktualisiert.
 * 29.12.2026  0.1.10  Kopfzeile, Designwechsel und Symbole für die Bedienelemente ergänzt.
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
$version = '0.1.18';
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
<div id="board"></div>
<div id="bottom" class="player"></div>
</section>
<aside>
<section class="panel">
<div class="panel-title">
<h1><svg class="icon controls" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h3m5 0h10M3 12h10m5 0h3M3 18h5m5 0h8"/><circle cx="8.5" cy="6" r="2"/><circle cx="15.5" cy="12" r="2"/><circle cx="10.5" cy="18" r="2"/></svg><span data-en="Game controls">Spielsteuerung</span></h1>
<label class="sound"><input type="checkbox" id="sound"><span data-en="Sound">Ton</span></label>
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
<div class="tools"><button id="flip"><svg class="icon flip" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11a8 8 0 0 1 14-4l2 2m0-5v5h-5m5 4a8 8 0 0 1-14 4l-2-2m0 5v-5h5"/></svg><span data-en="Flip board">Brett drehen</span></button><button id="pause"><svg class="icon pause" viewBox="0 0 24 24" aria-hidden="true"><path stroke-width="4" d="M8 5v14M16 5v14"/></svg><svg class="icon play" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4v16l13-8Z" fill="currentColor"/></svg><span>Pause</span></button></div>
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
<footer>Stockfish 18 Lite · <a href="https://github.com/antiproton/chess"><span data-en="Source &amp; licenses">Quellcode &amp; Lizenzen</span></a></footer>
</aside>
</main>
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

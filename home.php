<?php
/* Erstellt: 30.12.2026 | Letzte Änderung: 30.12.2026 */
?>
<div id="home" role="main">
<div class="welcome">
<div class="intro">
<div class="overline"><i></i>Stockfish 18 Lite</div>
<h1><?php if (!empty($genialschach)): ?>Genial<em>schach</em><?php else: ?>Online <em data-en="Chess">Schach</em><?php endif; ?></h1>
<p data-en="Play someone online, challenge Stockfish or watch two engines compete.">Spiele online gegen andere, fordere Stockfish heraus oder sieh zwei Bots beim Duell zu.</p>
<div class="startLinks">
<button id="makeOffer" aria-haspopup="dialog"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v16M4 12h16"/></svg><span data-en="Create game offer">Spielangebot machen</span></button>
<button id="backToGame" hidden></button>
<button id="swapGame" hidden data-en="Switch to previous game">Zur vorherigen Partie wechseln</button>
</div>
<div class="presence">
<span><i></i><b id="visitors">–</b> <span data-en="players online">Spieler online</span></span>
<button id="browseOffers" aria-haspopup="dialog"><b id="available">–</b> <span data-en="open offers">offene Angebote</span></button>
</div>
<div id="homeStatus" role="status"></div>
</div>
<svg class="chessArt" viewBox="0 0 600 390" aria-hidden="true">
<defs>
<linearGradient id="frameTop" x2="1" y2="1"><stop stop-color="#87b6d6"/><stop offset="1" stop-color="#336086"/></linearGradient>
<linearGradient id="frameEdge"><stop stop-color="#214361"/><stop offset=".499" stop-color="#4276a0"/><stop offset=".5" stop-color="#18344d"/><stop offset="1" stop-color="#294c6b"/></linearGradient>
<linearGradient id="maple" x2=".35" y2="1"><stop stop-color="#ffe4ba"/><stop offset="1" stop-color="#e6b983"/></linearGradient>
<linearGradient id="walnut" x2=".4" y2="1"><stop stop-color="#c77b49"/><stop offset="1" stop-color="#a3512c"/></linearGradient>
<filter id="softShadow" x="-35%" y="-90%" width="170%" height="300%"><feGaussianBlur stdDeviation="9"/></filter>
<filter id="shadowPiece" x="-30%" y="-20%" width="160%" height="160%"><feDropShadow dx="2" dy="4" stdDeviation="2.3" flood-opacity=".5"/></filter>
</defs>
<g fill="none" stroke="currentColor" opacity=".17">
<ellipse cx="300" cy="197" rx="271" ry="161" transform="rotate(-20 300 197)"/>
<ellipse cx="300" cy="197" rx="285" ry="172" transform="rotate(-20 300 197)" stroke-dasharray="2 8"/>
</g>
<path d="M25 219 300 74 575 219 300 372Z" filter="url(#softShadow)" fill="#030916" opacity=".65"/>
<path d="M10 195 300 42 590 195V211L300 364 10 211Z" fill="url(#frameEdge)"/>
<path d="M10 195 300 42 590 195 300 348Z" fill="url(#frameTop)" stroke="#aacde3"/>
<path d="M11 202 300 355 589 202" fill="none" stroke="#f4cb90" stroke-width="1.5" opacity=".8"/>
<g transform="matrix(34 18 -34 18 300 51)">
<?php for ($row=0;$row<8;$row++): for ($col=0;$col<8;$col++): ?>
<rect x="<?= $col ?>" y="<?= $row ?>" width="1.01" height="1.01" fill="<?= in_array([$col,$row],[[4,4],[5,6]])?'#edb444':(($col+$row)%2?'url(#walnut)':'url(#maple)') ?>"/>
<?php endfor; endfor; ?>
<rect width="8" height="8" fill="none" stroke="#20394d" stroke-width=".046"/>
</g>
<?php
$scene = [
 [1,0,'bR'],[0,2,'bK'],[3,0,'bP'],[1,4,'bP'],[3,2,'bB'],[5,1,'bP'],
 [1,6,'wP'],[7,2,'wP'],[4,4,'wN'],[3,6,'wR'],[6,5,'wP'],[5,7,'wK']
];
foreach ($scene as [$x,$y,$piece]):
    $cx=300+34*($x-$y);
    $cy=69+18*($x+$y);
    $width=$piece[1]==='P'?44:58;
?>
<ellipse cx="<?= $cx ?>" cy="<?= $cy+2 ?>" rx="<?= $width*.37 ?>" ry="6" fill="#391b0f" opacity=".32"/>
<image href="pieces/<?= $piece ?>.png" x="<?= $cx-$width/2 ?>" y="<?= $cy-$width+5 ?>" width="<?= $width ?>" height="<?= $width ?>" filter="url(#shadowPiece)"/>
<?php endforeach; ?>
</svg>
</div>
<section id="modes">
<div class="modeHeading"><h2 data-en="Choose a game mode">Spielmodus wählen</h2><i></i><a href="#guide" data-en="How to play">So geht’s</a></div>
<div class="modeGrid">
<?php
$cards=[
 ['online','Mensch vs Mensch','Human vs Human','Spiele gegen einen Mitspieler mit Text-, Sprach- oder Videochat.','Meet another player with text, voice or video chat.','Spielangebote','Game offers'],
 ['human','Mensch vs Bot','Human vs Bot','Wähle deine Farbe, die Bedenkzeit und die Spielstärke von Stockfish.','Choose your color, time control and Stockfish strength.','Partie vorbereiten','Set up game'],
 ['bots','Bot vs Bot','Bot vs Bot','Lass zwei Bots gegeneinander antreten und verfolge die Stellungsbewertung.','Watch two bots compete and follow the position evaluation.','Bot-Duell vorbereiten','Set up bot duel']
];
foreach ($cards as [$key,$de,$en,$description,$english,$action,$englishAction]): ?>
<button class="modeCard" id="home-<?= $key ?>">
<span class="modeTop"><span class="duo">
<?php foreach ([$key==='bots',$key!=='online'] as $bot): ?>
<svg viewBox="0 0 24 24" class="icon" aria-hidden="true">
<?php if ($bot): ?><rect x="3" y="6" width="18" height="15" rx="4"/><path d="M12 6V2H9M8 12v2m8-2v2m-6 3h4M1 12v3m22-3v3"/>
<?php else: ?><circle cx="12" cy="7" r="4.3"/><path d="M3 21v-2a7 6 0 0 1 7-6h4a7 6 0 0 1 7 6v2"/><?php endif; ?>
</svg>
<?php endforeach; ?></span>
<span class="tag" data-en="<?= $key==='online'?'Online':'Local' ?>"><?= $key==='online'?'Online':'Lokal' ?></span></span>
<strong data-en="<?= $en ?>"><?= $de ?></strong>
<span class="modeDesc" data-en="<?= $english ?>"><?= $description ?></span>
<span class="modeAction"><span data-en="<?= $englishAction ?>"><?= $action ?></span><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h17m-7-7 7 7-7 7"/></svg></span>
</button>
<?php endforeach; ?>
</div>
</section>
<details id="guide">
<summary data-en="Quick guide">Kurzanleitung</summary>
<div>
<p data-en="Online · Enter a nickname and accept an offer or post your own. Compatible offers match automatically. White’s clock starts when you are paired.">Online · Gib einen Spielernamen ein und nimm ein Angebot an oder erstelle ein eigenes. Passende Angebote werden automatisch verbunden. Dann startet die Uhr von Weiß.</p>
<p data-en="Local · Choose a bot mode, adjust the settings and press Start. When you return to the home page, the game pauses.">Lokal · Wähle einen Bot-Modus, passe die Einstellungen an und drücke Start. Bei der Rückkehr zur Hauptseite pausiert die Partie.</p>
<p data-en="Moves · Drag a piece or tap it and then its destination. Use PGN next to the move history to save the game.">Ziehen · Ziehe eine Figur oder tippe erst die Figur und dann das Zielfeld an. Mit PGN neben dem Zugverlauf speicherst du die Partie.</p>
</div>
</details>
<footer><?= $site['links'] ?? '' ?>© <?= date('Y') ?> Dr. Ralf Urban · NetReal &nbsp; · &nbsp; <a href="https://github.com/antiproton/chess" target="_blank" rel="noopener noreferrer" data-en="Source &amp; licenses">Quellcode &amp; Lizenzen</a></footer>
</div>

<?php
/* Erstellt: 29.12.2026 | Letzte Änderung: 30.12.2026 */
// Web Chess – zentrale Einstellungen für XAMPP und Webserver.
// Diese Werte sind im Browser sichtbar. Hier keine Zugangsdaten eintragen.
return [
    'siteExtras' => true,
    'genialschachBrand' => true,
    'online' => ['botAfterSeconds'=>120, 'inactiveSeconds'=>3600, 'presenceSeconds'=>30, 'pollMs'=>1000, 'chatHistory'=>50],
    // Persönliche Einstellungen im Browser haben Vorrang vor den Startwerten.
    'iceServers' => [['urls'=>'stun:stun.cloudflare.com:3478']],
    'defaults' => [
        'chatRead'=>false, 'chatSound'=>true,
        'onlineName'=>'', 'offerColor'=>'any', 'offerTime'=>'blitz5',
        'theme' => 'dark',       // dark = Nacht, light = Tag
        'language' => 'de',       // de oder en
        'evaluation' => true,
        'sound' => true,          // true = Ton an, false = aus
        'mode' => 'human',        // human = Mensch gegen Bot, bots = Bot gegen Bot
        'side' => 'w',            // w = Weiß, b = Schwarz
        'level.w' => 1700,        // Bot Weiß, Wert aus levels
        'level.b' => 1700,        // Bot Schwarz, Wert aus levels
        'timeControl' => 'off', // off, bullet, blitz3, blitz5, rapid10, rapid15, classic, custom
        'minutes' => 5,          // Individuelle Startzeit in Minuten
        'seconds' => 0,          // Zusätzliche Startsekunden
        'increment' => 0,        // Sekunden pro abgeschlossenem Zug
        'historyOpen' => false,   // Zugverlauf beim ersten Besuch geöffnet?

        // Welche Farbe steht unten? white = Weiß, black = Schwarz
        'orientation.w' => 'white',    // Mensch spielt Weiß
        'orientation.b' => 'black',    // Mensch spielt Schwarz
        'orientation.bots' => 'white', // Bot gegen Bot
    ],

    // Gemeinsame Vorgaben für alle Spieler
    // Ziel-Elo von 1320 bis 3190. 'unlimited' hebt die Spielstärkebegrenzung auf.
    // Stockfish teilt sich die Bedenkzeit selbst ein.
    'levels' => [1320, 1500, 1700, 1900, 2100, 2300, 2500, 2700, 2900, 3190, 'unlimited'],
    'clock' => [
        'warningSeconds' => 30,
        // Je Eintrag: Startsekunden, Zuschlag pro Zug, deutsche und englische Bezeichnung
        'presets' => [
            'bullet'  => [60,   0, 'Bullet', 'Bullet'],
            'blitz3'  => [180,  2, 'Blitz', 'Blitz'],
            'blitz5'  => [300,  0, 'Blitz', 'Blitz'],
            'rapid10' => [600,  0, 'Schnellschach', 'Rapid'],
            'rapid15' => [900, 10, 'Schnellschach', 'Rapid'],
            'classic' => [3600,30, 'Klassisch', 'Classical'],
        ],
    ],
    'engine' => [
        'draw' => [
            'advantageCp' => 100, // Mindestvorteil des Menschen in Hundertstelbauern
            'fullMoves' => 20,    // Danach reicht eine ungefähr ausgeglichene Stellung
            'marginCp' => 30,     // Maximaler Vorteil des Bots ab dieser Zugzahl
        ],
        'botMoveIntervalMs' => 1500,
        'openingBook' => true, // Lokale Varianten in openings.js
        'openingPlies' => 16,  // Erste 8 Züge je Seite. 0 deaktiviert die Eröffnungshilfe.
        'openingDepth' => 10,  // Maximale Suchtiefe außerhalb des Buchs, 0 für freie Suche
        // Nur bei unbegrenzter Bedenkzeit erhält die Engine eine virtuelle Restzeit.
        // Diese wird für jede Suche erneuert und hat keinen Einfluss auf die Anzeige.
        'virtualClockMs' => 30000,
        'timeoutMs' => 30000,  // Fehlerschutz beim Laden und bei unbegrenzten Partien
    ],
    'board' => [
        'light' => '#f5d9b5',  // Helles Holz
        'dark' => '#be693b',   // Dunkles Holz
        'frame' => '#497ca6',  // Rahmen
        'labels' => '#d2edff', // Koordinaten
        'last' => '#ffda51a6', // Letzter Zug, mit Transparenz
        'chosen' => '#ffc23e', // Ausgewähltes Feld
    ],
];

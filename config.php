<?php
/*
 * Web Chess | config.php
 * Zentrale Vorgaben für Spiel, Engine und Darstellung
 * Projekt: antiproton/chess | Lizenz: GPL-3.0
 * Erstellt: 29.12.2026 09:36:51 | Zuletzt geändert: 29.12.2026 | Version: 0.1.10
 * Änderungsverlauf (Europe/Berlin)
 * 29.12.2026  0.1.10  Standarddesign über theme einstellbar.
 * 29.12.2026  0.1.8  Bedenkzeiten, Zeitgutschriften und Warnschwelle festgelegt.
 * 29.12.2026  0.1.6  Elo-Auswahl und Startwerte für beide Bots festgelegt.
 * 29.12.2026  0.1.5  Dateikopf und Änderungsverlauf ergänzt.
 * 29.12.2026 09:36:51  0.1.4  Zentrale Einstellungen angelegt.
 */
// Web Chess – zentrale Einstellungen für XAMPP und Webserver.
// Diese Werte sind im Browser sichtbar. Hier keine Zugangsdaten eintragen.
return [
    // Persönliche Einstellungen im Browser haben Vorrang vor den Startwerten.
    'defaults' => [
        'theme' => 'dark',       // dark = Nacht, light = Tag
        'language' => 'de',       // de oder en
        'sound' => true,          // true = Ton an, false = aus
        'mode' => 'human',        // human = Mensch gegen Bot, bots = Bot gegen Bot
        'side' => 'w',            // w = Weiß, b = Schwarz
        'level.w' => 1700,        // Bot Weiß, Wert aus levels
        'level.b' => 1700,        // Bot Schwarz, Wert aus levels
        'speed' => 1.0,           // Sekunden pro Bot-Zug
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
    // Die Rechenzeit pro Zug gilt weiterhin für alle Stufen.
    'levels' => [1320, 1500, 1700, 1900, 2100, 2300, 2500, 2700, 2900, 3190, 'unlimited'],
    'speed' => ['min' => 0.5, 'max' => 5, 'step' => 0.5], // Sekunden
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
        'searchMs' => 500,     // Rechenzeit pro Zug in Millisekunden
        'timeoutMs' => 30000,  // Wartezeit bis zur Fehlermeldung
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

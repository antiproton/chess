<?php
/*
 * Web Chess | config.php
 * Zentrale Vorgaben für Spiel, Engine und Darstellung
 * Projekt: antiproton/chess | Lizenz: GPL-3.0
 * Erstellt: 29.12.2026 09:36:51 | Zuletzt geändert: 29.12.2026 | Version: 0.1.5
 * Änderungsverlauf (Europe/Berlin)
 * 29.12.2026  0.1.5  Dateikopf und Änderungsverlauf ergänzt.
 * 29.12.2026 09:36:51  0.1.4  Zentrale Einstellungen angelegt.
 */
// Web Chess – zentrale Einstellungen für XAMPP und Webserver.
// Diese Werte sind im Browser sichtbar. Hier keine Zugangsdaten eintragen.
return [
    // Persönliche Einstellungen im Browser haben Vorrang vor den Startwerten.
    'defaults' => [
        'language' => 'de',       // de oder en
        'sound' => true,          // true = Ton an, false = aus
        'mode' => 'human',        // human = Mensch gegen Bot, bots = Bot gegen Bot
        'side' => 'w',            // w = Weiß, b = Schwarz
        'level.w' => 6,           // Bot Weiß, Wert aus levels
        'level.b' => 6,           // Bot Schwarz, Wert aus levels
        'speed' => 1.0,           // Sekunden pro Bot-Zug
        'historyOpen' => false,   // Zugverlauf beim ersten Besuch geöffnet?

        // Welche Farbe steht unten? white = Weiß, black = Schwarz
        'orientation.w' => 'white',    // Mensch spielt Weiß
        'orientation.b' => 'black',    // Mensch spielt Schwarz
        'orientation.bots' => 'white', // Bot gegen Bot
    ],

    // Gemeinsame Vorgaben für alle Spieler
    'levels' => [0, 3, 6, 10, 15, 20], // Stockfish Skill Level von 0 bis 20
    'speed' => ['min' => 0.5, 'max' => 5, 'step' => 0.5], // Sekunden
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

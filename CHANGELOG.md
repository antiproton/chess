<!--
Web Chess | CHANGELOG.md
Versionsverlauf und Dateiverzeichnis
Projekt: antiproton/chess | Lizenz: GPL-3.0
Erstellt: 29.12.2026 | Zuletzt geändert: 29.12.2026 | Version: 0.1.18
Änderungsverlauf (Europe/Berlin)
29.12.2026  0.1.18  Schnellere Eröffnungszüge dokumentiert.
29.12.2026  0.1.17  Manuellen Partiestart dokumentiert.
29.12.2026  0.1.16  Wiederaufnahme nach dem Neuladen dokumentiert.
29.12.2026  0.1.15  Doppelpunkt vor Zehntelsekunden in beiden Sprachen.
29.12.2026  0.1.14  Partieergebnis und Zehntelsekunden dokumentiert.
29.12.2026  0.1.13  Spielartanzeige dokumentiert.
29.12.2026  0.1.12  Automatische Zeiteinteilung dokumentiert.
29.12.2026  0.1.11  Größere Spielfläche und neue Vorschau dokumentiert.
29.12.2026  0.1.10  Neue Spielansicht und Designwahl dokumentiert.
29.12.2026  0.1.9  Aufwärtszählende Schachuhren dokumentiert.
29.12.2026  0.1.8  Schachuhren und Zeitkontrollen dokumentiert.
29.12.2026  0.1.7  Favicon dokumentiert.
29.12.2026  0.1.6  Elo-Auswahl und Übernahme alter Stufen dokumentiert.
29.12.2026  Doku   Englische README mit direktem Spiellink dokumentiert.
29.12.2026 09:39:55  0.1.5  Versionsverlauf und Dateiverzeichnis angelegt.
-->

# Web Chess – Versionsverlauf

Die Zeitangaben beziehen sich auf die Aufnahme in dieses Projekt und auf die Änderungen in Git. Zeitzone ist Europa/Berlin. Bei übernommenen Dateien gelten die Urheber- und Lizenzangaben der Originale.

| Version | Datum | Änderungen |
|---|---|---|
| 0.1.18 | 29.12.2026 | 49 Eröffnungsvarianten und schnellere Suche bei frühen Abweichungen. |
| [0.1.17](https://github.com/antiproton/chess/commit/a689e561aa34e96b2be910deb5026ddd055b6db7) | 29.12.2026 | Ohne gespeicherte Partie warten Uhren und Bots auf „Neue Partie“. |
| [0.1.16](https://github.com/antiproton/chess/commit/c5418144adca717d6a5b6d68c087c19eab7f11cf) | 29.12.2026 | Laufende Partie nach dem Neuladen im selben Tab fortsetzen. Pausen und Ergebnisse bleiben erhalten. |
| [0.1.15](https://github.com/antiproton/chess/commit/6b6ab74bf8f1891dd4eea5cdd9744e93f42e45a5) | 29.12.2026 | Zehntelsekunden mit Doppelpunkt, z. B. 00:00:1. |
| [0.1.14](https://github.com/antiproton/chess/commit/a83285794f37b919bde000546d147ba4ad7d4c7c) | 29.12.2026 | Ergebnisfenster mit Punktestand und Grund, Zehntelsekunden ab zehn Sekunden Restzeit. |
| [0.1.13](https://github.com/antiproton/chess/commit/1edad2bf7d0d87e72899b70f8730f6350aab5c75) | 29.12.2026 | Aktuelle Spielart und Bedenkzeit neben der oberen Schachuhr. |
| [0.1.12](https://github.com/antiproton/chess/commit/d65270a34e4cb5856c9462b830b7868d663107de) | 29.12.2026 | Stockfish teilt seine Zeit selbst ein. Manuellen Regler und künstliche Zugverzögerung entfernt. |
| [0.1.11](https://github.com/antiproton/chess/commit/4fa390eddb9dd8aeeeb3959a81138d3fda9bb1c9) | 29.12.2026 | Größere Spielfläche durch schmaleren Rahmen, kompaktere Kopfzeile und höhere Obergrenze. |
| [0.1.10](https://github.com/antiproton/chess/commit/ef4cab2f3f8c03cee80acb288374901c218269cf) | 29.12.2026 | Dunkle und helle Spielansicht, hervorgehobene aktive Uhr und an die Fensterhöhe angepasstes Brett. |
| [0.1.9](https://github.com/antiproton/chess/commit/4d25586e613eb6fceb42c2c962400d71a7e43c5d) | 29.12.2026 | Beide Uhren bleiben sichtbar. Bei unbegrenzter Bedenkzeit zählt jede Seite ihre verbrauchte Zeit ab 00:00. |
| [0.1.8](https://github.com/antiproton/chess/commit/485e686a343375565389ba0ca8208391b2201769) | 29.12.2026 | Optionale Schachuhren mit sechs Vorgaben, individueller Zeit, Zuschlag pro Zug und Zeitnotwarnung. |
| [0.1.7](https://github.com/antiproton/chess/commit/389522ca9daecd678e73f3c2a0ffec0d81929fcc) | 29.12.2026 | Der weiße Springer aus der Kopfzeile dient als Favicon. |
| [0.1.6](https://github.com/antiproton/chess/commit/5c1dcd0ffac27630220f3ed9f2529341ab3c4d59) | 29.12.2026 | Zehn Ziel-Elo-Werte und unbegrenzte Spielstärke für beide Bots. Bisherige Stufen werden näherungsweise zugeordnet. |
| Dokumentation | 29.12.2026 | README auf Englisch überarbeitet und [Online Schach](https://netreal.de/chess/) verlinkt. |
| [0.1.5](https://github.com/antiproton/chess/commit/344051c108ca467bf1b7841e87415ee45646ff22) | 29.12.2026 09:39:55 | Dateiköpfe ergänzt und den bisherigen Versionsverlauf mit einem vollständigen Dateiverzeichnis dokumentiert. |
| [0.1.4](https://github.com/antiproton/chess/commit/650d770e36b44f7a01a7c79b1b3fba72d50d0d00) | 29.12.2026 09:36:51 | Vorgaben für Spiel, Schachbrett und Engine in config.php zusammengeführt. |
| [0.1.3](https://github.com/antiproton/chess/commit/9c69054537331f03040737b26c51c790f91d61a0) | 29.12.2026 09:33:59 | Startseite von index.html auf index.php umgestellt. Zugverlauf einklappbar gemacht. |
| [0.1.2](https://github.com/antiproton/chess/commit/33ed3ce71a80f9863cfa576b810efe601637f155) | 29.12.2026 09:28:30 | Holzfelder und blauen Rahmen eingeführt. Spieloptionen bleiben beim Neuladen erhalten. |
| [0.1.1](https://github.com/antiproton/chess/commit/cb9c10da45ea3fa0a76df4857a831ed0cc5329fb) | 29.12.2026 09:21:07 | Deutsch und Englisch, Zugtöne und einstellbares Bot-Tempo ergänzt. |
| [0.1.0](https://github.com/antiproton/chess/commit/1ff472c33b1a77487f798afe1a0fd78e9254cb5f) | 29.12.2026 09:16:15 | Schachbrett, Stockfish 18 Lite, beide Spielmodi und PGN-Export eingerichtet. |
| [Start](https://github.com/antiproton/chess/commit/4a705f163617d4288f731ca379580967112741f7) | 29.12.2026 09:04:40 | Repository mit README und Git-Einstellungen angelegt. |

## Dateiverzeichnis

Die Historie von `index.php` enthält auch den früheren Namen `index.html`. Für Binärdateien, Bibliotheken, Lizenztexte und JSON-Dateien stehen die Angaben hier, damit ihre Originalformate erhalten bleiben.

| Datei | Erstellt oder aufgenommen | Zuletzt geändert | Versionen mit Änderungen |
|---|---|---|---|
| [.gitattributes](.gitattributes) | 29.12.2026 09:04:40 | 29.12.2026 | Start, 0.1.5 |
| [.gitignore](.gitignore) | 29.12.2026 09:16:15 | 29.12.2026 | 0.1.0, 0.1.5 |
| [CHANGELOG.md](CHANGELOG.md) | 29.12.2026 | 29.12.2026 | 0.1.5, Doku, 0.1.6, 0.1.7, 0.1.8, 0.1.9, 0.1.10, 0.1.11, 0.1.12, 0.1.13, 0.1.14, 0.1.15, 0.1.16, 0.1.17, 0.1.18 |
| [LICENSE](LICENSE) | 29.12.2026 09:16:15 | 29.12.2026 09:16:15 | 0.1.0 |
| [README.md](README.md) | 29.12.2026 09:04:40 | 29.12.2026 | Start, 0.1.0, 0.1.1, 0.1.2, 0.1.3, 0.1.4, 0.1.5, Doku, 0.1.6, 0.1.8, 0.1.9, 0.1.10, 0.1.12, 0.1.13, 0.1.14, 0.1.16, 0.1.17, 0.1.18 |
| [clock.js](clock.js) | 29.12.2026 | 29.12.2026 | 0.1.8, 0.1.9, 0.1.14, 0.1.15 |
| [config.php](config.php) | 29.12.2026 09:36:51 | 29.12.2026 | 0.1.4, 0.1.5, 0.1.6, 0.1.8, 0.1.10, 0.1.12, 0.1.18 |
| [docs/web-chess.png](docs/web-chess.png) | 29.12.2026 | 29.12.2026 | 0.1.10, 0.1.11, 0.1.12, 0.1.13 |
| [game.js](game.js) | 29.12.2026 09:16:15 | 29.12.2026 | 0.1.0, 0.1.1, 0.1.2, 0.1.3, 0.1.4, 0.1.5, 0.1.6, 0.1.8, 0.1.9, 0.1.10, 0.1.12, 0.1.13, 0.1.14, 0.1.15, 0.1.16, 0.1.17, 0.1.18 |
| [index.php](index.php) | 29.12.2026 09:16:15 | 29.12.2026 | 0.1.0, 0.1.1, 0.1.2, 0.1.3, 0.1.4, 0.1.5, 0.1.6, 0.1.7, 0.1.8, 0.1.9, 0.1.10, 0.1.11, 0.1.12, 0.1.13, 0.1.14, 0.1.15, 0.1.16, 0.1.17, 0.1.18 |
| [openings.js](openings.js) | 29.12.2026 | 29.12.2026 | 0.1.18 |
| [package-lock.json](package-lock.json) | 29.12.2026 09:16:15 | 29.12.2026 09:16:15 | 0.1.0 |
| [package.json](package.json) | 29.12.2026 09:16:15 | 29.12.2026 09:16:15 | 0.1.0 |
| [pieces/bB.png](pieces/bB.png) | 29.12.2026 09:16:15 | 29.12.2026 09:16:15 | 0.1.0 |
| [pieces/bK.png](pieces/bK.png) | 29.12.2026 09:16:15 | 29.12.2026 09:16:15 | 0.1.0 |
| [pieces/bN.png](pieces/bN.png) | 29.12.2026 09:16:15 | 29.12.2026 09:16:15 | 0.1.0 |
| [pieces/bP.png](pieces/bP.png) | 29.12.2026 09:16:15 | 29.12.2026 09:16:15 | 0.1.0 |
| [pieces/bQ.png](pieces/bQ.png) | 29.12.2026 09:16:15 | 29.12.2026 09:16:15 | 0.1.0 |
| [pieces/bR.png](pieces/bR.png) | 29.12.2026 09:16:15 | 29.12.2026 09:16:15 | 0.1.0 |
| [pieces/wB.png](pieces/wB.png) | 29.12.2026 09:16:15 | 29.12.2026 09:16:15 | 0.1.0 |
| [pieces/wK.png](pieces/wK.png) | 29.12.2026 09:16:15 | 29.12.2026 09:16:15 | 0.1.0 |
| [pieces/wN.png](pieces/wN.png) | 29.12.2026 09:16:15 | 29.12.2026 09:16:15 | 0.1.0 |
| [pieces/wP.png](pieces/wP.png) | 29.12.2026 09:16:15 | 29.12.2026 09:16:15 | 0.1.0 |
| [pieces/wQ.png](pieces/wQ.png) | 29.12.2026 09:16:15 | 29.12.2026 09:16:15 | 0.1.0 |
| [pieces/wR.png](pieces/wR.png) | 29.12.2026 09:16:15 | 29.12.2026 09:16:15 | 0.1.0 |
| [preferences.js](preferences.js) | 29.12.2026 09:21:07 | 29.12.2026 | 0.1.1, 0.1.2, 0.1.4, 0.1.5, 0.1.8, 0.1.10, 0.1.12 |
| [style.css](style.css) | 29.12.2026 09:16:15 | 29.12.2026 | 0.1.0, 0.1.1, 0.1.2, 0.1.3, 0.1.4, 0.1.5, 0.1.8, 0.1.10, 0.1.11, 0.1.12, 0.1.13, 0.1.14 |
| [vendor/NOTICES.txt](vendor/NOTICES.txt) | 29.12.2026 09:16:15 | 29.12.2026 09:16:15 | 0.1.0 |
| [vendor/chess.js](vendor/chess.js) | 29.12.2026 09:16:15 | 29.12.2026 09:16:15 | 0.1.0 |
| [vendor/chessboard-1.0.0.min.css](vendor/chessboard-1.0.0.min.css) | 29.12.2026 09:16:15 | 29.12.2026 09:16:15 | 0.1.0 |
| [vendor/chessboard-1.0.0.min.js](vendor/chessboard-1.0.0.min.js) | 29.12.2026 09:16:15 | 29.12.2026 09:16:15 | 0.1.0 |
| [vendor/jquery.min.js](vendor/jquery.min.js) | 29.12.2026 09:16:15 | 29.12.2026 09:16:15 | 0.1.0 |
| [vendor/stockfish-18-lite-single.js](vendor/stockfish-18-lite-single.js) | 29.12.2026 09:16:15 | 29.12.2026 09:16:15 | 0.1.0 |
| [vendor/stockfish-18-lite-single.wasm](vendor/stockfish-18-lite-single.wasm) | 29.12.2026 09:16:15 | 29.12.2026 09:16:15 | 0.1.0 |

## Pflege bei neuen Versionen

Bei jeder Änderung das ursprüngliche Erstellungsdatum beibehalten, den Dateikopf aktualisieren und die Änderung mit Datum und Version ergänzen. Auch die Versionsübersicht und die betroffenen Zeilen im Dateiverzeichnis aktualisieren. Bei Umbenennungen den bisherigen Verlauf übernehmen.

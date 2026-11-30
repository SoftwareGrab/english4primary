# english4primary – „Zippo hat Hunger“

Englisch-Lern-App für die Volksschule (3. Klasse), gedacht für Kinder mit wenig Lernmotivation. Das Kind füttert das Monster Zippo, indem es Aufgaben löst, und sammelt dabei XP, Sterne, Level und Accessoires.

## Benutzen

`index.html` im Browser öffnen, fertig. Es gibt keinen Build und keine Abhängigkeiten, nur die Schrift kommt von Google Fonts (die App läuft auch ohne).

## Inhalt

| Thema | Wörter |
|---|---|
| Feelings | happy, sad, okay, tired, scared, fine, angry, sick, bored, excited, relaxed |
| Numbers | 1–10 |
| Body | eyes, nose, mouth, arms, hands, fingers, legs, knee, feet, ears, shoulders, face, hair, teeth (nur Mehrzahl) |
| School | ruler, folder, glue stick, scissors, pencil sharpener, rubber, pencil, pen, book, schoolbag |
| Colors | green, orange, pink, gray, purple, brown, white, black, yellow, blue, red |
| Positions | on, in, under, behind, in front of, next to … |
| Phrases | Sätze, z. B. „Brush your teeth.“, „Say: Good morning!“ |

Modi pro Thema: Mischung, Auswählen, Wortkacheln, Tastatur und Phrasen; dazu eine Challenge über alle Themen.

Bei Körperteilen zeigt ein roter Pfeil auf das gesuchte Teil. Ähnliche Teile (z. B. Mund/Zähne, Beine/Knie, Arme/Hände/Schultern, Gesicht/Augen) erscheinen nie gemeinsam als Antwortmöglichkeit (`CLASH_PAIRS` in `index.html`).

## Fortschritt

Der Fortschritt liegt im `localStorage` (Schlüssel `zippo-hunger-v1`). Über die App lässt er sich als Code (`ZIPPO1:…`) oder Datei exportieren und auf einem anderen Gerät importieren. Daten zu entfernten Wörtern bleiben ungenutzt im Speicher liegen.

## Aufbau

Kein Build-Schritt: `index.html` bindet `styles.css` und die Skripte in `src/` per `<script defer>` ein (läuft sowohl auf GitHub Pages als auch lokal per `file://`).

- `index.html`: HTML-Gerüst
- `styles.css`: komplettes Design
- `src/data.js`: Wörter, Phrasen (`FEEL`, `NUMS`, `BODY`, `SCHOOL`, `COLORS`, `POSITIONS`, `PHRASES`), `CLASH_PAIRS` und Helfer
- `src/state.js`: `localStorage`-Stand, Level-Berechnung, Hintergründe (`BGS`), Haustiere (`PETS`), Audio/Sprachausgabe
- `src/svg.js`: Zippo (`FACES`, `ACC`), Körperfigur, Schul- & Positions-Icons, Modus-Icons
- `src/game.js`: Rundenbau, Fragetypen, Kachel-Engine, Rundenende
- `src/app.js`: Startseite, Modi, Wörter-Album, Export/Import, Modals und Events

## Code-Style

- Alle `if`-Anweisungen stehen immer mit geschweiften Klammern, auch bei nur einem Statement:
  ```js
  if (prüfung) {
    ...
  }
  ```

## Tests

Die Skripte in `tests/` nutzen Playwright und Chrome (Pfad in den Skripten: `/usr/bin/google-chrome`) und öffnen `index.html` lokal.

- `regression.js`: alle Themen und Modi, Export/Import, Stil-Einstellungen
- `arrow.js`: Pfeil bei Körper-Fragen
- `clash.js`: ähnliche Körperteile erscheinen nie gemeinsam in der Auswahl

Die Skripte laden `playwright-core` aus der globalen npm-Installation von `@playwright/mcp`; die Pfade müssen ggf. angepasst werden. Screenshots landen in `/tmp`.

## Bekannte Schwächen

- Die Pfeil-Position (immer von links) ist nicht für jedes Körperteil visuell geprüft.

# Leuchtturmparty

Ein kurzes Point-and-Click-Abenteuer auf Texel als PWA. Gebaut mit Expo, React Native und `react-native-web`.

Stand: Szene 1 (Ankunft) ist fertig, die drei Etagen und das Ende sind leere Platzhalter.

## Entwickeln

```bash
npm install
npm run web         # Entwicklungsserver, ohne Service Worker
npm test            # Spiellogik und Geschichte
npm run typecheck
```

## Inhalte ändern

- **Texte, Auswahlen, Hotspots:** `src/content/story.ts`. Die Tests prüfen, ob alle Verweise stimmen.
- **Illustrationen:** `src/scenes/`, Zeichenfläche 900 × 1600. Hotspots benutzen dieselben Koordinaten.
- **Farben und Schriften:** `src/theme.ts`
- **App-Icons:** Vorlage in `scripts/make-icons.mjs`, dann `npm run icons`

Passen alte Spielstände nach einer Änderung nicht mehr, `VERSION` in `src/game/storage.ts` erhöhen.

## Auf dem Server betreiben

```bash
docker build -t leuchtturmparty .
docker run -d --name leuchtturmparty --restart unless-stopped -p 8080:8080 leuchtturmparty
```

Davor gehört ein Reverse Proxy mit **HTTPS** auf einer eigenen (Sub-)Domain. Über reines HTTP funktionieren Offline-Betrieb und Installation nur auf `localhost`. Ein Unterpfad wie `/spiel/` ist nicht vorgesehen.

Nach einem Update zeigt der erste Aufruf noch die alte Version, der nächste die neue.

## End-to-End-Tests

Laufen gegen den Container:

```bash
npx playwright install chromium   # einmalig
BASE_URL=http://localhost:8080 npm run test:e2e
```

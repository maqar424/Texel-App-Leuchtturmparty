# Leuchtturmparty

Ein kurzes Point-and-Click-Abenteuer auf Texel als PWA. Gebaut mit Expo, React Native und `react-native-web`.

Stand: Alle Szenen von der Ankunft bis zum Ende sind spielbar. Vor der Fertigstellung wird das Entwicklermenü abgeschaltet.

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
- **Klang:** `src/audio/sound.ts`. Wind, Meer, Klopfen usw. werden im Code erzeugt, das Radiolied ist eine eigene Komposition in `src/audio/song.ts`, Aufnahmen liegen in `public/sounds/`
- **Farben und Schriften:** `src/theme.ts`
- **App-Icons:** Vorlage in `scripts/make-icons.mjs`, dann `npm run icons`

Die Aufnahmen sind gemeinfrei (Public Domain) und stammen von Wikimedia Commons, zugeschnitten und gefiltert: [Sheep bleating](https://commons.wikimedia.org/wiki/File:Sheep_bleating.ogg) von earthcalling, [Gull 2](https://commons.wikimedia.org/wiki/File:Gull_2.ogg) von avphillips, [Door handle creaking](https://commons.wikimedia.org/wiki/File:Door_handle_creaking.ogg) von stephan.

**Version:** steht auf dem Startbildschirm. Vor jedem Einspielen in `app.json` und `package.json` gleich erhöhen.

**Entwicklermenü:** Der Knopf „DEV“ springt zu jeder Szene. Vorübergehend, abschalten mit `DEV_TOOLS` in `src/dev.ts`.

Passen alte Spielstände nach einer Änderung nicht mehr, `VERSION` in `src/game/storage.ts` erhöhen.

## Auf dem Server betreiben

Die App läuft als Container auf `127.0.0.1:8001`, Tailscale gibt sie per HTTPS im Tailnet frei.

```bash
docker build -t leuchtturmparty .
docker run -d --name leuchtturmparty --restart unless-stopped -p 127.0.0.1:8001:8080 leuchtturmparty
```

Freigabe einmalig einrichten, sie übersteht Neustarts:

```bash
sudo tailscale serve --bg --https=8443 http://127.0.0.1:8001
tailscale serve status
```

Das Spiel ist dann unter `https://<rechner>.<tailnet>.ts.net:8443` erreichbar, nur für Geräte im Tailnet. Port 8443, weil 443 auf dem Server schon eine andere App bedient. Freigabe wieder entfernen: `sudo tailscale serve --https=8443 off`.

Ohne Tailscale geht auch jeder andere Reverse Proxy mit **HTTPS** auf einer eigenen (Sub-)Domain. Über reines HTTP funktionieren Offline-Betrieb und Installation nur auf `localhost`. Ein Unterpfad wie `/spiel/` ist nicht vorgesehen.

### Neue Version einspielen

```bash
docker build -t leuchtturmparty . && docker rm -f leuchtturmparty
docker run -d --name leuchtturmparty --restart unless-stopped -p 127.0.0.1:8001:8080 leuchtturmparty
```

Nach einem Update zeigt der erste Aufruf noch die alte Version, der nächste die neue.

## End-to-End-Tests

Laufen gegen den Container:

```bash
npx playwright install chromium   # einmalig
BASE_URL=http://localhost:8001 npm run test:e2e
```

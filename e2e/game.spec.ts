import { expect, type Page, test } from '@playwright/test';

import { version } from '../package.json';

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const panel = (page: Page) => page.getByTestId('text-panel');

/** Blättert, bis der Text erscheint. */
async function readUntil(page: Page, text: string) {
  for (let i = 0; i < 10; i++) {
    if ((await panel(page).innerText()).includes(text)) return;
    await panel(page).click();
  }
  throw new Error(`Text nicht erreicht: ${text}`);
}

async function startAndFinishIntro(page: Page) {
  await page.goto('/');
  await button(page, 'Neues Spiel').click();
  await readUntil(page, 'Määäh.');
  await panel(page).click();
  await expect(panel(page)).toBeHidden();
}

/** Tanzfläche, Balkon mit Möwenraub, zurück und die Leiter hoch. */
async function visitFloor2(page: Page) {
  await readUntil(page, 'frische Luft schnappen');
  await panel(page).click();
  await button(page, 'Tür zum Balkon').click();
  await panel(page).click();
  await readUntil(page, 'Aaah. Frische Luft.');
  await panel(page).click();
  await button(page, 'Bockhard das Schaf').click();
  // Bockhard antwortet sofort.
  await expect(panel(page)).toContainText('Määäääh!');
  await readUntil(page, 'Ich dich auch, Bockhard.');
  await panel(page).click();

  // Die Möwe kommt nach ein paar Sekunden von selbst.
  await expect(panel(page)).toContainText('Eine Möwe!', { timeout: 10_000 });
  await readUntil(page, 'wirklich nüchtern');
  await readUntil(page, 'immer noch einer');
  await readUntil(page, 'Klick. Klick.');
  await readUntil(page, 'bereit, wieder reinzugehen');
  await panel(page).click();

  await button(page, 'Zurück nach drinnen').click();
  await panel(page).click();

  // Drinnen wartet der Kapitän und duldet kein Nein.
  await readUntil(page, 'Dann wird jetzt getanzt.');
  await readUntil(page, 'Ich werde aufgefordert.');
  await button(page, 'Lieber nicht').click();
  await readUntil(page, 'Tradition ist Tradition.');
  await button(page, 'Mittanzen').click();
  await readUntil(page, 'Die mögen mich echt.');
  await panel(page).click();
  await button(page, 'Leiter nach oben').click();
  await button(page, 'Hochklettern').click();
  await readUntil(page, 'Leiterheizung');
  await panel(page).click();
}

/** Etage 3: Seemann fragen, dann geht es zum Ende. */
async function visitFloor3(page: Page, drank = false) {
  await readUntil(page, 'Kunstprojekt');
  // Wer getrunken hat, sieht noch etwas mehr.
  if (drank) await readUntil(page, 'Schlieren');
  await panel(page).click();
  await expect(panel(page)).toBeHidden();
  await button(page, 'Seemann mit roten Händen').click();
  await readUntil(page, 'Der denkt an die Umwelt.');
  await button(page, 'Fragen, wann die Party anfängt').click();
  await readUntil(page, 'Einer nach dem anderen');
  await readUntil(page, 'steigen die extra hoch');
  // Danach wird es dunkel, und das Ende beginnt von selbst.
  await panel(page).click();
}

/** Das Ende bis zu Bockhards letztem Wort. */
async function watchEnding(page: Page, drank = false) {
  await readUntil(page, 'Deinen.');
  if (drank) await readUntil(page, 'leichter gemacht');
  await readUntil(page, 'Määäääääh!');
  await panel(page).click();
}

let errors: string[];
test.beforeEach(({ page }) => {
  errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
});
test.afterEach(() => expect(errors).toEqual([]));

for (const choice of ['Joint anbieten', 'Lieber selbst ziehen']) {
  test(`Durchlauf mit „${choice}“`, async ({ page }) => {
    await startAndFinishIntro(page);

    await button(page, 'Tür des Leuchtturms').click();
    await expect(panel(page)).toContainText('was Bockhard von mir will');
    await panel(page).click();

    await button(page, 'Bockhard das Schaf').click();
    await readUntil(page, 'Joint anbieten');
    await button(page, choice).click();
    await readUntil(page, 'Määäääh.');
    await panel(page).click();
    await expect(panel(page)).toContainText('Ich hab kein gutes Gefühl bei der Sache.');
    await panel(page).click();

    await button(page, 'Tür des Leuchtturms').click();
    await button(page, 'Anklopfen').click();
    await readUntil(page, 'Du gehst trotzdem hinein.');
    await panel(page).click();

    await expect(panel(page)).toContainText('Drei Seefahrer');
    await expect(page.getByTestId('joint')).toBeVisible();
    await readUntil(page, 'hier kifft ja niemand');
    await readUntil(page, 'fällt die Tür ins Schloss');
    await readUntil(page, 'schaltet ein Radio ein');
    await readUntil(page, 'geht die Treppe hoch');
    // Solange er geht, lässt sich nicht weiterblättern. Playwright wartet mit dem Klick darauf.
    await expect(panel(page)).toBeDisabled();
    await readUntil(page, 'Aber trink doch erst mal was');
    await readUntil(page, 'ich bleibe nüchtern');
    await panel(page).click();
    await button(page, 'Getränk').click();
    await readUntil(page, 'Voll aufmerksam');
    await button(page, 'Stehen lassen').click();
    await readUntil(page, 'Nüchtern ist nüchtern');
    await panel(page).click();
    await button(page, 'Treppe nach oben').click();
    await button(page, 'Hochgehen').click();
    await readUntil(page, 'die Stimmung lockert sich');
    await panel(page).click();

    await expect(page.getByTestId('dizzy')).toHaveCount(0);
    await visitFloor2(page);
    await expect(page.getByTestId('joint')).toBeVisible();
    await visitFloor3(page);
    await expect(page.getByTestId('blackout')).toBeVisible();
    await expect(page.getByTestId('text-panel')).toHaveCount(0);
    await watchEnding(page);
    await expect(page.getByTestId('joint')).toHaveCount(0);
    await button(page, 'Neu starten').click();
    await expect(panel(page)).toContainText('Texel, letztes Licht.');
  });
}

test('Das Getränk wirkt bis zum Neustart, auch nach dem Neuladen', async ({ page }) => {
  // Sonst schwankt das Bild, und Playwright wartet vergeblich auf Stillstand.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    if (localStorage.getItem('leuchtturmparty.save')) return;
    const state = { sceneId: 'floor1', flags: [], dialog: null };
    localStorage.setItem('leuchtturmparty.save', JSON.stringify({ version: 4, state }));
  });
  await page.goto('/');
  await button(page, 'Weiterspielen').click();
  await button(page, 'Getränk').click();
  await readUntil(page, 'Voll aufmerksam');
  await button(page, 'Trinken').click();
  await readUntil(page, 'sanft von der Seite');
  await panel(page).click();

  await page.reload();
  await button(page, 'Weiterspielen').click();
  await expect(page.getByTestId('dizzy')).toBeVisible();
  await button(page, 'Getränk').click();
  await readUntil(page, 'Fruchtfleisch.');
  await panel(page).click();
  await button(page, 'Treppe nach oben').click();
  await expect(panel(page)).toContainText('Die Stufen atmen');
  await button(page, 'Hochgehen').click();
  await readUntil(page, 'die Stimmung lockert sich');
  await panel(page).click();

  await expect(page.getByTestId('dizzy')).toBeVisible();
  await visitFloor2(page);
  await visitFloor3(page, true);
  await watchEnding(page, true);
  await button(page, 'Neu starten').click();
  await expect(page.getByTestId('dizzy')).toHaveCount(0);
});

test('Version und Sprungmenü', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText(`Version ${version}`)).toBeVisible();
  for (const [entry, text] of [
    ['2 · Etage 1: Eingangsbereich', 'Drei Seefahrer'],
    ['1 · Ankunft am Leuchtturm', 'Texel, letztes Licht.'],
  ]) {
    await button(page, 'Entwicklermenü').click();
    await button(page, entry).click();
    await expect(panel(page)).toContainText(text);
  }
  await button(page, 'Entwicklermenü').click();
  await button(page, '4 · Etage 3: Die bessere Party').click();
  await expect(panel(page)).toContainText('Oben ist es still.');
});

test('Neuladen mitten im Spiel behält den Stand', async ({ page }) => {
  await startAndFinishIntro(page);
  await button(page, 'Bockhard das Schaf').click();
  await readUntil(page, 'Joint anbieten');
  await page.reload();
  await button(page, 'Weiterspielen').click();
  await expect(button(page, 'Joint anbieten')).toBeVisible();
});

test('Ton lässt sich ausschalten, auch über das Neuladen hinaus', async ({ page }) => {
  await page.goto('/');
  await button(page, 'Ton ausschalten').click();
  await button(page, 'Neues Spiel').click();
  await expect(button(page, 'Ton einschalten')).toBeVisible();
  await page.reload();
  await button(page, 'Ton einschalten').click();
  await expect(button(page, 'Ton ausschalten')).toBeVisible();
});

test('liest die Zeilen vor und lädt die nächsten vorab', async ({ page }) => {
  const voices: string[] = [];
  page.on('response', (r) => {
    if (r.url().includes('/voices/') && r.ok()) voices.push(new URL(r.url()).pathname);
  });
  await page.goto('/');
  await button(page, 'Neues Spiel').click();
  await expect(panel(page)).toContainText('Texel, letztes Licht.');
  await expect.poll(() => voices.length).toBeGreaterThanOrEqual(2);
  await panel(page).click();
  await expect(panel(page)).toContainText('Einladung');
  expect(new Set(voices).size).toBe(voices.length);
});

test('startet offline nach dem ersten Besuch, samt Schriften', async ({ page, context }) => {
  await page.goto('/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await context.setOffline(true);
  await page.reload();
  await button(page, 'Neues Spiel').click();
  await expect(panel(page)).toContainText('Texel, letztes Licht.');
  expect(await page.evaluate(async () => (await fetch('/sounds/bleat.wav')).ok)).toBe(true);
  const voice = await page.evaluate(async () => (await fetch(performance.getEntriesByType('resource').map((e) => e.name).find((n) => n.includes('/voices/')) ?? '/voices/x.mp3')).status);
  expect(voice).toBe(200);
  const failedFonts = await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts].filter((f) => f.status === 'error').length;
  });
  expect(failedFonts).toBe(0);
});

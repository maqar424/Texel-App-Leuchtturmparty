import { expect, type Page, test } from '@playwright/test';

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
    await expect(panel(page)).toContainText('was das Schaf von mir will');
    await panel(page).click();

    await button(page, 'Schaf').click();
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
    await readUntil(page, 'zuckt keiner');
    await panel(page).click();
    await button(page, 'Getränk').click();
    await readUntil(page, 'Voll aufmerksam');
    await panel(page).click();
    await button(page, 'Treppe nach oben').click();
    await button(page, 'Hochgehen').click();
    await readUntil(page, 'die Stimmung lockert sich');
    await panel(page).click();

    for (const title of ['Etage 2', 'Etage 3']) {
      await expect(page.getByRole('heading', { name: title })).toBeVisible();
      await expect(page.getByTestId('joint')).toBeVisible();
      await button(page, 'Weiter').click();
    }
    await expect(page.getByRole('heading', { name: 'Ende' })).toBeVisible();
    await button(page, 'Neu starten').click();
    await expect(panel(page)).toContainText('Texel, letztes Licht.');
  });
}

test('Neuladen mitten im Spiel behält den Stand', async ({ page }) => {
  await startAndFinishIntro(page);
  await button(page, 'Schaf').click();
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

test('startet offline nach dem ersten Besuch, samt Schriften', async ({ page, context }) => {
  await page.goto('/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await context.setOffline(true);
  await page.reload();
  await button(page, 'Neues Spiel').click();
  await expect(panel(page)).toContainText('Texel, letztes Licht.');
  expect(await page.evaluate(async () => (await fetch('/sounds/bleat.wav')).ok)).toBe(true);
  const failedFonts = await page.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts].filter((f) => f.status === 'error').length;
  });
  expect(failedFonts).toBe(0);
});

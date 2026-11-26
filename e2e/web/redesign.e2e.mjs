// Phase 4b acceptance on web: auto lists, "Later" on capture, the mood of the day and a pet in
// Spaces, against the real docker compose stack.
import {
  baseUrl,
  launchBrowser,
  phoneContext,
  psql,
  screenshotDir as out,
  signUp,
  step,
  waitUntil,
} from './harness.mjs';

const browser = await launchBrowser();
const context = await phoneContext(browser);
const page = await context.newPage();
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));
const shot = (name) => page.screenshot({ path: `${out}/redesign-${name}.png` });
const userId = await signUp(page, `redesign.${Date.now()}@example.com`);
// One line: on Windows the shell would cut a multi-line query.
const sql = (query) => psql(query.replaceAll(':user', `'${userId}'`).replace(/\s+/g, ' '));

// 1. Typing "- " starts a bullet; Enter continues it; Enter on an empty item ends it.
await page.getByTestId('tab-record').click();
const field = page.getByTestId('capture-content');
await field.click();
await page.keyboard.type('Mercado');
await page.keyboard.press('Enter');
await page.keyboard.type('- leite');
await page.keyboard.press('Enter');
await page.keyboard.type('ovos');
await page.keyboard.press('Enter');
await page.keyboard.press('Enter');
await page.keyboard.type('fim');
const typed = await field.inputValue();
if (typed !== 'Mercado\n• leite\n• ovos\nfim') throw new Error(`unexpected list: ${typed}`);
await shot('1-list');
step('"- " became a bullet, Enter continued the list and an empty item ended it');

// 2. "Later" brings the note back on a day the app picks: three local days ahead.
await page.getByTestId('capture-when').click();
await page.getByTestId('echo-later').click();
await page.getByTestId('capture-done').click();
await page.getByTestId('tab-record').waitFor();
await waitUntil(
  () =>
    sql(
      `select source || ':' || all_day || ':' ||
         ((starts_at at time zone 'America/Sao_Paulo')::date - (now() at time zone 'America/Sao_Paulo')::date)
       from events where user_id = :user`,
    ) === 'later:true:3',
  'later event three days ahead in Postgres',
);
step('Later saved an all-day event three days ahead with source later');

// 3. One mood per day: picking another face changes it, tapping it again clears it.
await page.getByTestId('mood-good').click();
await page.getByTestId('mood-low').click();
await waitUntil(
  () =>
    sql(`select value from mood_entries where user_id = :user and deleted_at is null`) === 'low',
  'mood changed to low',
);
await shot('2-mood');
await page.getByTestId('mood-low').click();
await waitUntil(
  () =>
    sql(`select count(*) || ':' || count(deleted_at) from mood_entries where user_id = :user`) ===
    '1:1',
  'mood cleared, still one row',
);
step('mood picked, changed and cleared, with one row for the day');

// 4. A place is a profile in Spaces, with its own suggestions (pets left Spaces on 2026-11-25).
await page.getByTestId('tab-spaces').click();
await page.getByTestId('space-place').click();
await page.getByTestId('person-name').fill('Padaria da esquina');
await page.getByTestId('person-create').click();
await page.getByTestId('field-invite').waitFor({ timeout: 30000 });
await page.getByText('Endereço').filter({ visible: true }).waitFor();
await waitUntil(
  () =>
    sql(`select model from collections where user_id = :user and name = 'Padaria da esquina'`) ===
    'place',
  'place in Postgres',
);
await shot('3-place');
step('the bakery was created as a place and asked for its address first');

await page.goto(baseUrl + '/');
console.log('page errors:', errors.length ? errors : 'none');
await browser.close();

// Phase 3 acceptance on web: collections, a note in two collections, shortcuts, people and
// their details, mention suggestions, offline search and auto-archive, against the real
// docker compose stack. See docs/guides/testing.md.
import {
  baseUrl,
  capture,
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
const shot = (name) => page.screenshot({ path: `${out}/organization-${name}.png` });
const userId = await signUp(page, `organization.${Date.now()}@example.com`);
const sql = (query) => psql(query.replaceAll(':user', `'${userId}'`));
const contentOf = (text) => `(select id from notes where user_id = :user and content = '${text}')`;
const membershipsOf = (text) =>
  Number(
    sql(
      `select count(*) from note_collections where note_id = ${contentOf(text)} and deleted_at is null`,
    ),
  );
const goHome = async () => {
  await page.goto(baseUrl + '/');
  await page.getByTestId('tab-record').waitFor({ timeout: 60000 });
};

// 1. A new collection, and a note created inside it.
await page.goto(baseUrl + '/collections/new');
await page.getByLabel('Nome').fill('Livros');
await page.getByRole('button', { name: 'Criar', exact: true }).click();
await page.getByRole('button', { name: 'Nova nota aqui' }).click();
await page.getByLabel('O que está na sua cabeça?').fill('Duna, reler');
await page.getByTestId('capture-done').click();
await page.getByText('Duna, reler').filter({ visible: true }).waitFor();
// Generous: run right after the Phase 2 script, the sync service has just restarted.
await waitUntil(() => membershipsOf('Duna, reler') === 1, 'note in Livros in Postgres', 60000);
step('created a collection and a note inside it');

// 2. Phase 3 acceptance: a note in two collections, edited once, shows the change in both.
await page.getByText('Duna, reler').filter({ visible: true }).click();
await page.getByTestId('note-settings').click();
await page.getByRole('button', { name: 'Mudar coleções' }).click();
await page.getByRole('button', { name: 'Ideias' }).click();
await page.getByRole('button', { name: 'Concluir' }).click();
await page.getByTestId('note-content').fill('Duna, reler em novembro');
await page.waitForTimeout(1000);
await waitUntil(() => membershipsOf('Duna, reler em novembro') === 2, 'edit and second membership');
await page.goto(baseUrl + '/collections');
await page.getByRole('link', { name: 'Ideias' }).click();
await page.getByText('Duna, reler em novembro').filter({ visible: true }).waitFor();
await page.goBack();
await page.getByRole('link', { name: 'Livros' }).click();
await page.getByText('Duna, reler em novembro').filter({ visible: true }).waitFor();
await shot('1-note-in-two-collections');
step('the note shows the same edit in Ideias and in Livros');

// 3. A #shortcut to a known collection applies on save, with nothing to confirm.
await goHome();
await capture(page, 'Fundação #livros');
await waitUntil(() => membershipsOf('Fundação #livros') === 1, 'shortcut membership');
step('#livros put the note in Livros on save');

// 4. A person with only a name, then one optional detail from the invite card.
await page.goto(baseUrl + '/people');
await page.getByLabel('Nova pessoa').fill('Bia');
await page.getByRole('button', { name: 'Adicionar', exact: true }).click();
await page.getByTestId('field-invite').waitFor();
await page.getByLabel('Aniversário').fill('25/12');
await page.getByRole('button', { name: 'Salvar', exact: true }).click();
await page.getByText('25 de dezembro').filter({ visible: true }).waitFor();
await waitUntil(
  () =>
    sql(`select fields->>'birthday' from collections where name = 'Bia' and user_id = :user`) ===
    '--12-25',
  'birthday in Postgres',
);
await shot('2-person');
step('created Bia and saved her birthday from the invite card');

// 5. Mentioning a known person offers a one-tap link; nothing happens without the tap.
await goHome();
await page.getByTestId('tab-record').click();
await page.getByLabel('O que está na sua cabeça?').fill('Almoço com Bia na sexta');
await page.getByTestId('capture-done').click();
const offer = page.getByRole('button', { name: 'Colocar na página de Bia' });
await offer.waitFor();
await page.waitForTimeout(1500);
// 'na sexta' is read as the date and leaves the text (scheduling rule 28).
if (membershipsOf('Almoço com Bia') !== 0) throw new Error('linked without a tap');
await shot('3-suggestion');
await offer.click();
await page.getByTestId('capture-suggestions-done').click();
await waitUntil(() => membershipsOf('Almoço com Bia') === 1, 'mention linked');
step('mention offered as a suggestion and linked only after the tap');

// 6. Phase 3 acceptance: search ignores accents and tolerates one typo, offline.
await goHome();
await capture(page, 'Aniversário da Carla');
await page.goto(baseUrl + '/');
await page.getByTestId('home-search').click();
await page.getByTestId('search-query').fill('aniversario');
await page.getByText('Aniversário da Carla').filter({ visible: true }).waitFor();
await page.getByTestId('search-query').fill('anivesario');
await page.getByText('Aniversário da Carla').filter({ visible: true }).waitFor();
await shot('4-search');
step('search found "Aniversário" from "aniversario" and from "anivesario"');

// 7. Phase 3 acceptance: a note untouched for 30 days leaves the Inbox but search finds it.
// The clock is moved by making the note older on the server; the device syncs it, then
// archives it on the next open.
sql(
  `update notes set last_touched_at = now() - interval '40 days' where id = ${contentOf('Aniversário da Carla')}`,
);
await page.waitForTimeout(5000);
await page.goto(baseUrl + '/inbox');
await waitUntil(
  () =>
    sql(
      `select archived_at is not null from notes where id = ${contentOf('Aniversário da Carla')}`,
    ) === 't',
  'archived in Postgres',
  60000,
);
// Every other note is in a collection, so the Inbox is now empty.
await page.reload();
await page
  .getByText('Nada aqui ainda.', { exact: false })
  .filter({ visible: true })
  .waitFor({ timeout: 60000 });
await page.goto(baseUrl + '/');
await page.getByTestId('home-search').click();
await page.getByTestId('search-query').fill('carla');
await page.getByText('Aniversário da Carla').filter({ visible: true }).waitFor();
step('an untouched note was archived, left the Inbox and is still found by search');

console.log('page errors:', errors.length ? errors : 'none');
await browser.close();

// Phase 4 acceptance on web: dates typed in a note, one-tap undo, repetition, per-occurrence
// done, birthdays from a person field and the Today view, against the real docker compose
// stack. Local notifications do not exist on web; see docs/guides/testing.md.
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
const shot = (name) => page.screenshot({ path: `${out}/scheduling-${name}.png` });
const userId = await signUp(page, `scheduling.${Date.now()}@example.com`);
// One line: on Windows the shell would cut a multi-line query.
const sql = (query) => psql(query.replaceAll(':user', `'${userId}'`).replace(/\s+/g, ' '));
const noteWith = (text) => `(select id from notes where user_id = :user and content = '${text}')`;
const eventOf = (text) => `(select id from events where note_id = ${noteWith(text)})`;
const local = `at time zone 'America/Sao_Paulo'`;

async function captureWithDate(text) {
  await page.goto(baseUrl + '/notes/new');
  await page.getByLabel('O que está na sua cabeça?').fill(text);
  await page.getByTestId('date-chip').waitFor();
}

// 1. "sexta 15h" typed in the note pre-fills the date; saving makes it a commitment.
await captureWithDate('Dentista sexta 15h');
await shot('1-prefilled');
await page.getByTestId('capture-done').click();
await page.getByTestId('home-dump').waitFor();
await waitUntil(
  () =>
    sql(
      `select extract(isodow from starts_at ${local}) || ':' || extract(hour from starts_at ${local})
       from events where note_id = ${noteWith('Dentista sexta 15h')}`,
    ) === '5:15',
  'event on Friday 15:00 in Postgres',
  60000,
);
if (
  sql(`select count(*) from reminders where event_id = ${eventOf('Dentista sexta 15h')}`) !== '1'
) {
  throw new Error('default reminder missing');
}
step('"sexta 15h" became Friday 15:00 with the default reminder');

// 2. One tap undoes the pre-fill: the note is saved without a date.
await captureWithDate('Ligar para a Ana sexta');
await page.getByTestId('date-clear').click();
await page.getByTestId('capture-done').click();
await page.getByTestId('home-dump').waitFor();
await waitUntil(
  () => sql(`select count(*) from notes where id = ${noteWith('Ligar para a Ana sexta')}`) === '1',
  'note saved',
);
if (
  sql(`select count(*) from events where note_id = ${noteWith('Ligar para a Ana sexta')}`) !== '0'
) {
  throw new Error('undone date was saved');
}
step('the pre-filled date was undone with one tap');

// 3. Repetition and per-occurrence done on the note page.
const dentistId = sql(
  `select id from notes where content = 'Dentista sexta 15h' and user_id = :user`,
);
await page.goto(`${baseUrl}/notes/${dentistId}`);
await page.getByTestId('note-settings').click();
await page.getByTestId('repeat-monthly').click();
await waitUntil(
  () =>
    sql(`select rrule from events where id = ${eventOf('Dentista sexta 15h')}`).startsWith(
      'FREQ=MONTHLY;BYMONTHDAY=',
    ),
  'monthly rule in Postgres',
);
// The occurrence is still ahead, so Done is in Echoes, not on the note page (rule 27).
await page.goto(baseUrl + '/today');
await page.getByTestId('agenda-done').filter({ visible: true }).first().click();
await waitUntil(
  () =>
    sql(
      `select count(*) from event_occurrences where event_id = ${eventOf('Dentista sexta 15h')} and done_at is not null`,
    ) === '1',
  'one occurrence done',
);
await page.goto(`${baseUrl}/notes/${dentistId}`);
await page.getByTestId('note-settings').click();
await page
  .getByText(/Próxima:/)
  .filter({ visible: true })
  .waitFor();
await shot('2-note-event');
step('repeating monthly; marking this one done left the next one open');

// 4. A birthday on a person creates a yearly event, and changing it moves the event.
await page.goto(baseUrl + '/people');
await page.getByLabel('Nova pessoa').fill('Bia');
await page.getByRole('button', { name: 'Adicionar', exact: true }).click();
await page.getByLabel('Aniversário').fill('25/12');
await page.getByRole('button', { name: 'Salvar', exact: true }).click();
const birthday = `(select starts_at ${local} from events where source = 'person_field' and user_id = :user and deleted_at is null)`;
await waitUntil(
  () => sql(`select to_char(${birthday}, 'MM-DD')`) === '12-25',
  'birthday event',
  60000,
);
await page.getByRole('button', { name: 'Editar' }).click();
await page.getByLabel('Aniversário').fill('10/03');
// The edited field comes first; the invite card below asks the next question.
await page.getByRole('button', { name: 'Salvar', exact: true }).first().click();
await waitUntil(() => sql(`select to_char(${birthday}, 'MM-DD')`) === '03-10', 'birthday moved');
if (
  sql(`select rrule from events where source = 'person_field' and user_id = :user`) !==
  'FREQ=YEARLY'
) {
  throw new Error('birthday is not yearly');
}
step("changing Bia's birthday moved her yearly event");

// 5. Today lists what is due, with Done, and counts down to the next commitment.
for (const text of ['Pagar luz hoje', 'Reunião amanhã 9h']) {
  await captureWithDate(text);
  await page.getByTestId('capture-done').click();
  await page.getByTestId('home-dump').waitFor();
}
await page.goto(baseUrl + '/today');
await page.getByText('Pagar luz hoje').filter({ visible: true }).waitFor({ timeout: 30000 });
await page.getByTestId('countdown').waitFor();
await shot('3-today');
await page.getByTestId('agenda-done').first().click();
await waitUntil(
  () =>
    sql(`select done_at is not null from events where id = ${eventOf('Pagar luz hoje')}`) === 't',
  'done from Today',
);
step('Today showed the bill and the countdown, and Done marked it');

console.log('page errors:', errors.length ? errors : 'none');
await browser.close();

// Phase 2 acceptance on web: capture online and offline, sync, Trash, a second device and
// draft recovery, against the real docker compose stack. See docs/guides/testing.md.
import { execSync } from 'node:child_process';
import {
  baseUrl,
  capture as captureOn,
  composeFile,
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
const shot = (name) => page.screenshot({ path: `${out}/notes-${name}.png` });
const email = `notes.${Date.now()}@example.com`;

const capture = (text) => captureOn(page, text);
const userId = await signUp(page, email);
const countNotes = (extra = '') =>
  Number(psql(`select count(*) from notes where user_id = '${userId}' ${extra}`));

// 1. Online capture reaches the Inbox and Postgres.
await capture('comprar pão\nantes das 18h');
await waitUntil(() => countNotes() === 1, 'online note in Postgres');
step('online note saved and synced to Postgres');

// 2. Offline capture stays on the device and shows as waiting.
// The PowerSync stream lives in a SharedWorker that setOffline does not cut, so the
// connection drop is simulated by stopping the PowerSync service as well.
execSync(`docker compose -f "${composeFile}" stop powersync`, { stdio: 'ignore' });
await context.setOffline(true);
await capture('ideia offline');
await page.getByTestId('tab-spaces').click();
await page
  .getByText(/aguardando sincronização/)
  .filter({ visible: true })
  .waitFor({ timeout: 15000 });
await page
  .getByText(/Offline, salvo neste aparelho/)
  .filter({ visible: true })
  .waitFor({ timeout: 30000 });
await shot('2-offline-browse');
if (countNotes() !== 1) throw new Error('offline note reached Postgres while offline');
step('offline note kept on device, pending counter shown, not in Postgres');

await page.getByTestId('browse-inbox').click();
await page.getByText('ideia offline').filter({ visible: true }).waitFor();
await page.getByText('comprar pão').filter({ visible: true }).waitFor();
await shot('3-inbox-offline');
step('Inbox lists both notes while offline');

// 3. Back online: the queued note uploads.
await context.setOffline(false);
execSync(`docker compose -f "${composeFile}" start powersync`, { stdio: 'ignore' });
await waitUntil(() => countNotes() === 2, 'offline note in Postgres after reconnecting', 60000);
step('offline note reached Postgres after reconnecting');

// 4. Trash and restore.
await page.getByRole('button', { name: 'Mover para a lixeira' }).first().click();
await waitUntil(() => countNotes('and deleted_at is not null') === 1, 'soft delete in Postgres');
step('moved to Trash (soft delete synced)');
await page.goBack();
await page.getByTestId('browse-trash').click();
await page.getByRole('button', { name: 'Restaurar' }).waitFor();
await shot('4-trash');
await page.getByRole('button', { name: 'Restaurar' }).click();
await waitUntil(() => countNotes('and deleted_at is null') === 2, 'restore in Postgres');
step('restored from Trash (synced)');

// 5. Another device signed in to the same account receives the notes.
const otherDevice = await phoneContext(browser);
const other = await otherDevice.newPage();
await other.goto(baseUrl + '/sign-in');
await other
  .getByText('Que bom te ver de novo')
  .filter({ visible: true })
  .waitFor({ timeout: 60000 });
await other.getByLabel('Email').fill(email);
await other.getByLabel('Senha', { exact: true }).fill('correct horse');
await other.getByRole('button', { name: 'Entrar' }).click();
await other.getByTestId('tab-spaces').click();
await other.getByTestId('browse-inbox').click();
await other.getByText('ideia offline').filter({ visible: true }).waitFor({ timeout: 30000 });
await other.getByText('comprar pão').filter({ visible: true }).waitFor();
step('a second device signed in to the same account received both notes');

// 6. Killing the app mid-typing keeps the draft (saved 300 ms after typing stops).
await other.goBack();
await other.goBack();
await other.getByTestId('tab-record').click();
await other
  .getByLabel('O que está na sua cabeça?')
  .pressSequentially('pensamento pela metade', { delay: 20 });
await other.waitForTimeout(500);
await other.close({ runBeforeUnload: false });
const reopened = await otherDevice.newPage();
await reopened.goto(baseUrl + '/notes/new');
await reopened.getByLabel('O que está na sua cabeça?').waitFor({ timeout: 60000 });
const restored = await reopened.getByLabel('O que está na sua cabeça?').inputValue();
if (restored !== 'pensamento pela metade') throw new Error('draft not restored: ' + restored);
step('draft restored after closing the tab mid-typing');

console.log('page errors:', errors.length ? errors : 'none');
await browser.close();

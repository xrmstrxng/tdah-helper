// Shared setup for the browser end-to-end tests: the compose stack, a browser and a new account.
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

export const composeFile = fileURLToPath(
  new URL('../../infra/docker-compose.yml', import.meta.url),
);
export const screenshotDir = process.env.E2E_SCREENSHOTS ?? '.';
export const baseUrl = process.env.E2E_BASE_URL ?? 'http://localhost:8081';

/** Runs SQL in the compose Postgres and returns the trimmed text result. */
export const psql = (sql) =>
  execSync(
    `docker compose -f "${composeFile}" exec -T postgres psql -U echodump -d echodump -tAc "${sql}"`,
    { encoding: 'utf8' },
  ).trim();

export const step = (message) => console.log('OK', message);

export const waitUntil = async (check, label, timeout = 20000) => {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    if (check()) return;
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  throw new Error(`timed out: ${label}`);
};

/** Any installed Chromium based browser: msedge (default on Windows) or chrome. */
export const launchBrowser = () =>
  chromium.launch({ channel: process.env.E2E_BROWSER ?? 'msedge', headless: true });

/**
 * A phone sized browser in Portuguese. The dev server's error toast is hidden: the tests stop
 * PowerSync on purpose, and the toast would cover the tab bar at the bottom.
 */
export async function phoneContext(browser) {
  const context = await browser.newContext({
    locale: 'pt-BR',
    viewport: { width: 390, height: 844 },
  });
  await context.addInitScript(() => {
    const hide = () => {
      const style = document.createElement('style');
      style.textContent = '#error-toast { display: none !important; }';
      document.head.append(style);
    };
    if (document.head) hide();
    else document.addEventListener('DOMContentLoaded', hide);
  });
  return context;
}

/** Creates an account through the UI and returns its user ID. */
export async function signUp(page, email) {
  await page.goto(baseUrl + '/sign-up');
  await page.getByText('Crie sua conta').waitFor({ timeout: 60000 });
  await page.getByLabel('Nome').fill('Ana');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Senha', { exact: true }).fill('correct horse');
  await page.getByLabel('Confirmar senha').fill('correct horse');
  await page.getByRole('button', { name: 'Criar conta' }).click();
  await page.getByTestId('tab-record').waitFor();
  return psql(`select id from users where email = '${email}'`);
}

/** Captures a note through the record button and waits for the tab bar to be back. */
export async function capture(page, text) {
  await page.getByTestId('tab-record').click();
  await page.getByLabel('O que está na sua cabeça?').fill(text);
  await page.getByTestId('capture-done').click();
  await page.getByTestId('tab-record').waitFor();
}

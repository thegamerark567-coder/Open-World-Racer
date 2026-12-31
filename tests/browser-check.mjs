import { chromium } from 'playwright';
import fs from 'node:fs';

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', error => errors.push(error.message));
page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });

await page.goto('http://127.0.0.1:4173/Open-World-Racer/', { waitUntil: 'networkidle' });
await page.waitForSelector('canvas');
await page.waitForTimeout(2500);

const initial = await page.evaluate(() => ({
  title: document.title,
  canvasCount: document.querySelectorAll('canvas').length,
  canvasWidth: document.querySelector('canvas')?.width ?? 0,
  canvasHeight: document.querySelector('canvas')?.height ?? 0,
  missionCards: [...document.querySelectorAll('[data-mission]')].map(x => x.innerText),
  speedHud: !!document.querySelector('#speed'),
  distanceHud: !!document.querySelector('#distance')
}));
fs.mkdirSync('artifacts', { recursive: true });
await page.screenshot({ path: 'artifacts/horizon-roads-desktop.png', fullPage: true });

if (!initial.canvasCount || !initial.canvasWidth || !initial.canvasHeight) throw new Error('Three.js canvas did not initialize.');
if (initial.missionCards.length !== 3) throw new Error('Expected three solo missions, found ' + initial.missionCards.length);
if (!initial.speedHud || !initial.distanceHud) throw new Error('Driving HUD is missing.');
if (errors.length) throw new Error('Browser errors: ' + errors.join(' | '));

const missionResults = [];
for (const id of ['sprint', 'speed', 'distance']) {
  await page.locator('[data-mission="' + id + '"]').click();
  const status = await page.locator('#mission-status').innerText();
  missionResults.push({ id, started: status.length > 0, status });
  if (!status.length) throw new Error('Mission did not start: ' + id);
  await page.locator('#mission-cancel').click();
}
await page.screenshot({ path: 'artifacts/horizon-roads-missions.png', fullPage: true });
console.log(JSON.stringify({ graphics: 'canvas initialized', initial, missions: missionResults, browserErrors: errors }, null, 2));
await browser.close();

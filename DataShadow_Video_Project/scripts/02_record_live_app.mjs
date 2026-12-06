import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const require = createRequire(path.join(process.cwd(), 'package.json'));
const { chromium } = require('playwright');

const ROOT = process.cwd();
const VIDEO_DIR = path.join(ROOT, 'DataShadow_Video_Project', 'recordings');
const BASE_URL = 'http://127.0.0.1:5173';

async function recordScene(browser, name, fn) {
  const tmpDir = path.join(VIDEO_DIR, `tmp_${name}`);
  fs.mkdirSync(tmpDir, { recursive: true });
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    recordVideo: { dir: tmpDir, size: { width: 1920, height: 1080 } },
  });
  await context.addInitScript(() => {
    window.localStorage.setItem('datashadow_theme_v1', 'light');
  });
  const page = await context.newPage();
  await fn(page, context);
  const video = page.video();
  await context.close();
  const rawPath = await video.path();
  const destPath = path.join(VIDEO_DIR, `${name}.webm`);
  if (fs.existsSync(destPath)) fs.unlinkSync(destPath);
  fs.renameSync(rawPath, destPath);
  fs.rmSync(tmpDir, { recursive: true, force: true });
  console.log(`Recorded ${destPath}`);
}

async function main() {
  fs.mkdirSync(VIDEO_DIR, { recursive: true });
  const browser = await chromium.launch({ headless: true });

  // Scene 05: Website Walkthrough
  await recordScene(browser, 'scene_05', async (page) => {
    await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(3500);
    await page.getByRole('link', { name: 'Classifications' }).click();
    await page.waitForSelector('h1');
    await page.waitForTimeout(3500);
    await page.getByRole('link', { name: 'Policies' }).click();
    await page.waitForSelector('h1');
    await page.waitForTimeout(3500);
    await page.getByRole('link', { name: 'Privacy Lab' }).click();
    await page.waitForSelector('h1');
    await page.waitForTimeout(4500);
  });

  // Scene 06: Local Computation Demonstration
  await recordScene(browser, 'scene_06', async (page) => {
    await page.goto(`${BASE_URL}/lab`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(2500);
    await page.selectOption('#lab-operation', 'local-eligibility');
    await page.waitForTimeout(2000);
    await page.getByRole('button', { name: 'Run computation' }).click();
    await page.waitForSelector('text=/Profile qualifies for adult privacy services/i');
    await page.waitForTimeout(3500);
    await page.getByRole('tab', { name: /Network Inspector/i }).click();
    await page.waitForTimeout(4500);
  });

  // Scene 07: Minimized Remote Computation
  await recordScene(browser, 'scene_07', async (page) => {
    await page.goto(`${BASE_URL}/lab`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);
    await page.selectOption('#lab-operation', 'resource-recommendations');
    await page.waitForTimeout(2000);
    await page.getByRole('button', { name: 'Run computation' }).click();
    await page.waitForSelector('text=/Prepared locally for Aarav/i');
    await page.waitForTimeout(4000);
    await page.getByRole('tab', { name: /Payload Comparison/i }).click();
    await page.waitForTimeout(4000);
  });

  // Scene 08: Hybrid Computation and Reconstruction
  await recordScene(browser, 'scene_08', async (page) => {
    await page.goto(`${BASE_URL}/lab`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);
    await page.selectOption('#lab-operation', 'hybrid-estimate');
    await page.waitForTimeout(2000);
    await page.getByRole('button', { name: 'Run computation' }).click();
    await page.waitForSelector('text=/Reconstructed for Aarav/i');
    await page.waitForTimeout(4000);
    await page.getByRole('tab', { name: /Trust Boundary/i }).click();
    await page.waitForTimeout(4500);
  });

  // Scene 09: Offline Functionality & Blocked Transmission
  await recordScene(browser, 'scene_09', async (page, context) => {
    await page.goto(`${BASE_URL}/lab`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1500);
    await context.setOffline(true);
    await page.selectOption('#lab-operation', 'local-eligibility');
    await page.getByRole('button', { name: 'Run computation' }).click();
    await page.waitForSelector('text=/Profile qualifies for adult privacy services/i');
    await page.waitForTimeout(3000);
    await page.selectOption('#lab-operation', 'resource-recommendations');
    await page.getByRole('button', { name: 'Run computation' }).click();
    await page.waitForSelector('text=/Remote operation safely deferred/i');
    await page.waitForTimeout(3000);
    await context.setOffline(false);
    await page.waitForTimeout(1500);
    await page.selectOption('#lab-operation', 'raw-profile-export');
    await page.getByRole('button', { name: 'Run computation' }).click();
    await page.waitForSelector('text=/Operation blocked by privacy policy/i');
    await page.waitForTimeout(3500);
  });

  // Scene 10: Security and Verification
  await recordScene(browser, 'scene_10', async (page) => {
    await page.goto(`${BASE_URL}/security`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(4000);
    await page.evaluate(() => window.scrollTo({ top: 420, behavior: 'smooth' }));
    await page.waitForTimeout(6000);
  });

  await browser.close();
  console.log('All 6 live website scenes recorded.');
}

main().catch((err) => { console.error(err); process.exit(1); });

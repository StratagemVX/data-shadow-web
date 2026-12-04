import fs from 'node:fs';
import path from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const ROUTES = [
  '/',
  '/lab',
  '/architecture',
  '/classifications',
  '/policies',
  '/activity',
  '/offline',
  '/security',
  '/docs',
  '/settings',
  '/login',
];

const VIEWPORTS = [
  { name: 'mobile-360', width: 360, height: 800 },
  { name: 'mobile-390', width: 390, height: 844 },
  { name: 'tablet-768', width: 768, height: 1024 },
  { name: 'laptop-1024', width: 1024, height: 768 },
  { name: 'desktop-1440', width: 1440, height: 900 },
  { name: 'desktop-1920', width: 1920, height: 1080 },
];

test.describe('DataShadow Web End-to-End, Privacy, Offline & Accessibility Suite', () => {
  test('Scenario A, B, C & Blocked Policy Guard in Privacy Lab with network payload assertions', async ({
    page,
  }) => {
    const capturedRequests: Array<{ url: string; method: string; body: string | null }> = [];

    page.on('request', (req) => {
      if (req.url().includes('/api/v1/compute')) {
        capturedRequests.push({
          url: req.url(),
          method: req.method(),
          body: req.postData(),
        });
      }
    });

    await page.goto('/lab');
    await expect(page.getByRole('heading', { name: 'Privacy Lab' })).toBeVisible();

    // Scenario A: Local-only computation must produce ZERO /api/v1/compute requests
    await page.selectOption('#lab-operation', 'local-eligibility');
    await page.getByRole('button', { name: 'Run computation' }).click();
    await expect(
      page.getByText(/Profile qualifies for adult privacy services/i).first()
    ).toBeVisible();
    expect(capturedRequests).toHaveLength(0);

    // Scenario B: Minimized recommendations sends only P0/P1 allowlist, zero raw PII
    await page.selectOption('#lab-operation', 'resource-recommendations');
    await page.getByRole('button', { name: 'Run computation' }).click();
    await expect(page.getByText(/Prepared locally for Aarav/i).first()).toBeVisible();
    expect(capturedRequests).toHaveLength(1);

    const recBody = capturedRequests[0]?.body ?? '';
    expect(recBody).not.toContain('Aarav');
    expect(recBody).not.toContain('aarav.nair.demo@synthetic.invalid');
    expect(recBody).not.toContain('1997-08-14');
    expect(recBody).not.toContain('SYNTH-ID-9942-001');
    expect(recBody).not.toContain('Seattle');
    expect(recBody).toContain('North America');

    // Scenario C: Hybrid estimation keeps income & savings out of outbound request
    await page.selectOption('#lab-operation', 'hybrid-estimate');
    await page.getByRole('button', { name: 'Run computation' }).click();
    await expect(page.getByText(/Reconstructed for Aarav/i).first()).toBeVisible();
    expect(capturedRequests).toHaveLength(2);

    const hybBody = capturedRequests[1]?.body ?? '';
    expect(hybBody).not.toContain('5200');
    expect(hybBody).not.toContain('1150');
    expect(hybBody).not.toContain('SYNTH-ID-9942-001');
    expect(hybBody).toContain('emergency-reserve-baseline');

    // Policy Guard: Blocked operation produces zero network calls and displays alert
    await page.selectOption('#lab-operation', 'raw-profile-export');
    await page.getByRole('button', { name: 'Run computation' }).click();
    await expect(page.getByText(/Operation blocked by privacy policy/i)).toBeVisible();
    expect(capturedRequests).toHaveLength(2);

    // Human-readable Privacy Receipt preview & Guided overview mode toggle
    await page.selectOption('#lab-operation', 'hybrid-estimate');
    await page.getByRole('button', { name: 'Run computation' }).click();
    await page.getByRole('button', { name: 'Preview receipt' }).click();
    await expect(page.getByText(/Human-readable Privacy Receipt/i)).toBeVisible();
    await page.getByRole('button', { name: /Mode: Technical inspector/i }).click();
    await expect(page.getByText(/Guided overview active/i)).toBeVisible();
  });

  test('Scenario D: Real browser offline network blocking keeps local ops working and defers remote safely', async ({
    page,
    context,
  }) => {
    await page.goto('/lab');
    await expect(page.getByRole('heading', { name: 'Privacy Lab' })).toBeVisible();

    // Block all external/API network requests at browser context level
    await context.setOffline(true);

    // Local-only still succeeds offline
    await page.selectOption('#lab-operation', 'local-eligibility');
    await page.getByRole('button', { name: 'Run computation' }).click();
    await expect(
      page.getByText(/Profile qualifies for adult privacy services/i).first()
    ).toBeVisible();

    // Remote-required defers safely offline
    await page.selectOption('#lab-operation', 'resource-recommendations');
    await page.getByRole('button', { name: 'Run computation' }).click();
    await expect(page.getByText(/Remote operation safely deferred/i)).toBeVisible();

    // Restore connectivity -> revalidation banner must appear
    await context.setOffline(false);
    await expect(
      page.getByText(/Connectivity restored — policy and consent revalidation required/i)
    ).toBeVisible();
  });

  test('All routes render cleanly without console errors and pass WCAG 2.2 AA in light and dark themes', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    for (const route of ROUTES) {
      await page.goto(route);
      await expect(page.locator('h1')).toBeVisible();

      const lightAxe = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();

      expect(
        lightAxe.violations,
        `Light-theme accessibility violations on ${route}: ${JSON.stringify(lightAxe.violations, null, 2)}`
      ).toEqual([]);
    }

    // Keyboard skip-link & dark-theme WCAG 2.2 AA verification
    await page.goto('/lab');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Skip to main content' })).toBeFocused();

    await page.getByRole('button', { name: /Switch to dark theme/i }).click();
    for (const darkRoute of ['/', '/lab', '/policies', '/security']) {
      await page.goto(darkRoute);
      await expect(page.locator('h1')).toBeVisible();
      const darkAxe = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(
        darkAxe.violations,
        `Dark-theme accessibility violations on ${darkRoute}: ${JSON.stringify(darkAxe.violations, null, 2)}`
      ).toEqual([]);
    }

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/lab');
    await page.screenshot({
      path: path.resolve(process.cwd(), 'docs', 'screenshots', 'privacy-lab-dark-1440.png'),
      fullPage: true,
    });

    expect(errors).toEqual([]);
  });

  test('Responsive visual inspection across 360px to 1920px with zero horizontal overflow & screenshot capture', async ({
    page,
  }) => {
    const screenshotDir = path.resolve(process.cwd(), 'docs', 'screenshots');
    fs.mkdirSync(screenshotDir, { recursive: true });

    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto('/lab');
      await page.selectOption('#lab-operation', 'hybrid-estimate');
      await page.getByRole('button', { name: 'Run computation' }).click();
      await expect(page.getByText(/Reconstructed for/i)).toBeVisible();

      const hasHorizontalOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 2
      );
      expect(hasHorizontalOverflow, `Horizontal overflow detected at ${vp.name}`).toBe(false);

      if (vp.width === 390 || vp.width === 768 || vp.width === 1440) {
        await page.screenshot({
          path: path.join(screenshotDir, `privacy-lab-${vp.name}.png`),
          fullPage: true,
        });
      }
    }

    // Also capture key desktop screenshots for documentation
    await page.setViewportSize({ width: 1440, height: 900 });
    for (const [route, file] of [
      ['/', 'overview-desktop.png'],
      ['/architecture', 'architecture-desktop.png'],
      ['/policies', 'policies-desktop.png'],
      ['/security', 'security-desktop.png'],
      ['/offline', 'offline-desktop.png'],
    ] as const) {
      await page.goto(route);
      await expect(page.locator('h1')).toBeVisible();
      await page.screenshot({
        path: path.join(screenshotDir, file),
        fullPage: true,
      });
    }
  });
});

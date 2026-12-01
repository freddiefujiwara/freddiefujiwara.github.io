import { expect } from 'e2e';
import { test } from '@e2e-dev/web';

// Port of the blog portion of the Playwright staging gate
// (blog repo: e2e/staging.check.js + e2e/apps.js) to the e2e framework.
// The GAS deployment IDs are not secrets: the same /exec URLs ship in the
// public JavaScript bundles of each app.
const GAS = {
  prod: 'AKfycbydcnw4yt5K8lz8Wf0PCbG6Q9yD3jf1W2lsGucOor2KII7duJr7qevcMiwNHJTe8GZH',
  staging:
    'AKfycbxjBvowI9VBP4wIn_OpGolXW-pVZxKhigby68gGuplNGdyYPcn9GEcFYZhPzGJ9ipJK',
};
const execUrl = (id: string) => `https://script.google.com/macros/s/${id}/exec`;

test('blog staging page loads and uses the staging backend', async ({
  app,
  browser,
  screen,
}) => {
  const calledIds: string[] = [];
  await browser.route('**/macros/s/**', async (route) => {
    const m = route.request.url.match(/\/macros\/s\/([A-Za-z0-9_-]+)/);
    if (m) calledIds.push(m[1]);
    await route.continue();
  });

  await app.open('/blog/staging/');

  await expect(screen.getByText('STAGING｜')).toBeVisible();

  // blog calls its GAS backend on load (dataOnLoad), so the staging
  // deployment must show up, and the production one must never appear.
  await expect
    .poll(() => calledIds.includes(GAS.staging), { timeout: 30_000 })
    .toBe(true);
  expect(calledIds).not.toContain(GAS.prod);
});

test('blog staging backend responds as expected', async () => {
  const r = await fetch(execUrl(GAS.staging));
  const data: any = await r.json();
  // Blog staging reads are auth-gated; an anonymous call is refused with
  // this error, which proves the staging backend is alive and gated.
  expect(data.error).toBe('unauthorized');
});

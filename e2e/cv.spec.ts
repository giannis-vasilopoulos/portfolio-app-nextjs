import { expect, test } from '@playwright/test';

for (const path of ['/', '/about']) {
  test(`${path} downloads the CV from the header, the page and the footer`, async ({ page }) => {
    await page.goto(path);
    const links = page.getByRole('link', { name: /^Download CV \(PDF\)/ });
    await expect(links).toHaveCount(3);

    const downloadPromise = page.waitForEvent('download');
    await links.first().click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe('Giannis-Vasilopoulos-CV.pdf');
    expect(await download.failure()).toBeNull();
  });
}

test('cv.pdf is served as a PDF', async ({ request }) => {
  const response = await request.get('/cv.pdf');
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toBe('application/pdf');
});

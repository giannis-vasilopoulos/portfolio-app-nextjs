import { expect, test, type Download } from '@playwright/test';

const expectCv = async (download: Download): Promise<void> => {
  expect(download.suggestedFilename()).toBe('Giannis-Vasilopoulos-CV.pdf');
  expect(await download.failure()).toBeNull();
};

for (const path of ['/', '/about']) {
  for (const [index, place] of ['header', 'page', 'footer'].entries()) {
    test(`${path} downloads the CV from the ${place}`, async ({ page }) => {
      await page.goto(path);
      const triggers = page.getByRole('button', { name: /CV \(PDF\)/ });
      await expect(triggers).toHaveCount(3);
      await triggers.nth(index).click();
      const downloadPromise = page.waitForEvent('download');
      await page.getByRole('menuitem', { name: 'Download PDF' }).click();
      await expectCv(await downloadPromise);
      await expect(page.getByRole('menu')).toBeHidden();
    });
  }
}

test('the header menu opens the CV in a new tab from the keyboard', async ({ page, context }) => {
  await page.goto('/');
  // Headless Chromium has no PDF viewer and would download the file instead.
  await context.route('**/cv.pdf', (route) => route.fulfill({ body: 'cv' }));
  await page.getByRole('button', { name: /^CV \(PDF\)/ }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('menuitem', { name: 'Open in new tab' })).toBeFocused();
  const tabPromise = context.waitForEvent('page');
  await page.keyboard.press('Enter');
  await expect(await tabPromise).toHaveURL(/\/cv\.pdf$/);
  await expect(page).toHaveURL('/');
});

test('cv.pdf is served as a PDF', { tag: '@live' }, async ({ request }) => {
  const response = await request.get('/cv.pdf');
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toBe('application/pdf');
  // An attachment would download instead of opening in the tab.
  expect(response.headers()['content-disposition'] ?? '').not.toContain('attachment');
});

import { expect, test } from '@playwright/test';
import { UploadPage } from '../pages/uploadPage';

test.beforeEach(async ({ page }) => {
  await new UploadPage(page).navigate('https://the-internet.herokuapp.com/upload');
});

test('uploads a file successfully', async ({ page }) => {
  const uploadPage = new UploadPage(page);

  await uploadPage.uploadFile('sample.txt', 'Hello from Playwright');

  await expect(page.getByRole('heading', { name: 'File Uploaded!' })).toBeVisible();
  await expect(page.locator('#uploaded-files')).toHaveText('sample.txt');
});

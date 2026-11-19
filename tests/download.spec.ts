import { expect, test } from '@playwright/test';
import { DownloadPage } from '../pages/downloadPage';

test.beforeEach(async ({ page }) => {
  await new DownloadPage(page).navigate('https://the-internet.herokuapp.com/download');
});

test('downloads a file successfully', async ({ page }) => {
  const downloadPage = new DownloadPage(page);
  const download = await downloadPage.downloadFile('sample.txt');

  await expect(page.getByRole('heading', { name: 'File Downloader' })).toBeVisible();
  expect(download.suggestedFilename()).toBe('sample.txt');
  expect(await download.path()).not.toBeNull();
});

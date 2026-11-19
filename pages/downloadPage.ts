import { type Download } from '@playwright/test';
import { BasePage } from './basePage';

export class DownloadPage extends BasePage {
  async downloadFile(fileName: string): Promise<Download> {
    const downloadPromise = this.page.waitForEvent('download');
    await this.page.getByRole('link', { name: fileName, exact: true }).click();
    return downloadPromise;
  }
}

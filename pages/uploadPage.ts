import { type Page } from '@playwright/test';
import { BasePage } from './basePage';

export class UploadPage extends BasePage {
    private readonly fileInputSelector = '#file-upload';
    private readonly uploadButtonSelector = '#file-submit';

    constructor(page: Page) {
        super(page);
    }

    async uploadFile(fileName: string, content: string): Promise<void> {
        await this.page.locator(this.fileInputSelector).setInputFiles({
            name: fileName,
            mimeType: 'text/plain',
            buffer: Buffer.from(content),
        });
        await this.page.locator(this.uploadButtonSelector).click();
    }
}

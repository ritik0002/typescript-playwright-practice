import { expect, test } from '@playwright/test';
import { FormPage } from '../pages/formPage';

test.describe('Form Submission Page Tests', () => {
  test('should submit form values and display the result', async ({ page }) => {
    const formPage = new FormPage(page);

    await formPage.navigate('https://demoqa.com/text-box');
    await formPage.submitForm(
      'Ritik',
      'P',
      '123 Main Street',
      '456 Permanent Avenue'
    );

    await expect(formPage.outputSection).toContainText('Name:Ritik');
    await expect(formPage.outputSection).toContainText('LastName:P');
    await expect(formPage.outputSection).toContainText('Current Address:123 Main Street');
    await expect(formPage.outputSection).toContainText('Permanent Address:456 Permanent Avenue');
  });
});

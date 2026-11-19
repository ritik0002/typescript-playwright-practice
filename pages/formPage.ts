import { Locator, Page } from '@playwright/test';
import { BasePage } from './basePage';

export class FormPage extends BasePage {

    fullNameInput: Locator;
    emailInput: Locator;
    currentAddressInput: Locator;
    submitButton: Locator;
    outputSection: Locator;
    permanentAddressInput: Locator;
constructor(page: Page) {
    super(page);
    this.fullNameInput = page.locator('#userName');
    this.emailInput = page.locator('#userEmail');
    this.currentAddressInput = page.locator('#currentAddress');
    this.permanentAddressInput = page.locator('#permanentAddress');
    this.submitButton = page.locator('#submit');
    this.outputSection = page.locator('#output');
  }


async submitForm(fullName: string, email: string, currentAddress: string, permanentAddress: string): Promise<void> {
    await this.fullNameInput.fill(fullName);
    await this.emailInput.fill(email);
    await this.currentAddressInput.fill(currentAddress);
    await this.permanentAddressInput.fill(permanentAddress);
    await this.submitButton.click();
  } 
    

}



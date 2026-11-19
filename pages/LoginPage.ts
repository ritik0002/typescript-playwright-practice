import { Locator, Page } from 'playwright-core';
import { BasePage } from './basePage';
import users from '../test-data/users.json';
export class LoginPage extends BasePage {
    
    private readonly userNameInput:Locator;
    private readonly passwordInput:Locator;
    private readonly loginButton:Locator;


 constructor(page: Page) {
    super(page);
    this.userNameInput = page.locator('#user-name');
    this.passwordInput = page.locator('#password');
    this.loginButton = page.locator('#login-button');
  }

  async login(username: string, password: string): Promise<void> {
    await this.userNameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();

// async is for asynchronous operations, allowing the function to return a Promise. The await keyword is used to wait for the completion of asynchronous operations, such as filling input fields and clicking buttons, before proceeding to the next line of code. This ensures that the login process is completed before moving on to any subsequent actions.
//asynchronous means that the function can perform tasks that may take some time to complete (like network requests or user interactions) without blocking the execution of other code. It allows the program to continue running while waiting for these tasks to finish, improving efficiency and responsiveness.
  }



}

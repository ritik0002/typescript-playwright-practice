import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import users from '../test-data/users.json';

test.describe('Data-Driven Login Tests', () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.navigate('/');
  });



  for (const user of users['positive-case']) {
    test(`login with ${user.username}`, async ({ page }) => {
      // arrange
      await loginPage.login(user.username, user.password);

      // act/assert
      if (user.expectedResult === 'inventory') {
        await expect(page).toHaveURL(/inventory/);
      }
    });

  }

    for (const user of users['negative-case']) {
    test(`login with ${user.username}`, async ({ page }) => {
      // arrange
      await loginPage.login(user.username, user.password);

      // act/assert
      await expect(page.locator('[data-test="error"]'))
        .toHaveText(user.expectedResult);
    });

  }



});
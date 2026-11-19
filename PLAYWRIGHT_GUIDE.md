# Playwright beginner guide

## Basic test pattern

Import `test` and `expect`, then define an async test. Playwright provides a fresh
`page` (browser tab) for each test:

```ts
import { test, expect } from '@playwright/test';

test('user can sign in', async ({ page }) => {
  await page.goto('/');
  await page.getByPlaceholder('Username').fill('standard_user');
  await page.getByPlaceholder('Password').fill('secret_sauce');
  await page.getByRole('button', { name: 'Login' }).click();

  await expect(page).toHaveURL(/inventory/);
});
```

In this project, `baseURL` is set in `playwright.config.ts`, so `page.goto('/')`
opens the configured site. The `page` parameter is a Playwright **fixture**;
Playwright creates and cleans up the browser page for the test.

## Browser objects and common page methods

- `browser` is the browser process, such as Chromium.
- `context` is one isolated browser session, similar to a separate profile.
- `page` is one tab inside a context. A context can contain multiple pages.
- A `locator` describes an element on a page; it does not fetch the element
  immediately. Playwright resolves it when an action or assertion uses it.

Common `page` methods:

| Method | Purpose |
| --- | --- |
| `page.goto(url)` | Navigate to a URL |
| `page.reload()` | Reload the current page |
| `page.goBack()` / `page.goForward()` | Move through browser history |
| `page.getByRole()` / `page.getByLabel()` | Find elements by accessible role or label |
| `page.getByText()` / `page.getByPlaceholder()` | Find elements by visible text or placeholder |
| `page.getByTestId()` | Find an element by its test-id attribute |
| `page.locator(selector)` | Find elements using a CSS or other supported selector |
| `page.waitForURL()` | Wait for navigation to a matching URL |
| `page.waitForLoadState()` | Wait for a document load state |
| `page.waitForEvent()` | Wait for a browser event, such as a popup |
| `page.screenshot()` | Save a screenshot of the page |

Common locator methods:

| Method | Purpose |
| --- | --- |
| `locator.click()` | Click an element |
| `locator.fill(value)` | Replace an input's value |
| `locator.press(key)` | Press a key while focused on the element |
| `locator.check()` / `locator.uncheck()` | Set a checkbox or radio button |
| `locator.selectOption(value)` | Choose an option in a select menu |
| `locator.hover()` | Move the pointer over an element |
| `locator.textContent()` | Read the element's text content |

Actions and locator assertions automatically wait for elements to become ready.
Prefer waiting for a specific URL or visible element over using fixed delays
such as `page.waitForTimeout(3000)`.

### Multiple tabs and isolated sessions

The standard `page` fixture gives each test its own isolated page. To create
multiple tabs in one session, or compare separate sessions, use `browser` and
create contexts explicitly:

```ts
const firstContext = await browser.newContext();
const firstTab = await firstContext.newPage();
const secondTab = await firstContext.newPage();

const separateContext = await browser.newContext();
const separateSessionTab = await separateContext.newPage();

await firstContext.close();
await separateContext.close();
```

Closing a context also closes all of its tabs. See the context-isolation test in
`tests/saucedemo.spec.ts` for a complete example with cleanup in `finally`.

Use `test.describe()` to group related tests and `test.beforeEach()` for setup
that each test needs:

```ts
test.describe('login', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('shows the login form', async ({ page }) => {
    await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();
  });
});
```

### Test hooks

Hooks run setup or cleanup around tests:

| Hook | When it runs | Typical use |
| --- | --- | --- |
| `test.beforeEach()` | Before every test in a group | Open a page or prepare test state |
| `test.afterEach()` | After every test in a group | Capture diagnostics or clean up test data |
| `test.beforeAll()` | Once before tests in a worker | Start a worker-scoped helper or resource |
| `test.afterAll()` | Once after tests in a worker | Stop a worker-scoped helper or resource |

Example:

```ts
test.describe('login', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test.afterEach(async ({ page }, testInfo) => {
    if (testInfo.status !== testInfo.expectedStatus) {
      await page.screenshot({
        path: testInfo.outputPath('failure.png'),
        fullPage: true,
      });
    }
  });

  test('shows the login form', async ({ page }) => {
    await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();
  });
});
```

`page` is a per-test fixture, so use it in `beforeEach` or `afterEach`, not in
`beforeAll` or `afterAll`. Those hooks run once per worker; use worker-scoped
fixtures such as `browser` there when shared setup is truly needed. Tests may run
in parallel, so avoid sharing mutable test state between them.

## What `expect` does

`expect(actual)` starts an assertion. Many Playwright assertions automatically
retry until they pass or the configured timeout is reached. Prefer these over
checking immediately or adding fixed `waitForTimeout` delays.

Common page and locator assertions:

| Assertion | Checks |
| --- | --- |
| `await expect(locator).toBeVisible()` | Element is visible |
| `await expect(locator).toBeHidden()` | Element is hidden or absent |
| `await expect(locator).toHaveText('Cart')` | Element text matches |
| `await expect(locator).toContainText('Backpack')` | Element text contains a value |
| `await expect(locator).toHaveAttribute('type', 'password')` | Attribute value matches |
| `await expect(locator).toHaveClass(/active/)` | CSS class matches |
| `await expect(locator).toHaveValue('standard_user')` | Input value matches |
| `await expect(locator).toHaveCount(6)` | Locator matches the expected number of elements |
| `await expect(locator).toBeEnabled()` | Element can be interacted with |
| `await expect(locator).toBeChecked()` | Checkbox or radio button is checked |
| `await expect(page).toHaveTitle(/Swag Labs/)` | Browser tab title matches |
| `await expect(page).toHaveURL(/inventory/)` | Current URL matches |

These assertions can take an optional options object, for example
`await expect(locator).toBeVisible({ timeout: 10_000 })`. The project-wide
default assertion timeout is configured in `playwright.config.ts`.

Regular JavaScript checks also work with `expect`, but do not auto-retry:

```ts
expect(items.length).toBeGreaterThan(0);
```

Useful general matchers include `toBe`, `toEqual`, `toContain`,
`toBeTruthy`, `toBeGreaterThan`, and `toThrow`.
`expect.soft()` records an assertion failure but continues running the test.
`expect.poll()` repeatedly checks a callback when the condition is not a locator,
for example `await expect.poll(() => getStatus()).toBe('ready')`.

## Locators and actions

Use user-facing locators where possible:

```ts
page.getByRole('button', { name: 'Login' });
page.getByLabel('Username');
page.getByPlaceholder('Password');
page.getByText('Products', { exact: true });
```

Then interact with the returned locator:

```ts
await page.getByPlaceholder('Username').fill('standard_user');
await page.getByRole('button', { name: 'Login' }).click();
```

Other common actions include `locator.check()`, `locator.selectOption()`,
`locator.hover()`, and `locator.press()`. Actions wait for the element to be
ready before interacting with it. This project uses SauceDemo's `data-test`
attributes with `getByTestId()`.

## Page Object Model (POM)

A page object is a class that groups selectors and actions for one page. It
keeps test cases readable and avoids repeating selectors. This project uses
`SauceDemoPage` in `pages/saucedemo.page.ts`:

```ts
import { type Locator, type Page } from '@playwright/test';

class SauceDemoPage {
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;

  constructor(private readonly page: Page) {
    this.usernameInput = page.getByPlaceholder('Username');
    this.passwordInput = page.getByPlaceholder('Password');
    this.loginButton = page.getByRole('button', { name: 'Login' });
  }

  async open() {
    await this.page.goto('/');
  }

  async login(username: string, password: string) {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }
}
```

Define locators in the constructor first, then use those named locators in
actions and assertions. This keeps selectors easy to find and update. The test
then describes the user flow: `const app = new SauceDemoPage(page);` followed
by `await app.open()` and `await app.login(username, password)`.
Page-object methods should perform page actions; keep test-specific assertions
in the test so each test clearly states what behavior it verifies.

## Data-driven tests

Put related inputs in an array and loop over it to create a test per case. The
login validation tests in `tests/saucedemo.spec.ts` use this pattern. Each case
gets a separate result in the Playwright report.

Use `test.step('description', async () => { ... })` to label steps inside a
longer test in the report. It is optional; clear test names and page-object
methods are usually enough for short tests.

## Visual testing

`toHaveScreenshot()` compares the current page or locator image against a
baseline PNG. This project captures the cart page in Chromium. The baseline is
stored under `tests/saucedemo.spec.ts-snapshots/`.

When the UI change is intentional, regenerate the expected image:

```powershell
npm run test:update-snapshots -- --project=chromium
```

Review the changed PNG before keeping an updated baseline. A normal test run
compares against the existing image and reports visual differences.

## Useful Playwright CLI options

| Command | Purpose |
| --- | --- |
| `npm test` | Run all tests in all configured browsers |
| `npm run test:chromium` | Run tests in Chromium only (`--project`) |
| `npm run test:headed` | Show the browser while tests run (`--headed`) |
| `npm run test:ui` | Open Playwright's interactive test UI (`--ui`) |
| `npm run test:debug` | Run with the Playwright Inspector (`--debug`) |
| `npm run test:report` | Open the most recent HTML report |
| `npx playwright test --list` | List discovered tests without running them |
| `npx playwright test --grep "validation"` | Run tests whose titles match text (`--grep`) |
| `npx playwright test --last-failed` | Rerun tests that failed last time |
| `npx playwright test --update-snapshots` | Create or update visual baselines |

Additional CLI examples:

```powershell
# Run one test file in Chromium
npx playwright test saucedemo.spec.ts --project=chromium

# Run matching tests with the browser visible
npx playwright test --grep "validation" --headed
```

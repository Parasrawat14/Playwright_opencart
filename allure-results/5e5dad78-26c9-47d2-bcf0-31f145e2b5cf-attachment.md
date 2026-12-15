# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: web\tutorialsninja-account-smoke.spec.ts >> Tutorialsninja account smoke tests >> new customer can log in @master @smoke
- Location: tests\web\tutorialsninja-account-smoke.spec.ts:108:3

# Error details

```
Error: locator.waitFor: Target page, context or browser has been closed
Call log:
  - waiting for getByRole('heading', { name: 'Your Account Has Been Created!', exact: true }) to be visible

```

# Test source

```ts
  1  | import { Page } from "@playwright/test";
  2  | 
  3  | export class TutorialsNinjaAccountPage {
  4  |   constructor(private readonly page: Page) {}
  5  | 
  6  |   async continueAfterLogout(): Promise<void> {
  7  |     await this.page.getByRole("link", { name: "Continue", exact: true }).click();
  8  |   }
  9  | 
  10 |   async isAccountCreatedVisible(): Promise<boolean> {
  11 |     const heading = this.page.getByRole("heading", {
  12 |       name: "Your Account Has Been Created!",
  13 |       exact: true,
  14 |     });
> 15 |     await heading.waitFor({ state: "visible" });
     |                   ^ Error: locator.waitFor: Target page, context or browser has been closed
  16 |     return heading.isVisible();
  17 |   }
  18 | 
  19 |   async isAccountDashboardVisible(): Promise<boolean> {
  20 |     const heading = this.page
  21 |       .locator("#content")
  22 |       .getByRole("heading", { name: "My Account", exact: true });
  23 |     await heading.waitFor({ state: "visible" });
  24 |     return heading.isVisible();
  25 |   }
  26 | 
  27 |   async isLogoutConfirmationVisible(): Promise<boolean> {
  28 |     const heading = this.page.getByRole("heading", { name: "Account Logout", exact: true });
  29 |     await heading.waitFor({ state: "visible" });
  30 |     return heading.isVisible();
  31 |   }
  32 | }
  33 | 
```
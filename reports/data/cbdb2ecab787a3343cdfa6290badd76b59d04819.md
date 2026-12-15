# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: web\tutorialsninja-home-smoke.spec.ts >> Tutorialsninja home smoke tests >> homepage loads with title, logo, menu, and search @master @smoke
- Location: tests\web\tutorialsninja-home-smoke.spec.ts:18:3

# Error details

```
Error: page.goto: Target page, context or browser has been closed
Call log:
  - navigating to "https://tutorialsninja.com/demo/", waiting until "load"

```

# Test source

```ts
  1  | import { Page } from "@playwright/test";
  2  | 
  3  | export class TutorialsNinjaHomePage {
  4  |   constructor(private readonly page: Page) {}
  5  | 
  6  |   async open(baseUrl: string): Promise<void> {
> 7  |     const response = await this.page.goto(baseUrl);
     |                                      ^ Error: page.goto: Target page, context or browser has been closed
  8  |     if (response && !response.ok()) {
  9  |       throw new Error(`Tutorialsninja returned HTTP ${response.status()} for ${baseUrl}`);
  10 |     }
  11 |   }
  12 | 
  13 |   async openLogin(): Promise<void> {
  14 |     await this.page.getByRole("link", { name: /My Account/ }).first().click();
  15 |     await this.page.getByRole("link", { name: "Login", exact: true }).click();
  16 |   }
  17 | 
  18 |   async openRegister(): Promise<void> {
  19 |     await this.page.getByRole("link", { name: /My Account/ }).first().click();
  20 |     await this.page.getByRole("link", { name: "Register", exact: true }).click();
  21 |   }
  22 | 
  23 |   async openLogout(): Promise<void> {
  24 |     await this.page.getByRole("link", { name: /My Account/ }).first().click();
  25 |     await this.page
  26 |       .locator("#top-links")
  27 |       .getByRole("link", { name: "Logout", exact: true })
  28 |       .click();
  29 |   }
  30 | 
  31 |   async openShoppingCart(): Promise<void> {
  32 |     await this.page.getByRole("link", { name: /Shopping Cart/ }).click();
  33 |   }
  34 | 
  35 |   async isLogoVisible(): Promise<boolean> {
  36 |     return this.page.getByRole("link", { name: "Qafox.com" }).isVisible();
  37 |   }
  38 | 
  39 |   async isNavigationMenuVisible(): Promise<boolean> {
  40 |     return this.page.locator("#menu").isVisible();
  41 |   }
  42 | 
  43 |   async isSearchVisible(): Promise<boolean> {
  44 |     return this.page.getByRole("textbox", { name: "Search" }).isVisible();
  45 |   }
  46 | }
  47 | 
```
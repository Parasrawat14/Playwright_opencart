# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: web\opencart.spec.ts >> data-driven login: valid configured login @master
- Location: tests\web\opencart.spec.ts:190:3

# Error details

```
Error: locator.fill: Target page, context or browser has been closed
Call log:
  - waiting for locator('#input-email')

```

# Test source

```ts
  1  | import { Page } from "@playwright/test";
  2  | 
  3  | export class LoginPage {
  4  |   constructor(private page: Page) {}
  5  | 
  6  |   async open(baseUrl: string): Promise<void> {
  7  |     await this.page.goto(`${baseUrl}index.php?route=account/login`);
  8  |   }
  9  | 
  10 |   async login(email: string, password: string): Promise<void> {
> 11 |     await this.page.locator("#input-email").fill(email);
     |                                             ^ Error: locator.fill: Target page, context or browser has been closed
  12 |     await this.page.locator("#input-password").fill(password);
  13 |     await this.page.locator("input[type='submit'][value='Login']").click();
  14 |   }
  15 | 
  16 |   async logout(baseUrl: string): Promise<void> {
  17 |     await this.page.goto(`${baseUrl}index.php?route=account/logout`);
  18 |   }
  19 | }
  20 | 
```
# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: web\opencart.spec.ts >> OpenCart web flows >> product search @master
- Location: tests\web\opencart.spec.ts:83:3

# Error details

```
Error: locator.fill: Target page, context or browser has been closed
Call log:
  - waiting for locator('input[name=\'search\']').first()

```

# Test source

```ts
  1  | import { Page } from "@playwright/test";
  2  | 
  3  | export class SearchPage {
  4  |   constructor(private page: Page) {}
  5  | 
  6  |   async search(productName: string): Promise<void> {
> 7  |     await this.page.locator("input[name='search']").first().fill(productName);
     |                                                             ^ Error: locator.fill: Target page, context or browser has been closed
  8  |     await this.page.locator("button").filter({ has: this.page.locator("i.fa-search") }).first().click();
  9  |   }
  10 | }
  11 | 
```
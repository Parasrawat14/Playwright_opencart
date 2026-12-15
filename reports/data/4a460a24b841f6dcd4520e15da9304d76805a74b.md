# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: web\tutorialsninja-account-smoke.spec.ts >> Tutorialsninja account smoke tests >> new customer can log in @master @smoke
- Location: tests\web\tutorialsninja-account-smoke.spec.ts:108:3

# Error details

```
Error: locator.fill: Target page, context or browser has been closed
Call log:
  - waiting for getByPlaceholder('First Name')

```

# Test source

```ts
  1  | import { Page } from "@playwright/test";
  2  | 
  3  | export type TutorialsNinjaCustomer = {
  4  |   firstName: string;
  5  |   lastName: string;
  6  |   email: string;
  7  |   telephone: string;
  8  |   password: string;
  9  | };
  10 | 
  11 | export class TutorialsNinjaRegistrationPage {
  12 |   constructor(private readonly page: Page) {}
  13 | 
  14 |   async fillCustomer(customer: TutorialsNinjaCustomer): Promise<void> {
> 15 |     await this.page.getByPlaceholder("First Name").fill(customer.firstName);
     |                                                    ^ Error: locator.fill: Target page, context or browser has been closed
  16 |     await this.page.getByPlaceholder("Last Name").fill(customer.lastName);
  17 |     await this.page.getByPlaceholder("E-Mail").fill(customer.email);
  18 |     await this.page.getByPlaceholder("Telephone").fill(customer.telephone);
  19 |     await this.page.getByPlaceholder("Password", { exact: true }).fill(customer.password);
  20 |     await this.page.getByPlaceholder("Password Confirm").fill(customer.password);
  21 |   }
  22 | 
  23 |   async acceptPrivacyPolicy(): Promise<void> {
  24 |     await this.page.locator("input[name='agree']").check();
  25 |   }
  26 | 
  27 |   async submit(): Promise<void> {
  28 |     await this.page.getByRole("button", { name: "Continue", exact: true }).click();
  29 |   }
  30 | 
  31 |   async isRegistrationHeadingVisible(): Promise<boolean> {
  32 |     const heading = this.page
  33 |       .locator("#content")
  34 |       .getByRole("heading", { name: "Register Account", exact: true });
  35 |     await heading.waitFor({ state: "visible" });
  36 |     return heading.isVisible();
  37 |   }
  38 | 
  39 |   async isValidationMessageVisible(message: string): Promise<boolean> {
  40 |     const validationMessage = this.page.getByText(message, { exact: true });
  41 |     await validationMessage.waitFor({ state: "visible" });
  42 |     return validationMessage.isVisible();
  43 |   }
  44 | }
  45 | 
```
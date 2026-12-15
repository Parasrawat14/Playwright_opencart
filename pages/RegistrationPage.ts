import { Page } from "@playwright/test";

export class RegistrationPage {
  constructor(private page: Page) {}

  async fillCustomer(details: {
    firstName: string;
    lastName: string;
    email: string;
    telephone: string;
    password: string;
  }): Promise<void> {
    await this.page.locator("#input-firstname").fill(details.firstName);
    await this.page.locator("#input-lastname").fill(details.lastName);
    await this.page.locator("#input-email").fill(details.email);
    await this.page.locator("#input-telephone").fill(details.telephone);
    await this.page.locator("#input-password").fill(details.password);
    await this.page.locator("#input-confirm").fill(details.password);
  }

  async acceptPrivacyPolicy(): Promise<void> {
    await this.page.locator("input[name='agree']").check();
  }

  async submit(): Promise<void> {
    await this.page.getByRole("button", { name: "Continue" }).click();
  }
}

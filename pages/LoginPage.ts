import { Page } from "@playwright/test";

export class LoginPage {
  constructor(private page: Page) {}

  async open(baseUrl: string): Promise<void> {
    const response = await this.page.goto(`${baseUrl}index.php?route=account/login`);
    if (response && !response.ok()) {
      throw new Error(`OpenCart returned HTTP ${response.status()} for the login page`);
    }
  }

  async login(email: string, password: string): Promise<void> {
    await this.page.locator("#input-email").fill(email);
    await this.page.locator("#input-password").fill(password);
    await this.page.locator("input[type='submit'][value='Login']").click();
  }

  async logout(baseUrl: string): Promise<void> {
    await this.page.goto(`${baseUrl}index.php?route=account/logout`);
  }
}

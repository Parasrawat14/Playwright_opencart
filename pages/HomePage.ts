import { Page } from "@playwright/test";

export class HomePage {
  constructor(private page: Page) {}

  async open(baseUrl: string): Promise<void> {
    const response = await this.page.goto(baseUrl);
    if (response && !response.ok()) {
      throw new Error(`OpenCart returned HTTP ${response.status()} for ${baseUrl}`);
    }
  }

  async openRegister(): Promise<void> {
    await this.page.getByRole("link", { name: "My Account" }).first().click();
    await this.page.getByRole("link", { name: "Register" }).click();
  }

  async openLogin(): Promise<void> {
    await this.page.getByRole("link", { name: "My Account" }).first().click();
    await this.page.getByRole("link", { name: "Login" }).click();
  }

  async openLogout(): Promise<void> {
    await this.page.getByRole("link", { name: "My Account" }).first().click();
    await this.page.getByRole("link", { name: "Logout" }).click();
  }
}

import { Page } from "@playwright/test";

export class TutorialsNinjaHomePage {
  constructor(private readonly page: Page) {}

  async open(baseUrl: string): Promise<void> {
    const response = await this.page.goto(baseUrl);
    if (response && !response.ok()) {
      throw new Error(`Tutorialsninja returned HTTP ${response.status()} for ${baseUrl}`);
    }
  }

  async openLogin(): Promise<void> {
    await this.page.getByRole("link", { name: /My Account/ }).first().click();
    await this.page.getByRole("link", { name: "Login", exact: true }).click();
  }

  async openRegister(): Promise<void> {
    await this.page.getByRole("link", { name: /My Account/ }).first().click();
    await this.page.getByRole("link", { name: "Register", exact: true }).click();
  }

  async openLogout(): Promise<void> {
    await this.page.getByRole("link", { name: /My Account/ }).first().click();
    await this.page
      .locator("#top-links")
      .getByRole("link", { name: "Logout", exact: true })
      .click();
  }

  async openShoppingCart(): Promise<void> {
    await this.page.getByRole("link", { name: /Shopping Cart/ }).click();
  }

  async isLogoVisible(): Promise<boolean> {
    return this.page.getByRole("link", { name: "Qafox.com" }).isVisible();
  }

  async isNavigationMenuVisible(): Promise<boolean> {
    return this.page.locator("#menu").isVisible();
  }

  async isSearchVisible(): Promise<boolean> {
    return this.page.getByRole("textbox", { name: "Search" }).isVisible();
  }
}

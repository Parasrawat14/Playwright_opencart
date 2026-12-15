import { Page } from "@playwright/test";

export class TutorialsNinjaLoginPage {
  constructor(private readonly page: Page) {}

  async login(email: string, password: string): Promise<void> {
    await this.page.getByRole("textbox", { name: "E-Mail Address" }).fill(email);
    await this.page.getByRole("textbox", { name: "Password" }).fill(password);
    await this.page.getByRole("button", { name: "Login", exact: true }).click();
  }

  async isLoginHeadingVisible(): Promise<boolean> {
    return this.page.getByRole("heading", { name: "Returning Customer" }).isVisible();
  }
}

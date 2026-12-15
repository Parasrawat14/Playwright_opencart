import { Page } from "@playwright/test";

export class TutorialsNinjaAccountPage {
  constructor(private readonly page: Page) {}

  async continueAfterLogout(): Promise<void> {
    await this.page.getByRole("link", { name: "Continue", exact: true }).click();
  }

  async isAccountCreatedVisible(): Promise<boolean> {
    const heading = this.page.getByRole("heading", {
      name: "Your Account Has Been Created!",
      exact: true,
    });
    await heading.waitFor({ state: "visible" });
    return heading.isVisible();
  }

  async isAccountDashboardVisible(): Promise<boolean> {
    const heading = this.page
      .locator("#content")
      .getByRole("heading", { name: "My Account", exact: true });
    await heading.waitFor({ state: "visible" });
    return heading.isVisible();
  }

  async isLogoutConfirmationVisible(): Promise<boolean> {
    const heading = this.page.getByRole("heading", { name: "Account Logout", exact: true });
    await heading.waitFor({ state: "visible" });
    return heading.isVisible();
  }
}

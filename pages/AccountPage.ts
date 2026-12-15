import { expect, Page } from "@playwright/test";

export class AccountPage {
  constructor(private page: Page) {}

  async expectAccountDashboard(): Promise<void> {
    await expect(this.page).toHaveURL(/route=account\/account/);
    await expect(this.page.getByRole("heading", { name: "My Account" })).toBeVisible();
  }

  async expectCreated(): Promise<void> {
    await expect(this.page.getByRole("heading", { name: "Your Account Has Been Created!" })).toBeVisible();
  }

  async expectLogoutConfirmation(): Promise<void> {
    await expect(this.page.getByRole("heading", { name: "Account Logout" })).toBeVisible();
  }

  async continueAfterLogout(): Promise<void> {
    await this.page.getByRole("link", { name: "Continue" }).click();
  }
}

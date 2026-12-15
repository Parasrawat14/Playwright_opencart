import { expect, Page } from "@playwright/test";

export class ProductPage {
  constructor(private page: Page) {}

  async openProduct(productName: string): Promise<void> {
    await this.page.getByRole("link", { name: productName, exact: true }).click();
  }

  async setQuantity(quantity: string): Promise<void> {
    await this.page.locator("#input-quantity").fill(quantity);
  }

  async addToCart(): Promise<void> {
    await this.page.locator("#button-cart").click();
  }

  async expectAddedToCart(productName: string): Promise<void> {
    await expect(this.page.locator(".alert-success")).toContainText(
      `Success: You have added ${productName}`
    );
  }
}

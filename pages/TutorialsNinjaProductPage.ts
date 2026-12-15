import { Locator, Page } from "@playwright/test";

export class TutorialsNinjaProductPage {
  constructor(private readonly page: Page) {}

  async setQuantity(quantity: string): Promise<void> {
    await this.page.getByRole("textbox", { name: "Qty" }).fill(quantity);
  }

  async addToCart(): Promise<void> {
    await this.page.getByRole("button", { name: "Add to Cart", exact: true }).click();
  }

  async getProductName(): Promise<string> {
    return (await this.page.locator("#content h1").innerText()).trim();
  }

  async getPrice(): Promise<string> {
    const price = this.page
      .locator("#content h2")
      .filter({ hasText: /^\$\d+(?:\.\d{2})?$/ })
      .first();
    await price.waitFor({ state: "visible" });
    return (await price.innerText()).trim();
  }

  async isProductDetailsVisible(): Promise<boolean> {
    const heading = this.page.locator("#content h1");
    await heading.waitFor({ state: "visible" });
    return heading.isVisible();
  }

  getAddedToCartMessage(): Locator {
    return this.page.locator(".alert-success");
  }
}

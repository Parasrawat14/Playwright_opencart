import { Locator, Page } from "@playwright/test";

export class TutorialsNinjaSearchPage {
  constructor(private readonly page: Page) {}

  async search(productName: string): Promise<void> {
    await this.page.getByRole("textbox", { name: "Search" }).fill(productName);
    await this.page.locator("#search button").click();
  }

  private productLink(productName: string): Locator {
    return this.page
      .locator(".product-thumb .caption h4 a")
      .filter({ hasText: productName });
  }

  async isSearchResultVisible(productName: string): Promise<boolean> {
    return this.productLink(productName).isVisible();
  }

  async openProduct(productName: string): Promise<void> {
    await this.productLink(productName).click();
  }
}

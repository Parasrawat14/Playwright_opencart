import { Page } from "@playwright/test";

export class SearchPage {
  constructor(private page: Page) {}

  async search(productName: string): Promise<void> {
    await this.page.locator("input[name='search']").first().fill(productName);
    await this.page.locator("button").filter({ has: this.page.locator("i.fa-search") }).first().click();
  }
}

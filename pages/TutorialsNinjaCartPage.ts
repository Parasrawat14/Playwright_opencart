import { Locator, Page } from "@playwright/test";

export class TutorialsNinjaCartPage {
  constructor(private readonly page: Page) {}

  async isCartHeadingVisible(): Promise<boolean> {
    const heading = this.page
      .locator("#content")
      .getByRole("heading", { name: /Shopping Cart/ });
    await heading.waitFor({ state: "visible" });
    return heading.isVisible();
  }

  private productRow(productName: string): Locator {
    return this.page.locator("#content table.table tbody tr").filter({ hasText: productName });
  }

  async isProductVisible(productName: string): Promise<boolean> {
    const row = this.productRow(productName);
    await row.waitFor({ state: "visible" });
    return row.isVisible();
  }

  async getQuantity(productName: string): Promise<string> {
    return this.productRow(productName).locator("input[type='text']").inputValue();
  }

  async getUnitPrice(productName: string): Promise<string> {
    return (await this.productRow(productName).locator("td").nth(4).innerText()).trim();
  }

  async getLineTotal(productName: string): Promise<string> {
    return (await this.productRow(productName).locator("td").nth(5).innerText()).trim();
  }

  async getCartTotal(): Promise<string> {
    const totalRow = this.page
      .locator("#content table.table-bordered tbody tr")
      .filter({ hasText: "Total:" })
      .last();
    return (await totalRow.locator("td").last().innerText()).trim();
  }
}

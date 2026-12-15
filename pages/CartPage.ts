import { expect, Page } from "@playwright/test";

export class CartPage {
  constructor(private page: Page) {}

  async open(): Promise<void> {
    await this.page.locator("#cart").click();
    await this.page.getByRole("link", { name: "View Cart" }).click();
  }

  async expectProduct(productName: string, quantity: string): Promise<void> {
    const row = this.page.locator("table.table tbody tr").filter({ hasText: productName });
    await expect(row).toBeVisible();
    await expect(row.locator("input[name^='quantity']")).toHaveValue(quantity);
  }

  async expectPrice(productName: string, unitPrice: string): Promise<void> {
    const row = this.page.locator("table.table tbody tr").filter({ hasText: productName });
    await expect(row).toBeVisible();
    await expect(row.locator("td").nth(4)).toContainText(unitPrice);
  }

  async expectLineTotal(productName: string, lineTotal: string): Promise<void> {
    const row = this.page.locator("table.table tbody tr").filter({ hasText: productName });
    await expect(row).toBeVisible();
    await expect(row.locator("td").nth(5)).toContainText(lineTotal);
  }

  async expectCartTotal(expectedTotal: string): Promise<void> {
    const totalRow = this.page
      .locator("table.table.table-bordered tbody tr")
      .filter({ hasText: "Total:" })
      .filter({ hasNotText: "Sub-Total:" })
      .last();
    await expect(totalRow).toBeVisible();
    await expect(totalRow.locator("td").last()).toContainText(expectedTotal);
  }
}

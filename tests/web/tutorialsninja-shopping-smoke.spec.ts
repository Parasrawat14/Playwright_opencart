import "dotenv/config";
import path from "path";
import { expect, test } from "../../fixtures/tutorialsNinjaFixture";
import { DataProvider } from "../../utils/DataReader";

type SmokeData = {
  productName: string;
  quantity: string;
};

const BASE_URL =
  process.env.TUTORIALSNINJA_WEB_APP_URL ?? "https://tutorialsninja.com/demo/";
const smokeData: SmokeData = DataProvider.readJson(
  path.join(process.cwd(), "testdata", "tutorialsninja_smoke.json")
);

test.describe("Tutorialsninja shopping smoke tests", () => {
  test("product details, add to cart, and cart totals @master @smoke", async ({
    page,
    tutorialsNinjaHomePage,
    tutorialsNinjaSearchPage,
    tutorialsNinjaProductPage,
    tutorialsNinjaCartPage,
  }) => {
    await test.step("Search for and open the product", async () => {
      await tutorialsNinjaHomePage.open(BASE_URL);
      await tutorialsNinjaSearchPage.search(smokeData.productName);
      await tutorialsNinjaSearchPage.openProduct(smokeData.productName);
      await expect(page).toHaveURL(/route=product\/product/);
      expect(await tutorialsNinjaProductPage.isProductDetailsVisible()).toBe(true);
    });

    const productName = await tutorialsNinjaProductPage.getProductName();
    const productPrice = await tutorialsNinjaProductPage.getPrice();
    expect(productName).toBe(smokeData.productName);
    expect(productPrice).toMatch(/^\$\d+(?:\.\d{2})?$/);

    await test.step("Add the product and verify the cart", async () => {
      await tutorialsNinjaProductPage.setQuantity(smokeData.quantity);
      await tutorialsNinjaProductPage.addToCart();
      await expect(tutorialsNinjaProductPage.getAddedToCartMessage()).toContainText(
        `Success: You have added ${productName}`
      );

      await tutorialsNinjaHomePage.openShoppingCart();
      await expect(page).toHaveURL(/route=checkout\/cart/);
      expect(await tutorialsNinjaCartPage.isCartHeadingVisible()).toBe(true);
      expect(await tutorialsNinjaCartPage.isProductVisible(productName)).toBe(true);
      expect(await tutorialsNinjaCartPage.getQuantity(productName)).toBe(smokeData.quantity);
      expect(await tutorialsNinjaCartPage.getUnitPrice(productName)).toBe(productPrice);
      expect(await tutorialsNinjaCartPage.getLineTotal(productName)).toBe(productPrice);
      expect(await tutorialsNinjaCartPage.getCartTotal()).toBe(productPrice);
    });
  });
});

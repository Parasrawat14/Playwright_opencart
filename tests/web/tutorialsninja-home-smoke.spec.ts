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

test.describe("Tutorialsninja home smoke tests", () => {
  test("homepage loads with title, logo, menu, and search @master @smoke", async ({
    page,
    tutorialsNinjaHomePage,
  }) => {
    await tutorialsNinjaHomePage.open(BASE_URL);

    await expect(page).toHaveURL(BASE_URL);
    await expect(page).toHaveTitle("Your Store");
    expect(await tutorialsNinjaHomePage.isLogoVisible()).toBe(true);
    expect(await tutorialsNinjaHomePage.isNavigationMenuVisible()).toBe(true);
    expect(await tutorialsNinjaHomePage.isSearchVisible()).toBe(true);
  });

  test("product search returns the configured product @master @smoke", async ({
    page,
    tutorialsNinjaHomePage,
    tutorialsNinjaSearchPage,
  }) => {
    await tutorialsNinjaHomePage.open(BASE_URL);
    await tutorialsNinjaSearchPage.search(smokeData.productName);

    await expect(page).toHaveURL(/route=product\/search/);
    await expect(
      page.getByRole("heading", { name: `Search - ${smokeData.productName}` })
    ).toBeVisible();
    expect(
      await tutorialsNinjaSearchPage.isSearchResultVisible(smokeData.productName)
    ).toBe(true);
  });
});

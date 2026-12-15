import "dotenv/config";
import fs from "fs";
import path from "path";
import { test, expect } from "../../fixtures/testFixture";
import { RandomDataUtil } from "../../utils/dataGenerator";

const baseUrl = process.env.WEB_APP_URL ?? "http://localhost/opencart/upload/";
const productName = process.env.PRODUCT_NAME ?? "MacBook";
const quantity = process.env.PRODUCT_QUANTITY ?? "1";
const loginEmail = process.env.APP_EMAIL ?? "pavanol@xyz.com";
const loginPassword = process.env.APP_PASSWORD ?? "test@123";

type LoginData = {
  testName: string;
  email: string;
  password: string;
  expected: "success" | "failure";
};

const loginData: LoginData[] = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), "testdata", "opencart_logindata.json"), "utf8")
) as LoginData[];

test.describe("OpenCart web flows", () => {
  test("customer registration @master", async ({
    page,
    homePage,
    registrationPage,
    accountPage,
  }) => {
    const password = RandomDataUtil.getPassword(12);
    const email = RandomDataUtil.getUniqueEmail();

    await homePage.open(baseUrl);
    await homePage.openRegister();
    await expect(page).toHaveURL(/route=account\/register/);
    await expect(page.getByRole("heading", { name: "Register Account" })).toBeVisible();

    await registrationPage.fillCustomer({
      firstName: RandomDataUtil.getFirstName(),
      lastName: RandomDataUtil.getLastName(),
      email,
      telephone: RandomDataUtil.getPhoneNumber(),
      password,
    });
    await registrationPage.acceptPrivacyPolicy();
    await registrationPage.submit();

    await accountPage.expectCreated();
  });

  test("valid login @master", async ({ homePage, loginPage, accountPage }) => {
    await homePage.open(baseUrl);
    await homePage.openLogin();
    await loginPage.login(loginEmail, loginPassword);
    await accountPage.expectAccountDashboard();
  });

  test("invalid login @master", async ({ page, homePage, loginPage }) => {
    await homePage.open(baseUrl);
    await homePage.openLogin();
    await loginPage.login("invalid@example.com", "invalid-password");

    await expect(page.locator(".alert-danger")).toContainText(
      "Warning: No match for E-Mail Address and/or Password."
    );
  });

  test("logout @master", async ({ page, homePage, loginPage, accountPage }) => {
    await homePage.open(baseUrl);
    await homePage.openLogin();
    await loginPage.login(loginEmail, loginPassword);
    await accountPage.expectAccountDashboard();

    await homePage.openLogout();
    await accountPage.expectLogoutConfirmation();
    await accountPage.continueAfterLogout();

    await expect(page).toHaveURL(baseUrl);
    await expect(page.getByRole("link", { name: "My Account" }).first()).toBeVisible();
  });

  test("product search @master", async ({ page, homePage, searchPage }) => {
    await homePage.open(baseUrl);
    await searchPage.search(productName);

    await expect(page).toHaveURL(/route=product\/search/);
    await expect(page.getByRole("heading", { name: "Search - " + productName })).toBeVisible();
    await expect(page.locator(".product-layout").filter({ hasText: productName }).first()).toBeVisible();
  });

  test("add product to cart @master", async ({
    page,
    homePage,
    searchPage,
    productPage,
    cartPage,
  }) => {
    await homePage.open(baseUrl);
    await searchPage.search(productName);
    await productPage.openProduct(productName);
    await expect(page.locator("#content h1")).toContainText(productName);

    await productPage.setQuantity(quantity);
    await productPage.addToCart();
    await productPage.expectAddedToCart(productName);

    await cartPage.open();
    await cartPage.expectProduct(productName, quantity);
  });

  test("complete shopping journey @master", async ({
    page,
    homePage,
    registrationPage,
    accountPage,
    loginPage,
    searchPage,
    productPage,
    cartPage,
  }) => {
    const password = RandomDataUtil.getPassword(12);
    const email = RandomDataUtil.getUniqueEmail();
    const unitPrice = process.env.PRODUCT_UNIT_PRICE ?? "$602.00";
    const expectedTotal = process.env.TOTAL_PRICE ?? "$602.00";
    const pageErrors: string[] = [];
    page.on("pageerror", (error) => {
      pageErrors.push(error.message);
    });

    await test.step("1) Open the application and register a unique customer", async () => {
      await homePage.open(baseUrl);
      await homePage.openRegister();
      await expect(page).toHaveURL(/route=account\/register/);
      await registrationPage.fillCustomer({
        firstName: RandomDataUtil.getFirstName(),
        lastName: RandomDataUtil.getLastName(),
        email,
        telephone: RandomDataUtil.getPhoneNumber(),
        password,
      });
      await registrationPage.acceptPrivacyPolicy();
      await registrationPage.submit();
      await accountPage.expectCreated();
    });

    await test.step("2) Log out after successful registration", async () => {
      await homePage.openLogout();
      await accountPage.expectLogoutConfirmation();
      await accountPage.continueAfterLogout();
    });

    await test.step("3) Log in with the newly created credentials", async () => {
      await homePage.openLogin();
      await loginPage.login(email, password);
      await accountPage.expectAccountDashboard();
    });

    await test.step("4) Search for and open the known product", async () => {
      await homePage.open(baseUrl);
      await searchPage.search(productName);
      await expect(page).toHaveURL(/route=product\/search/);
      await productPage.openProduct(productName);
      await expect(page.locator("#content h1")).toContainText(productName);
    });

    await test.step("5) Set the quantity and add the product to the cart", async () => {
      await productPage.setQuantity(quantity);
      await productPage.addToCart();
      await productPage.expectAddedToCart(productName);
    });

    await test.step("6) Verify the cart product, quantity, unit price, and total", async () => {
      await cartPage.open();
      await cartPage.expectProduct(productName, quantity);
      await cartPage.expectPrice(productName, unitPrice);
      await cartPage.expectLineTotal(productName, expectedTotal);
      await cartPage.expectCartTotal(expectedTotal);
    });

    await test.step("7) Verify the complete journey without browser errors", async () => {
      expect(pageErrors).toEqual([]);
    });

    console.log("E2E shopping journey completed successfully.");
  });
});

for (const data of loginData) {
  test(`data-driven login: ${data.testName} @master`, async ({
    page,
    loginPage,
    accountPage,
  }) => {
    await loginPage.open(baseUrl);
    await loginPage.login(data.email, data.password);

    if (data.expected === "success") {
      await accountPage.expectAccountDashboard();
    } else {
      await expect(page.locator("body")).toContainText(/Warning|Warning:|E-Mail/i);
      await expect(page).not.toHaveURL(/route=account\/account/);
    }
  });
}

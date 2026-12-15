import { test as base } from "@playwright/test";
import { AccountPage } from "../pages/AccountPage";
import { CartPage } from "../pages/CartPage";
import { HomePage } from "../pages/HomePage";
import { LoginPage } from "../pages/LoginPage";
import { ProductPage } from "../pages/ProductPage";
import { RegistrationPage } from "../pages/RegistrationPage";
import { SearchPage } from "../pages/SearchPage";

type OpenCartFixtures = {
  homePage: HomePage;
  registrationPage: RegistrationPage;
  loginPage: LoginPage;
  accountPage: AccountPage;
  searchPage: SearchPage;
  productPage: ProductPage;
  cartPage: CartPage;
};

export const test = base.extend<OpenCartFixtures>({
  homePage: async ({ page }, use) => use(new HomePage(page)),
  registrationPage: async ({ page }, use) => use(new RegistrationPage(page)),
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  accountPage: async ({ page }, use) => use(new AccountPage(page)),
  searchPage: async ({ page }, use) => use(new SearchPage(page)),
  productPage: async ({ page }, use) => use(new ProductPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
});

export { expect } from "@playwright/test";

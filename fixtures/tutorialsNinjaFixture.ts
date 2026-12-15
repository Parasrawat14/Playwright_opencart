import { test as base } from "@playwright/test";
import { TutorialsNinjaAccountPage } from "../pages/TutorialsNinjaAccountPage";
import { TutorialsNinjaCartPage } from "../pages/TutorialsNinjaCartPage";
import { TutorialsNinjaHomePage } from "../pages/TutorialsNinjaHomePage";
import { TutorialsNinjaLoginPage } from "../pages/TutorialsNinjaLoginPage";
import { TutorialsNinjaProductPage } from "../pages/TutorialsNinjaProductPage";
import { TutorialsNinjaRegistrationPage } from "../pages/TutorialsNinjaRegistrationPage";
import { TutorialsNinjaSearchPage } from "../pages/TutorialsNinjaSearchPage";

type TutorialsNinjaFixtures = {
  tutorialsNinjaAccountPage: TutorialsNinjaAccountPage;
  tutorialsNinjaCartPage: TutorialsNinjaCartPage;
  tutorialsNinjaHomePage: TutorialsNinjaHomePage;
  tutorialsNinjaLoginPage: TutorialsNinjaLoginPage;
  tutorialsNinjaProductPage: TutorialsNinjaProductPage;
  tutorialsNinjaRegistrationPage: TutorialsNinjaRegistrationPage;
  tutorialsNinjaSearchPage: TutorialsNinjaSearchPage;
};

export const test = base.extend<TutorialsNinjaFixtures>({
  tutorialsNinjaAccountPage: async ({ page }, use) =>
    use(new TutorialsNinjaAccountPage(page)),
  tutorialsNinjaCartPage: async ({ page }, use) => use(new TutorialsNinjaCartPage(page)),
  tutorialsNinjaHomePage: async ({ page }, use) => use(new TutorialsNinjaHomePage(page)),
  tutorialsNinjaLoginPage: async ({ page }, use) => use(new TutorialsNinjaLoginPage(page)),
  tutorialsNinjaProductPage: async ({ page }, use) => use(new TutorialsNinjaProductPage(page)),
  tutorialsNinjaRegistrationPage: async ({ page }, use) =>
    use(new TutorialsNinjaRegistrationPage(page)),
  tutorialsNinjaSearchPage: async ({ page }, use) => use(new TutorialsNinjaSearchPage(page)),
});

export { expect } from "@playwright/test";

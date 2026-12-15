import "dotenv/config";
import { faker } from "@faker-js/faker";
import { Page } from "@playwright/test";
import { expect, test } from "../../fixtures/tutorialsNinjaFixture";
import { RandomDataUtil } from "../../utils/dataGenerator";
import type { TutorialsNinjaCustomer } from "../../pages/TutorialsNinjaRegistrationPage";

const BASE_URL =
  process.env.TUTORIALSNINJA_WEB_APP_URL ?? "https://tutorialsninja.com/demo/";

async function registerUniqueCustomer(
  page: Page,
  registrationPage: {
    fillCustomer: (customer: TutorialsNinjaCustomer) => Promise<void>;
    acceptPrivacyPolicy: () => Promise<void>;
    submit: () => Promise<void>;
  },
  accountPage: { isAccountCreatedVisible: () => Promise<boolean> },
  homePage: { openRegister: () => Promise<void> }
): Promise<TutorialsNinjaCustomer> {
  const customer: TutorialsNinjaCustomer = {
    firstName: RandomDataUtil.getFirstName(),
    lastName: RandomDataUtil.getLastName(),
    email: RandomDataUtil.getUniqueEmail(),
    telephone: faker.string.numeric(10),
    password: RandomDataUtil.getPassword(12),
  };

  await homePage.openRegister();
  await expect(page).toHaveURL(/route=account\/register/);
  await registrationPage.fillCustomer(customer);
  await registrationPage.acceptPrivacyPolicy();
  await registrationPage.submit();
  expect(await accountPage.isAccountCreatedVisible()).toBe(true);

  return customer;
}

test.describe("Tutorialsninja account smoke tests", () => {
  test("login page opens @master @smoke", async ({
    page,
    tutorialsNinjaHomePage,
    tutorialsNinjaLoginPage,
  }) => {
    await tutorialsNinjaHomePage.open(BASE_URL);
    await tutorialsNinjaHomePage.openLogin();

    await expect(page).toHaveURL(/route=account\/login/);
    expect(await tutorialsNinjaLoginPage.isLoginHeadingVisible()).toBe(true);
  });

  test("invalid login displays the authentication warning @master @smoke", async ({
    page,
    tutorialsNinjaHomePage,
    tutorialsNinjaLoginPage,
  }) => {
    await tutorialsNinjaHomePage.open(BASE_URL);
    await tutorialsNinjaHomePage.openLogin();
    await tutorialsNinjaLoginPage.login("invalid-smoke@example.com", "invalid-password");

    await expect(page.locator(".alert-danger")).toContainText(
      "Warning: No match for E-Mail Address and/or Password."
    );
  });

  test("registration page reports missing required fields @master @smoke", async ({
    page,
    tutorialsNinjaHomePage,
    tutorialsNinjaRegistrationPage,
  }) => {
    await tutorialsNinjaHomePage.open(BASE_URL);
    await tutorialsNinjaHomePage.openRegister();

    await expect(page).toHaveURL(/route=account\/register/);
    expect(await tutorialsNinjaRegistrationPage.isRegistrationHeadingVisible()).toBe(true);
    await tutorialsNinjaRegistrationPage.submit();

    expect(
      await tutorialsNinjaRegistrationPage.isValidationMessageVisible(
        "First Name must be between 1 and 32 characters!"
      )
    ).toBe(true);
    expect(
      await tutorialsNinjaRegistrationPage.isValidationMessageVisible(
        "E-Mail Address does not appear to be valid!"
      )
    ).toBe(true);
    await expect(page.locator(".alert-danger")).toContainText(
      "Warning: You must agree to the Privacy Policy!"
    );
  });

  test("valid registration creates a customer @master @smoke", async ({
    page,
    tutorialsNinjaHomePage,
    tutorialsNinjaRegistrationPage,
    tutorialsNinjaAccountPage,
  }) => {
    await tutorialsNinjaHomePage.open(BASE_URL);
    await registerUniqueCustomer(
      page,
      tutorialsNinjaRegistrationPage,
      tutorialsNinjaAccountPage,
      tutorialsNinjaHomePage
    );
  });

  test("new customer can log in @master @smoke", async ({
    page,
    tutorialsNinjaHomePage,
    tutorialsNinjaRegistrationPage,
    tutorialsNinjaAccountPage,
    tutorialsNinjaLoginPage,
  }) => {
    await tutorialsNinjaHomePage.open(BASE_URL);
    const customer = await registerUniqueCustomer(
      page,
      tutorialsNinjaRegistrationPage,
      tutorialsNinjaAccountPage,
      tutorialsNinjaHomePage
    );

    await tutorialsNinjaHomePage.openLogout();
    expect(await tutorialsNinjaAccountPage.isLogoutConfirmationVisible()).toBe(true);
    await tutorialsNinjaAccountPage.continueAfterLogout();

    await tutorialsNinjaHomePage.openLogin();
    await tutorialsNinjaLoginPage.login(customer.email, customer.password);
    expect(await tutorialsNinjaAccountPage.isAccountDashboardVisible()).toBe(true);
  });
});




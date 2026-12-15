import { Page } from "@playwright/test";

export type TutorialsNinjaCustomer = {
  firstName: string;
  lastName: string;
  email: string;
  telephone: string;
  password: string;
};

export class TutorialsNinjaRegistrationPage {
  constructor(private readonly page: Page) {}

  async fillCustomer(customer: TutorialsNinjaCustomer): Promise<void> {
    await this.page.getByPlaceholder("First Name").fill(customer.firstName);
    await this.page.getByPlaceholder("Last Name").fill(customer.lastName);
    await this.page.getByPlaceholder("E-Mail").fill(customer.email);
    await this.page.getByPlaceholder("Telephone").fill(customer.telephone);
    await this.page.getByPlaceholder("Password", { exact: true }).fill(customer.password);
    await this.page.getByPlaceholder("Password Confirm").fill(customer.password);
  }

  async acceptPrivacyPolicy(): Promise<void> {
    await this.page.locator("input[name='agree']").check();
  }

  async submit(): Promise<void> {
    await this.page.getByRole("button", { name: "Continue", exact: true }).click();
  }

  async isRegistrationHeadingVisible(): Promise<boolean> {
    const heading = this.page
      .locator("#content")
      .getByRole("heading", { name: "Register Account", exact: true });
    await heading.waitFor({ state: "visible" });
    return heading.isVisible();
  }

  async isValidationMessageVisible(message: string): Promise<boolean> {
    const validationMessage = this.page.getByText(message, { exact: true });
    await validationMessage.waitFor({ state: "visible" });
    return validationMessage.isVisible();
  }
}

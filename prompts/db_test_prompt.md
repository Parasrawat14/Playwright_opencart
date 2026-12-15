OpenCart UI + Admin + MySQL End-to-End Test Scenario
Implement this scenario following the framework conventions defined in playwright-mcp-context.md.

Objective
Validate a newly registered OpenCart customer across three layers:

Frontend customer UI
OpenCart Admin Portal
MySQL database
The test must use dynamically generated customer data so that every execution creates a unique customer.

Application Details
Frontend
URL: http://localhost/opencart/upload/
Admin Portal
URL: http://localhost/opencart/upload/admin/index.php
Use the administrator credentials configured for the test environment.
MySQL
Host: localhost
Port: 3306
Database: openshop
Username: root
Password: empty
Table: oc_customer
Test Scenario
One independent end-to-end test with the following flow.

Step 1: Register a Customer Through the Frontend
Open http://localhost/opencart/upload/.
Navigate to My Account → Register.
Verify that the registration page is displayed.
Generate unique test data:
First Name
Last Name
Unique Email Address
Telephone
Password
Password Confirmation
Fill all mandatory registration fields.
Accept the Privacy Policy.
Submit the registration form.
Verify that registration succeeds.
Verify the expected account-created confirmation, such as "Your Account Has Been Created!".
Store the generated customer data for later Admin and database validation.
Step 2: Verify the Customer in the Admin Portal
Open the OpenCart Admin Portal.
Log in using configured administrator credentials.
Navigate to the Customers section.
Search for the customer using the unique email address.
Verify that the customer exists.
Open the customer record/details when applicable.
Verify:
First Name matches the generated value.
Last Name matches the generated value.
Email matches the generated value.
Customer status is displayed as expected.
Step 3: Verify the Customer in MySQL
Open a MySQL connection using the configured database details.
Query oc_customer using the unique registered email address.
Verify that exactly the expected customer record is found.
Validate:
firstname matches the generated first name.
lastname matches the generated last name.
email matches the generated email.
status matches the expected registration status.
date_added exists when the column is available.
Close the database connection reliably, even when assertions fail.
Expected Result
The test passes only when the same newly generated customer is successfully:

Registered through the frontend.
Found and validated in the Admin Portal.
Found and validated in the oc_customer MySQL table.
If any layer contains mismatched customer data, the test must fail with a clear assertion message.
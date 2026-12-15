import Ajv from "ajv";
import dotenv from "dotenv";
import path from "path";
import { expect, test } from "@playwright/test";
import { API_ROUTES } from "../../api/endpoints/routes";
import { DataProvider } from "../../utils/DataReader";
import { RandomDataUtil } from "../../utils/dataGenerator";

dotenv.config();

type ProductRecord = {
  id: number;
  title: string;
  price: number;
  description: string;
  category: string;
  image: string;
};

type UserRecord = {
  id: number;
  email: string;
  username: string;
  password: string;
  name: { firstname: string; lastname: string };
  address: {
    city: string;
    street: string;
    number: number;
    zipcode: string;
    geolocation: { lat: string; long: string };
  };
  phone: string;
};

type CartRecord = {
  id: number;
  userId: number;
  date: string;
  products: { productId: number; quantity: number }[];
};

type ApiPayloads = {
  product: Omit<ProductRecord, "id">;
  updatedProduct: Omit<ProductRecord, "id">;
  user: Omit<UserRecord, "id">;
  updatedUser: Omit<UserRecord, "id">;
  cart: Omit<CartRecord, "id" | "userId">;
  updatedCart: Omit<CartRecord, "id" | "userId">;
};

function expectProductFields(product: ProductRecord): void {
  expect(typeof product.id, "Product id should be a number").toBe("number");
  expect(product.title.trim().length, "Product title should not be empty").toBeGreaterThan(0);
  expect(typeof product.price, "Product price should be a number").toBe("number");
  expect(typeof product.category, "Product category should be a string").toBe("string");
  expect(product.image, "Product image should be a non-empty URL").toMatch(/^https?:\/\//);
}

function expectSortedIds(records: Array<{ id: number }>, order: "asc" | "desc"): void {
  const ids = records.map((record) => record.id);
  const sortedIds = [...ids].sort((a, b) => (order === "asc" ? a - b : b - a));
  expect(ids, `IDs should be sorted in ${order}ending order`).toEqual(sortedIds);
}

test.describe("FakeStore API Tests", () => {
  // Configuration
  const BASE_URL = (process.env.API_BASE_URL ?? "https://fakestoreapi.com").replace(/\/+$/, "");
  const PRODUCT_ID = Number(process.env.PRODUCT_ID ?? 1);
  const USER_ID = Number(process.env.USER_ID ?? 1);
  const CART_ID = Number(process.env.CART_ID ?? 1);
  const LIMIT = Number(process.env.LIMIT ?? 3);
  const START_DATE = process.env.START_DATE ?? "2019-12-10";
  const END_DATE = process.env.END_DATE ?? "2020-10-10";
  const CATEGORY = "electronics";
  const payloads: ApiPayloads = DataProvider.readJson(
    path.join(process.cwd(), "testdata", "fakestore_api_payloads.json")
  );
  const ajv = new Ajv({ allErrors: true });
  const productSchema = DataProvider.readJson(
    path.join(process.cwd(), "api", "schemas", "product_api_schema.json")
  );
  const userSchema = DataProvider.readJson(
    path.join(process.cwd(), "api", "schemas", "user_api_schema.json")
  );
  const cartSchema = DataProvider.readJson(
    path.join(process.cwd(), "api", "schemas", "cart_api_schema.json")
  );
  const validateProduct = ajv.compile(productSchema);
  const validateUser = ajv.compile(userSchema);
  const validateCart = ajv.compile(cartSchema);

  test.describe("Authentication", () => {
    test("POST - Login with a valid user @master @api @sanity", async ({ request }) => {
      const userResponse = await request.get(`${BASE_URL}${API_ROUTES.userById(USER_ID)}`);
      expect(userResponse.status(), "A configured FakeStore user should be available").toBe(200);
      const user: UserRecord = await userResponse.json();
      expect(user.id).toBe(USER_ID);
      expect(user.username.length).toBeGreaterThan(0);
      expect(user.password.length).toBeGreaterThan(0);

      const response = await request.post(`${BASE_URL}${API_ROUTES.authLogin}`, {
        data: { username: user.username, password: user.password },
      });
      expect(response.status(), "Valid credentials should return HTTP 201").toBe(201);
      const result: { token?: unknown } = await response.json();
      expect(Object.prototype.hasOwnProperty.call(result, "token")).toBe(true);
      expect(typeof result.token).toBe("string");
      expect(result.token).toBeTruthy();
    });

    test("POST - Login with invalid credentials @master @api @regression", async ({ request }) => {
      const invalidCredentials = RandomDataUtil.generateInvalidLoginPayload();
      const response = await request.post(`${BASE_URL}${API_ROUTES.authLogin}`, {
        data: invalidCredentials,
      });
      expect(response.status(), "Invalid credentials should return HTTP 401").toBe(401);
      expect((await response.text()).trim()).toBe("username or password is incorrect");
    });
  });

  test.describe("Products", () => {
    test("GET - All products @master @api @sanity", async ({ request }) => {
      const response = await request.get(`${BASE_URL}${API_ROUTES.products}`);
      expect(response.status(), "GET /products should return HTTP 200").toBe(200);
      const products: ProductRecord[] = await response.json();
      expect(Array.isArray(products)).toBe(true);
      expect(products.length).toBeGreaterThan(0);
      for (const product of products) {
        expectProductFields(product);
      }
    });

    test("GET - Product by ID @master @api @sanity", async ({ request }) => {
      const response = await request.get(`${BASE_URL}${API_ROUTES.productById(PRODUCT_ID)}`);
      expect(response.status(), "GET product by id should return HTTP 200").toBe(200);
      const product: ProductRecord = await response.json();
      expect(product.id).toBe(PRODUCT_ID);
      expectProductFields(product);
    });

    test("GET - Products with limit @master @api", async ({ request }) => {
      const response = await request.get(`${BASE_URL}${API_ROUTES.productsWithLimit(LIMIT)}`);
      expect(response.status(), "GET products with limit should return HTTP 200").toBe(200);
      const products: ProductRecord[] = await response.json();
      expect(Array.isArray(products)).toBe(true);
      expect(products.length).toBe(LIMIT);
    });

    test("GET - Products sorted ascending @master @api", async ({ request }) => {
      const response = await request.get(`${BASE_URL}${API_ROUTES.productsSorted("asc")}`);
      expect(response.status(), "Ascending product sort should return HTTP 200").toBe(200);
      const products: ProductRecord[] = await response.json();
      expect(products.length).toBeGreaterThan(0);
      expectSortedIds(products, "asc");
    });

    test("GET - Products sorted descending @master @api", async ({ request }) => {
      const response = await request.get(`${BASE_URL}${API_ROUTES.productsSorted("desc")}`);
      expect(response.status(), "Descending product sort should return HTTP 200").toBe(200);
      const products: ProductRecord[] = await response.json();
      expect(products.length).toBeGreaterThan(0);
      expectSortedIds(products, "desc");
    });

    test("GET - All product categories @master @api", async ({ request }) => {
      const response = await request.get(`${BASE_URL}${API_ROUTES.productCategories}`);
      expect(response.status(), "GET product categories should return HTTP 200").toBe(200);
      const categories: string[] = await response.json();
      expect(Array.isArray(categories)).toBe(true);
      expect(categories.length).toBeGreaterThan(0);
      expect(categories.every((category) => typeof category === "string" && category.length > 0)).toBe(true);
    });

    test("GET - Products by category @master @api", async ({ request }) => {
      const response = await request.get(`${BASE_URL}${API_ROUTES.productsByCategory(CATEGORY)}`);
      expect(response.status(), "GET products by category should return HTTP 200").toBe(200);
      const products: ProductRecord[] = await response.json();
      expect(Array.isArray(products)).toBe(true);
      expect(products.length).toBeGreaterThan(0);
      for (const product of products) {
        expect(product.category).toBe(CATEGORY);
      }
    });

    test("POST - Create product @master @api @regression", async ({ request }) => {
      const response = await request.post(`${BASE_URL}${API_ROUTES.products}`, {
        data: payloads.product,
      });
      expect(response.status(), "Creating a product should return HTTP 201").toBe(201);
      const created: ProductRecord = await response.json();
      expect(created.id).toBeGreaterThan(0);
      expect(created).toMatchObject(payloads.product);

      const cleanup = await request.delete(
        `${BASE_URL}${API_ROUTES.productById(created.id)}`
      );
      expect(cleanup.status(), "The created product should be cleaned up").toBe(200);
    });

    test("PUT - Update product @master @api @regression", async ({ request }) => {
      const response = await request.put(`${BASE_URL}${API_ROUTES.productById(PRODUCT_ID)}`, {
        data: payloads.updatedProduct,
      });
      expect(response.status(), "Updating a product should return HTTP 200").toBe(200);
      const updated: ProductRecord = await response.json();
      expect(updated.id).toBe(PRODUCT_ID);
      expect(updated).toMatchObject(payloads.updatedProduct);
    });

    test("DELETE - Product by ID @master @api @regression", async ({ request }) => {
      const response = await request.delete(`${BASE_URL}${API_ROUTES.productById(PRODUCT_ID)}`);
      expect(response.status(), "Deleting a product should return HTTP 200").toBe(200);
      const deleted: ProductRecord = await response.json();
      expect(deleted.id).toBe(PRODUCT_ID);
    });

    test("GET - Product response schema @master @api", async ({ request }) => {
      const response = await request.get(`${BASE_URL}${API_ROUTES.productById(PRODUCT_ID)}`);
      expect(response.status(), "A product response should return HTTP 200").toBe(200);
      const product = await response.json();
      const isValid = validateProduct(product);
      expect(isValid, `Product schema mismatch: ${ajv.errorsText(validateProduct.errors)}`).toBe(true);
    });

    test("WORKFLOW - Product create, update, and delete @master @api @regression", async ({ request }) => {
      const createResponse = await request.post(`${BASE_URL}${API_ROUTES.products}`, {
        data: payloads.product,
      });
      expect(createResponse.status(), "Product creation should return HTTP 201").toBe(201);
      const created: ProductRecord = await createResponse.json();
      expect(created.id).toBeGreaterThan(0);

      const updateResponse = await request.put(
        `${BASE_URL}${API_ROUTES.productById(created.id)}`,
        { data: payloads.updatedProduct }
      );
      expect(updateResponse.status(), "Product update should return HTTP 200").toBe(200);
      const updated: ProductRecord = await updateResponse.json();
      expect(updated.id).toBe(created.id);
      expect(updated).toMatchObject(payloads.updatedProduct);

      const deleteResponse = await request.delete(
        `${BASE_URL}${API_ROUTES.productById(created.id)}`
      );
      expect(deleteResponse.status(), "Product deletion should return HTTP 200").toBe(200);
    });
  });

  test.describe("Users", () => {
    test("GET - All users @master @api @sanity", async ({ request }) => {
      const response = await request.get(`${BASE_URL}${API_ROUTES.users}`);
      expect(response.status(), "GET /users should return HTTP 200").toBe(200);
      const users: UserRecord[] = await response.json();
      expect(Array.isArray(users)).toBe(true);
      expect(users.length).toBeGreaterThan(0);
    });

    test("GET - User by ID @master @api @sanity", async ({ request }) => {
      const response = await request.get(`${BASE_URL}${API_ROUTES.userById(USER_ID)}`);
      expect(response.status(), "GET user by id should return HTTP 200").toBe(200);
      const user: UserRecord = await response.json();
      expect(user.id).toBe(USER_ID);
    });

    test("GET - Users with limit @master @api", async ({ request }) => {
      const response = await request.get(`${BASE_URL}${API_ROUTES.usersWithLimit(LIMIT)}`);
      expect(response.status(), "GET users with limit should return HTTP 200").toBe(200);
      const users: UserRecord[] = await response.json();
      expect(Array.isArray(users)).toBe(true);
      expect(users.length).toBe(LIMIT);
    });

    test("GET - Users sorted ascending and descending @master @api", async ({ request }) => {
      for (const order of ["asc", "desc"] as const) {
        const response = await request.get(`${BASE_URL}${API_ROUTES.usersSorted(order)}`);
        expect(response.status(), `User sort ${order} should return HTTP 200`).toBe(200);
        const users: UserRecord[] = await response.json();
        expect(users.length).toBeGreaterThan(0);
        expectSortedIds(users, order);
      }
    });

    test("POST - Create user @master @api @regression", async ({ request }) => {
      const response = await request.post(`${BASE_URL}${API_ROUTES.users}`, {
        data: payloads.user,
      });
      expect(response.status(), "Creating a user should return HTTP 201").toBe(201);
      const created: { id: number } = await response.json();
      expect(created.id).toBeGreaterThan(0);

      const cleanup = await request.delete(`${BASE_URL}${API_ROUTES.userById(created.id)}`);
      expect(cleanup.status(), "The created user should be cleaned up").toBe(200);
    });

    test("PUT - Update user @master @api @regression", async ({ request }) => {
      const response = await request.put(`${BASE_URL}${API_ROUTES.userById(USER_ID)}`, {
        data: payloads.updatedUser,
      });
      expect(response.status(), "Updating a user should return HTTP 200").toBe(200);
      const updated: Omit<UserRecord, "id"> = await response.json();
      expect(updated).toMatchObject(payloads.updatedUser);
    });

    test("DELETE - User by ID @master @api @regression", async ({ request }) => {
      const response = await request.delete(`${BASE_URL}${API_ROUTES.userById(USER_ID)}`);
      expect(response.status(), "Deleting a user should return HTTP 200").toBe(200);
      const deleted: UserRecord = await response.json();
      expect(deleted.id).toBe(USER_ID);
    });

    test("GET - User response schema @master @api", async ({ request }) => {
      const response = await request.get(`${BASE_URL}${API_ROUTES.userById(USER_ID)}`);
      expect(response.status(), "A user response should return HTTP 200").toBe(200);
      const user = await response.json();
      const isValid = validateUser(user);
      expect(isValid, `User schema mismatch: ${ajv.errorsText(validateUser.errors)}`).toBe(true);
    });

    test("WORKFLOW - User create, update, and delete @master @api @regression", async ({ request }) => {
      const createResponse = await request.post(`${BASE_URL}${API_ROUTES.users}`, {
        data: payloads.user,
      });
      expect(createResponse.status(), "User creation should return HTTP 201").toBe(201);
      const created: { id: number } = await createResponse.json();
      expect(created.id).toBeGreaterThan(0);

      const updateResponse = await request.put(
        `${BASE_URL}${API_ROUTES.userById(created.id)}`,
        { data: payloads.updatedUser }
      );
      expect(updateResponse.status(), "User update should return HTTP 200").toBe(200);
      const updated: Omit<UserRecord, "id"> = await updateResponse.json();
      expect(updated).toMatchObject(payloads.updatedUser);

      const deleteResponse = await request.delete(
        `${BASE_URL}${API_ROUTES.userById(created.id)}`
      );
      expect(deleteResponse.status(), "User deletion should return HTTP 200").toBe(200);
    });
  });

  test.describe("Carts", () => {
    test("GET - All carts @master @api @sanity", async ({ request }) => {
      const response = await request.get(`${BASE_URL}${API_ROUTES.carts}`);
      expect(response.status(), "GET /carts should return HTTP 200").toBe(200);
      const carts: CartRecord[] = await response.json();
      expect(Array.isArray(carts)).toBe(true);
      expect(carts.length).toBeGreaterThan(0);
    });

    test("GET - Cart by ID @master @api @sanity", async ({ request }) => {
      const response = await request.get(`${BASE_URL}${API_ROUTES.cartById(CART_ID)}`);
      expect(response.status(), "GET cart by id should return HTTP 200").toBe(200);
      const cart: CartRecord = await response.json();
      expect(cart.id).toBe(CART_ID);
    });

    test("GET - Carts by date range @master @api", async ({ request }) => {
      const response = await request.get(
        `${BASE_URL}${API_ROUTES.cartsByDateRange(START_DATE, END_DATE)}`
      );
      expect(response.status(), "GET carts by date range should return HTTP 200").toBe(200);
      const carts: CartRecord[] = await response.json();
      expect(Array.isArray(carts)).toBe(true);
      for (const cart of carts) {
        const cartDate = new Date(cart.date);
        expect(Number.isNaN(cartDate.getTime()), "Cart dates should be valid").toBe(false);
        const dateOnly = cartDate.toISOString().slice(0, 10);
        expect(dateOnly >= START_DATE && dateOnly <= END_DATE).toBe(true);
      }
    });

    test("GET - Carts by user @master @api", async ({ request }) => {
      const response = await request.get(`${BASE_URL}${API_ROUTES.cartsByUser(USER_ID)}`);
      expect(response.status(), "GET carts by user should return HTTP 200").toBe(200);
      const carts: CartRecord[] = await response.json();
      expect(Array.isArray(carts)).toBe(true);
      expect(carts.length).toBeGreaterThan(0);
      for (const cart of carts) {
        expect(cart.userId).toBe(USER_ID);
      }
    });

    test("GET - Carts with limit @master @api", async ({ request }) => {
      const response = await request.get(`${BASE_URL}${API_ROUTES.cartsWithLimit(LIMIT)}`);
      expect(response.status(), "GET carts with limit should return HTTP 200").toBe(200);
      const carts: CartRecord[] = await response.json();
      expect(Array.isArray(carts)).toBe(true);
      expect(carts.length).toBe(LIMIT);
    });

    test("GET - Carts sorted ascending and descending @master @api", async ({ request }) => {
      for (const order of ["asc", "desc"] as const) {
        const response = await request.get(`${BASE_URL}${API_ROUTES.cartsSorted(order)}`);
        expect(response.status(), `Cart sort ${order} should return HTTP 200`).toBe(200);
        const carts: CartRecord[] = await response.json();
        expect(carts.length).toBeGreaterThan(0);
        expectSortedIds(carts, order);
      }
    });

    test("POST - Create cart @master @api @regression", async ({ request }) => {
      const payload = { ...payloads.cart, userId: USER_ID };
      const response = await request.post(`${BASE_URL}${API_ROUTES.carts}`, { data: payload });
      expect(response.status(), "Creating a cart should return HTTP 201").toBe(201);
      const created: CartRecord = await response.json();
      expect(created.id).toBeGreaterThan(0);
      expect(created.userId).toBe(USER_ID);
      expect(created.products).toEqual(payload.products);

      const cleanup = await request.delete(`${BASE_URL}${API_ROUTES.cartById(created.id)}`);
      expect(cleanup.status(), "The created cart should be cleaned up").toBe(200);
    });

    test("PUT - Update cart @master @api @regression", async ({ request }) => {
      const payload = { ...payloads.updatedCart, userId: USER_ID };
      const response = await request.put(`${BASE_URL}${API_ROUTES.cartById(CART_ID)}`, {
        data: payload,
      });
      expect(response.status(), "Updating a cart should return HTTP 200").toBe(200);
      const updated: CartRecord = await response.json();
      expect(updated.id).toBe(CART_ID);
      expect(updated.userId).toBe(USER_ID);
      expect(updated.products).toEqual(payload.products);
    });

    test("DELETE - Cart by ID @master @api @regression", async ({ request }) => {
      const response = await request.delete(`${BASE_URL}${API_ROUTES.cartById(CART_ID)}`);
      expect(response.status(), "Deleting a cart should return HTTP 200").toBe(200);
      const deleted: CartRecord = await response.json();
      expect(deleted.id).toBe(CART_ID);
    });

    test("GET - Cart response schema @master @api", async ({ request }) => {
      const response = await request.get(`${BASE_URL}${API_ROUTES.cartById(CART_ID)}`);
      expect(response.status(), "A cart response should return HTTP 200").toBe(200);
      const cart = await response.json();
      const isValid = validateCart(cart);
      expect(isValid, `Cart schema mismatch: ${ajv.errorsText(validateCart.errors)}`).toBe(true);
    });

    test("WORKFLOW - Cart create, update, and delete @master @api @regression", async ({ request }) => {
      const createPayload = { ...payloads.cart, userId: USER_ID };
      const createResponse = await request.post(`${BASE_URL}${API_ROUTES.carts}`, {
        data: createPayload,
      });
      expect(createResponse.status(), "Cart creation should return HTTP 201").toBe(201);
      const created: CartRecord = await createResponse.json();
      expect(created.id).toBeGreaterThan(0);
      expect(created.userId).toBe(USER_ID);
      expect(created.products).toEqual(createPayload.products);

      const updatePayload = { ...payloads.updatedCart, userId: USER_ID };
      const updateResponse = await request.put(
        `${BASE_URL}${API_ROUTES.cartById(created.id)}`,
        { data: updatePayload }
      );
      expect(updateResponse.status(), "Cart update should return HTTP 200").toBe(200);
      const updated: CartRecord = await updateResponse.json();
      expect(updated.id).toBe(created.id);
      expect(updated.products).toEqual(updatePayload.products);

      const deleteResponse = await request.delete(
        `${BASE_URL}${API_ROUTES.cartById(created.id)}`
      );
      expect(deleteResponse.status(), "Cart deletion should return HTTP 200").toBe(200);
    });
  });
});

import { faker } from "@faker-js/faker";
import { verify, type JwtPayload } from "jsonwebtoken";
import request from "supertest";
import { app } from "..";
import { dbClient, initializeDatabaseAndExecutePendingMigrations } from "../database/client";
import type { User } from "../database/entities/user";

describe("User tests", () => {
  const getMockUserLoginData = (): Record<string, string> => ({
    email: faker.internet.email(),
    password: faker.internet.password(),
  });

  const getMockUserRegistrationData = (): Record<string, string> => ({
    ...getMockUserLoginData(),
    firstName: faker.person.firstName(),
    lastName: faker.person.lastName(),
  });

  const registerMockUser = (data: object) => {
    return request(app).post("/v1/users/register").send(data);
  };

  const loginMockUser = (data: object) => {
    return request(app).post("/v1/users/login").send(data);
  };

  beforeAll(async () => {
    await initializeDatabaseAndExecutePendingMigrations();
  });

  afterAll(async () => {
    await dbClient.destroy();
  });

  it("Registration: Incomplete data", async () => {
    const response = await registerMockUser({
      ...getMockUserRegistrationData(),
      firstName: undefined,
    });

    expect(response.statusCode).toBe(400);
    expect(response.body[0].path[0]).toMatch("firstName");
  });

  it("Registration: Short password", async () => {
    const response = await registerMockUser({
      ...getMockUserRegistrationData(),
      password: "12345",
    });

    expect(response.statusCode).toBe(400);
    expect(response.body[0].path[0]).toMatch("password");
    expect(response.body[0].code).toMatch(/small/);
  });

  it("Registration: Valid data", async () => {
    const response = await registerMockUser(getMockUserRegistrationData());

    expect(response.statusCode).toBe(200);
    expect(response.text).toBe("OK");
  });

  it("Registration: Already registered email", async () => {
    const userCreds = getMockUserRegistrationData();

    // Register user
    await registerMockUser(userCreds);

    // Try to register using same credentials
    const response = await registerMockUser(userCreds);
    expect(response.statusCode).toBe(400);
    expect(response.body).toMatchObject({ message: "Already registered, please login!" });
  });

  it("Login: Incomplete data", async () => {
    const response = await loginMockUser({
      ...getMockUserLoginData(),
      password: undefined,
    });

    expect(response.statusCode).toBe(400);
    expect(response.body[0].path[0]).toMatch("password");
  });

  it("Login: Not registered email", async () => {
    const userCreds = getMockUserRegistrationData();

    // Register user
    await registerMockUser(userCreds);

    // Login endpoint doesn't accept additional keys so delete them
    delete userCreds.firstName;
    delete userCreds.lastName;

    const response = await loginMockUser({
      ...userCreds,
      email: faker.internet.email(),
    });

    expect(response.statusCode).toBe(404);
    expect(response.body).toMatchObject({ message: "User not found!" });
  });

  it("Login: Invalid password", async () => {
    const userCreds = getMockUserRegistrationData();

    // Register user
    await registerMockUser(userCreds);

    // Login endpoint doesn't accept additional keys so delete it
    delete userCreds.firstName;
    delete userCreds.lastName;

    const response = await loginMockUser({
      ...userCreds,
      password: faker.internet.password(),
    });

    expect(response.statusCode).toBe(400);
    expect(response.body).toMatchObject({ message: "Invalid password!" });
  });

  it("Profile information: Unauthorized", async () => {
    const response = await request(app).get("/v1/users").send();
    expect(response.statusCode).toBe(401);
  });

  it("Profile information: Post registration", async () => {
    const userData = getMockUserRegistrationData();

    // Register user
    const registrationResponse = await registerMockUser(userData);

    const authHeader = registrationResponse.headers["authorization"]!;

    const response = await request(app)
      // Set the received auth token to header of next request
      .get("/v1/users")
      .set("Authorization", authHeader)
      .send();

    const token = verify(authHeader.split(" ")[1]!, process.env.JWT_SECRET_KEY!) as JwtPayload &
      Pick<User, "id" | "firstName">;

    expect(response.statusCode).toBe(200);

    // Verify token data
    expect(response.body.id).toBe(token.id);
    expect(response.body.firstName).toBe(token.firstName);

    // Verify response body
    expect(response.body.email).toBe(userData.email);
    expect(response.body.firstName).toBe(userData.firstName);
    expect(response.body.lastName).toBe(userData.lastName);
    expect(response.body.createdAt).toBeDefined();
    expect(response.body.updatedAt).toBeDefined();
  });

  it("Profile information: Post login", async () => {
    const userData = getMockUserRegistrationData();

    // Register user
    await registerMockUser(userData);

    const loginResponse = await loginMockUser({
      email: userData.email,
      password: userData.password,
    });

    const authHeader = loginResponse.headers["authorization"]!;

    const response = await request(app)
      // Set the received auth token to header of next request
      .get("/v1/users")
      .set("Authorization", authHeader)
      .send();

    const token = verify(authHeader.split(" ")[1]!, process.env.JWT_SECRET_KEY!) as JwtPayload &
      Pick<User, "id" | "firstName">;

    expect(response.statusCode).toBe(200);

    // Verify token data
    expect(response.body.id).toBe(token.id);
    expect(response.body.firstName).toBe(token.firstName);

    // Verify response body
    expect(response.body.email).toBe(userData.email);
    expect(response.body.firstName).toBe(userData.firstName);
    expect(response.body.lastName).toBe(userData.lastName);
    expect(response.body.createdAt).toBeDefined();
    expect(response.body.updatedAt).toBeDefined();
  });
});

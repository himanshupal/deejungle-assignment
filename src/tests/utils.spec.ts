import "dotenv/config";
import { verify, type JwtPayload } from "jsonwebtoken";
import { randomUUID } from "node:crypto";
import { getNewAuthTokenForUser, hashPassword, verifyPassword } from "../utils";

describe("Utils", () => {
  let plaintextPassword: string;

  beforeEach(() => {
    plaintextPassword = randomUUID();
  });

  it("Encryption working: correct password", async () => {
    const hashedPassword = await hashPassword(plaintextPassword);
    expect(await verifyPassword(plaintextPassword, hashedPassword)).toBe(true);
  });

  it("Encryption working: wrong password", async () => {
    const hashedPassword = await hashPassword(plaintextPassword);
    expect(await verifyPassword(randomUUID(), hashedPassword)).toBe(false);
  });

  it("JWT working: preserving user data", async () => {
    const firstName = "John";

    const token = getNewAuthTokenForUser({ id: plaintextPassword, firstName });
    const decoded = verify(token.split(" ")[1]!, process.env.JWT_SECRET_KEY!) as JwtPayload;

    expect("firstName" in decoded).toBe(true);
    expect("id" in decoded).toBe(true);

    expect(decoded.firstName === firstName).toBe(true);
    expect(decoded.id === plaintextPassword).toBe(true);
  });

  it("JWT working: expiration working", async () => {
    const firstName = "John";

    const token = getNewAuthTokenForUser({ id: plaintextPassword, firstName });
    const decoded = verify(token.split(" ")[1]!, process.env.JWT_SECRET_KEY!) as JwtPayload;
    expect(decoded.exp! > Math.floor(Date.now() / 1000)).toBe(true);

    jest.useFakeTimers();
    jest.setSystemTime(new Date("2027-11-01T00:00:00Z").getTime());
    expect(decoded.exp! > Math.floor(Date.now() / 1000)).toBe(false);
    jest.useRealTimers();
  });
});

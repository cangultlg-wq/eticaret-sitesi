import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { getDb } from "./db";
import * as db from "./db";
import bcrypt from "bcryptjs";

describe("Custom Auth System", () => {
  let testUserId: number;

  beforeAll(async () => {
    // Cleanup before tests
    const database = await getDb();
    if (database) {
      try {
        // Delete test user if exists
        const existingUser = await db.getUserByEmail("test@example.com");
        if (existingUser) {
          await db.deleteUser(existingUser.id);
        }
      } catch (error) {
        // Ignore cleanup errors
      }
    }
  });

  afterAll(async () => {
    // Cleanup after tests
    const database = await getDb();
    if (database) {
      try {
        const testUser = await db.getUserByEmail("test@example.com");
        if (testUser) {
          await db.deleteUser(testUser.id);
        }
      } catch (error) {
        // Ignore cleanup errors
      }
    }
  });

  it("should create a new user with hashed password", async () => {
    const passwordHash = await bcrypt.hash("password123", 10);
    
    await db.createUser({
      email: "test@example.com",
      name: "Test User",
      passwordHash,
    });

    const user = await db.getUserByEmail("test@example.com");
    expect(user).toBeDefined();
    expect(user?.email).toBe("test@example.com");
    expect(user?.name).toBe("Test User");
    expect(user?.passwordHash).toBe(passwordHash);
    expect(user?.role).toBe("user");
    expect(user?.balance).toBe("0.00");
    expect(user?.isBanned).toBe(false);

    testUserId = user!.id;
  });

  it("should retrieve user by email", async () => {
    const user = await db.getUserByEmail("test@example.com");
    expect(user).toBeDefined();
    expect(user?.email).toBe("test@example.com");
    expect(user?.id).toBe(testUserId);
  });

  it("should return undefined for non-existent email", async () => {
    const user = await db.getUserByEmail("nonexistent@example.com");
    expect(user).toBeUndefined();
  });

  it("should verify password correctly", async () => {
    const user = await db.getUserByEmail("test@example.com");
    expect(user?.passwordHash).toBeDefined();

    const isValid = await bcrypt.compare("password123", user!.passwordHash!);
    expect(isValid).toBe(true);

    const isInvalid = await bcrypt.compare("wrongpassword", user!.passwordHash!);
    expect(isInvalid).toBe(false);
  });

  it("should update user balance", async () => {
    await db.updateUser(testUserId, { balance: "100.00" });
    
    const user = await db.getUserById(testUserId);
    expect(user?.balance).toBe("100.00");
  });

  it("should ban and unban user", async () => {
    await db.banUser(testUserId);
    let user = await db.getUserById(testUserId);
    expect(user?.isBanned).toBe(true);

    await db.unbanUser(testUserId);
    user = await db.getUserById(testUserId);
    expect(user?.isBanned).toBe(false);
  });
});

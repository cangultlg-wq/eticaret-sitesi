import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AdminUser = NonNullable<TrpcContext["user"]>;

function createAdminContext(): { ctx: TrpcContext } {
  const user: AdminUser = {
    id: 1,
    openId: "admin-user",
    email: "admin@example.com",
    name: "Admin User",
    loginMethod: "manus",
    role: "admin",
    balance: "1000.00",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };

  return { ctx };
}

describe("admin.users", () => {
  it("admin can list all users", async () => {
    const { ctx } = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    // This should not throw
    const result = await caller.admin.users.list();
    expect(Array.isArray(result)).toBe(true);
  });

  it("admin can update user balance", async () => {
    const { ctx } = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.admin.users.updateBalance({
      userId: 2,
      balance: 500,
    });

    expect(result).toEqual({ success: true });
  });

  it("admin can update user info", async () => {
    const { ctx } = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.admin.users.update({
      id: 2,
      name: "Updated Name",
      email: "updated@example.com",
    });

    expect(result).toEqual({ success: true });
  });

  it("admin can ban user", async () => {
    const { ctx } = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.admin.users.ban({ id: 2 });
    expect(result).toEqual({ success: true });
  });

  it("admin can unban user", async () => {
    const { ctx } = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.admin.users.unban({ id: 2 });
    expect(result).toEqual({ success: true });
  });

  it("admin can delete user", async () => {
    const { ctx } = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.admin.users.delete({ id: 2 });
    expect(result).toEqual({ success: true });
  });
});

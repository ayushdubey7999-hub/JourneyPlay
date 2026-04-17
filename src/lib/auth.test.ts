import { describe, it, expect } from "vitest";
import { getRequestUser, canAccessRole, assertRoleAccess } from "./auth";
import { getDemoUserByRole } from "./store";

describe("Auth: Request helpers and role guards", () => {
  it("should extract user from request headers", async () => {
    const headers = new Map<string, string>([["x-user-id", "user-traveler"]]);
    const user = await getRequestUser(headers as Record<string, string> & { get: (key: string) => string | null });

    expect(user.id).toBe("user-traveler");
    expect(user.role).toBe("traveler");
  });

  it("should default to traveler when no headers provided", async () => {
    const headers = new Map<string, string>();
    const user = await getRequestUser(headers as Record<string, string> & { get: (key: string) => string | null });

    expect(user.role).toBe("traveler");
  });

  it("should get demo user by role", async () => {
    const traveler = await getDemoUserByRole("traveler");
    expect(traveler.role).toBe("traveler");

    const admin = await getDemoUserByRole("admin");
    expect(admin.role).toBe("admin");
  });

  it("should check role access", async () => {
    const traveler = await getDemoUserByRole("traveler");
    const admin = await getDemoUserByRole("admin");

    expect(canAccessRole(traveler, ["traveler"])).toBe(true);
    expect(canAccessRole(traveler, ["admin", "partner"])).toBe(false);
    expect(canAccessRole(admin, ["admin"])).toBe(true);
    expect(canAccessRole(null, ["traveler"])).toBe(false);
  });

  it("should assert role access or throw", async () => {
    const admin = await getDemoUserByRole("admin");

    expect(() => assertRoleAccess(admin, ["admin"])).not.toThrow();
    expect(() => assertRoleAccess(admin, ["traveler"])).toThrow("Forbidden");
    expect(() => assertRoleAccess(null, ["traveler"])).toThrow("Unauthenticated");
  });

  it("should handle multiple allowed roles", async () => {
    const partner = await getDemoUserByRole("partner");

    expect(canAccessRole(partner, ["partner", "admin"])).toBe(true);
    expect(canAccessRole(partner, ["traveler", "admin"])).toBe(false);
  });
});

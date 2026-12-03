import { describe, it, expect, vi, beforeEach, afterEach } from "vite-plus/test";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({})),
}));
vi.mock("iron-session", () => ({
  getIronSession: vi.fn(async () => ({
    save: vi.fn(),
    destroy: vi.fn(),
  })),
}));

describe("session.ts SESSION_SECRET production guard", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("throws from getIronSessionData() when NODE_ENV=production and SESSION_SECRET is unset", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("SESSION_SECRET", "");

    const { getIronSessionData } = await import("../server/session");

    await expect(getIronSessionData()).rejects.toThrow(/SESSION_SECRET/);
  });

  it("throws from destroyAuthSession() when NODE_ENV=production and SESSION_SECRET is unset", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("SESSION_SECRET", "");

    const { destroyAuthSession } = await import("../server/session");

    await expect(destroyAuthSession()).rejects.toThrow(/SESSION_SECRET/);
  });

  it("throws from saveAuthSession() when NODE_ENV=production and SESSION_SECRET is unset", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("SESSION_SECRET", "");

    const { saveAuthSession } = await import("../server/session");

    await expect(
      saveAuthSession("tok_123", {
        id: 1,
        name: "Test User",
        email: "test@example.com",
        role: "student",
      }),
    ).rejects.toThrow(/SESSION_SECRET/);
  });

  it("allows getIronSessionData() in non-production when SESSION_SECRET is unset", async () => {
    vi.stubEnv("NODE_ENV", "test");
    vi.stubEnv("SESSION_SECRET", "");

    const { getIronSessionData } = await import("../server/session");

    await expect(getIronSessionData()).resolves.toBeDefined();
  });
});

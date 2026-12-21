import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { NextRequest } from "next/server";

const mockGetIronSession = vi.fn();

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({})),
}));

vi.mock("iron-session", () => ({
  getIronSession: (...args: unknown[]) => mockGetIronSession(...args),
}));

vi.mock("@/lib/session", () => ({
  sessionOptions: { cookieName: "fh_session", password: "test-password-at-least-32-chars-long" },
  LARAVEL_API_URL: "http://laravel.test/api",
}));

import { DELETE, GET } from "../route";

describe("BFF Proxy /api/[...path]/route.ts", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetIronSession.mockResolvedValue({
      destroy: vi.fn(),
      save: vi.fn(),
    });
  });

  it("handles 204 No Content from Laravel without throwing and returns null body", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(null, { status: 204 })),
    );

    const req = new NextRequest("http://localhost:3000/api/courses/1", {
      method: "DELETE",
    });

    const res = await DELETE(req, { params: Promise.resolve({ path: ["courses", "1"] }) });

    expect(res.status).toBe(204);
    expect(res.body).toBeNull();
  });

  it("disables Next.js revalidate cache (uses cache: no-store) when session.token is present", async () => {
    mockGetIronSession.mockResolvedValue({
      token: "secret-user-token",
      user: { id: 1, name: "User", email: "u@test.com", role: "student" },
      destroy: vi.fn(),
      save: vi.fn(),
    });

    const fetchMock = vi.fn<
      (input: string, init?: RequestInit & { next?: { revalidate?: number } }) => Promise<Response>
    >(
      async () =>
        new Response(JSON.stringify({ id: 1 }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const req = new NextRequest("http://localhost:3000/api/courses/1", {
      method: "GET",
    });

    await GET(req, { params: Promise.resolve({ path: ["courses", "1"] }) });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, init] = fetchMock.mock.calls[0];
    expect(init?.cache).toBe("no-store");
    expect(init?.next).toBeUndefined();
  });

  it("disables Next.js revalidate cache when Authorization header is present", async () => {
    const fetchMock = vi.fn<
      (input: string, init?: RequestInit & { next?: { revalidate?: number } }) => Promise<Response>
    >(
      async () =>
        new Response(JSON.stringify({ id: 1 }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const req = new NextRequest("http://localhost:3000/api/courses/1", {
      method: "GET",
      headers: { Authorization: "Bearer header-token" },
    });

    await GET(req, { params: Promise.resolve({ path: ["courses", "1"] }) });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, init] = fetchMock.mock.calls[0];
    expect(init?.cache).toBe("no-store");
    expect(init?.next).toBeUndefined();
  });

  it("caches public unauthenticated GET /api/courses/1 with revalidate: 3600", async () => {
    const fetchMock = vi.fn<
      (input: string, init?: RequestInit & { next?: { revalidate?: number } }) => Promise<Response>
    >(
      async () =>
        new Response(JSON.stringify({ id: 1 }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const req = new NextRequest("http://localhost:3000/api/courses/1", {
      method: "GET",
    });

    await GET(req, { params: Promise.resolve({ path: ["courses", "1"] }) });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [, init] = fetchMock.mock.calls[0];
    expect(init?.next?.revalidate).toBe(3600);
  });
});

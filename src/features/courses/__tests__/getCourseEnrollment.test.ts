import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

const { mockApiGet } = vi.hoisted(() => ({
  mockApiGet: vi.fn(),
}));

vi.mock("@/lib/api", () => ({
  default: {
    get: mockApiGet,
  },
}));

import { getCourseEnrollment } from "../api/getCourseEnrollment";

describe("getCourseEnrollment", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("requests GET /courses/:courseId/enrollment for numeric and string IDs", async () => {
    mockApiGet
      .mockResolvedValueOnce({ data: { status: "approved", enrolled: true } })
      .mockResolvedValueOnce({ data: { status: null, enrolled: false } });

    await getCourseEnrollment(42);
    await getCourseEnrollment("99");

    expect(mockApiGet).toHaveBeenNthCalledWith(1, "/courses/42/enrollment");
    expect(mockApiGet).toHaveBeenNthCalledWith(2, "/courses/99/enrollment");
  });

  it("returns approved and isEnrolled=true when status is approved", async () => {
    mockApiGet.mockResolvedValueOnce({
      data: { enrolled: true, status: "approved", can_watch: true, can_enroll: false },
    });

    const result = await getCourseEnrollment(10);

    expect(result).toEqual({ status: "approved", isEnrolled: true });
  });

  it("returns pending and isEnrolled=false when enrollment is awaiting approval", async () => {
    mockApiGet.mockResolvedValueOnce({
      data: { enrolled: false, status: "pending", can_watch: false, can_enroll: false },
    });

    const result = await getCourseEnrollment(10);

    expect(result).toEqual({ status: "pending", isEnrolled: false });
  });

  it("returns rejected and isEnrolled=false when enrollment was rejected", async () => {
    mockApiGet.mockResolvedValueOnce({
      data: { enrolled: false, status: "rejected", can_watch: false, can_enroll: true },
    });

    const result = await getCourseEnrollment(10);

    expect(result).toEqual({ status: "rejected", isEnrolled: false });
  });

  it("returns suspended and isEnrolled=false when enrollment is suspended", async () => {
    mockApiGet.mockResolvedValueOnce({
      data: { enrolled: false, status: "suspended", can_watch: false, can_enroll: false },
    });

    const result = await getCourseEnrollment(10);

    expect(result).toEqual({ status: "suspended", isEnrolled: false });
  });

  it("returns null status and isEnrolled=false when user has no enrollment", async () => {
    mockApiGet.mockResolvedValueOnce({
      data: { enrolled: false, status: null, can_watch: false, can_enroll: true },
    });

    const result = await getCourseEnrollment(10);

    expect(result).toEqual({ status: null, isEnrolled: false });
  });

  it("falls back to approved when status is omitted or null but enrolled is true", async () => {
    mockApiGet.mockResolvedValueOnce({ data: { enrolled: true } });

    const result = await getCourseEnrollment(15);

    expect(result).toEqual({ status: "approved", isEnrolled: true });
  });

  it("marks isEnrolled=true when status is approved even if enrolled flag is omitted", async () => {
    mockApiGet.mockResolvedValueOnce({ data: { status: "approved" } });

    const result = await getCourseEnrollment(15);

    expect(result).toEqual({ status: "approved", isEnrolled: true });
  });

  it("handles empty or missing response data without throwing", async () => {
    mockApiGet.mockResolvedValueOnce({ data: undefined });

    const result = await getCourseEnrollment(15);

    expect(result).toEqual({ status: null, isEnrolled: false });
  });

  it("propagates API errors to callers instead of swallowing them", async () => {
    mockApiGet.mockRejectedValueOnce(new Error("Network error"));

    await expect(getCourseEnrollment(15)).rejects.toThrow("Network error");
  });
});

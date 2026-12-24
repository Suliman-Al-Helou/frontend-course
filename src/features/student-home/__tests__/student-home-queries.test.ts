import { describe, it, expect, vi, beforeEach } from "vite-plus/test";

vi.mock("@/lib/api", () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

import api from "@/lib/api";
import { studentHomeQueries, studentHomeKeys } from "../queries/studentHome.queries";

describe("Student Home Queries Factory & Cache Management", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("generates correct queryKey and staleTime for student home stats", () => {
    const query = studentHomeQueries.stats();
    expect(query.queryKey).toEqual(["student-home", "stats"]);
    expect(query.staleTime).toBe(60 * 1000);
  });

  it("generates correct queryKey, staleTime, and fetches attendance summary", async () => {
    const mockRows = [
      {
        course_id: 1,
        course_name: "Course 1",
        attended: 3,
        missed: 1,
        total_ended: 4,
        percent: 75,
      },
    ];
    vi.mocked(api.get).mockResolvedValueOnce({ data: mockRows });

    const query = studentHomeQueries.attendanceSummary();
    expect(query.queryKey).toEqual(["student-home", "attendance-summary"]);
    expect(query.staleTime).toBe(60 * 1000);

    const result = await query.queryFn?.({} as never);
    expect(api.get).toHaveBeenCalledWith("/zoom-meetings/attendance-summary");
    expect(result).toEqual(mockRows);
  });

  it("generates composite temporal queryKey for zoom meetings", () => {
    const query = studentHomeQueries.zoom("2026-10,2026-11");
    expect(query.queryKey).toEqual(["student-home", "zoom", "2026-10,2026-11"]);
  });

  it("maintains consistent root query key for atomic cache invalidation", () => {
    const rootKey = studentHomeKeys.all[0];
    expect(studentHomeQueries.stats().queryKey[0]).toBe(rootKey);
    expect(studentHomeQueries.attendanceSummary().queryKey[0]).toBe(rootKey);
    expect(studentHomeQueries.zoom("2026-10").queryKey[0]).toBe(rootKey);
  });
});

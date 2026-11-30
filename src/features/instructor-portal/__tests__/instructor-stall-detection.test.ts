import { describe, expect, it } from "vite-plus/test";
import { instructorPortalQueries } from "../queries/instructor-portal.queries";
import { formatDropOffTimestamp } from "../components/InstructorStallDetectionPanel";

describe("Instructor Stall Detection", () => {
  it("builds deterministic queryOptions key for stall detection", () => {
    const opts = instructorPortalQueries.stallDetection(42, 2);
    expect(opts.queryKey).toEqual(["instructor-portal", "stall-detection", "42", 2]);
  });

  it("formats video drop-off timestamps cleanly", () => {
    expect(formatDropOffTimestamp(null)).toBe("—");
    expect(formatDropOffTimestamp(0)).toBe("—");
    expect(formatDropOffTimestamp(185)).toBe("3:05");
    expect(formatDropOffTimestamp(60)).toBe("1:00");
  });
});

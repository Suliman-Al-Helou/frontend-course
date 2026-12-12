import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vite-plus/test";

vi.mock("framer-motion", () => ({
  motion: {
    div: ({ children, ...props }: React.HTMLAttributes<HTMLDivElement>) =>
      React.createElement("div", props, children),
  },
  useReducedMotion: () => false,
}));

import { CoursesHero } from "../components/catalog/CoursesHero";

describe("CoursesHero", () => {
  it("uses valid DESIGN.md semantic tokens instead of undefined text-main classes", () => {
    const html = renderToStaticMarkup(
      <CoursesHero search="" onSearch={vi.fn()} totalCourses={60} />,
    );

    expect(html).not.toContain("text-main");
    expect(html).toContain("text-primary-foreground");
  });
});

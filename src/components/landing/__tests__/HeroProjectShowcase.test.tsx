import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vite-plus/test";
import HeroProjectShowcase from "../HeroProjectShowcase";

describe("HeroProjectShowcase", () => {
  it("renders the default lifecycle stage in code editor, terminal, and presets", () => {
    const html = renderToStaticMarkup(<HeroProjectShowcase />);

    expect(html).toContain("01-EnrollTrack.tsx");
    expect(html).toContain("future-house enroll --track fullstack-nextjs --free-start");
    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain('aria-label="Copy command"');
    expect(html).toContain("01 · Enroll &amp; Track");
    expect(html).toContain("02 · Controlled Player");
    expect(html).toContain("03 · Tasks &amp; Gate");
    expect(html).toContain("04 · Live Code Review");
    expect(html).toContain("05 · Verified Certificate");
    expect(html).toContain('dir="ltr"');
  });
});

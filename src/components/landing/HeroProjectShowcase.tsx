"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Copy, Terminal } from "lucide-react";

type TokenTone = "keyword" | "component" | "prop" | "string" | "muted" | "plain";
type TokenInput = string | [string, TokenTone];

interface CodeLine {
  tokens: Array<{ text: string; tone?: TokenTone }>;
}

const toCodeLine = (items: TokenInput[]): CodeLine => ({
  tokens: items.map((item) =>
    typeof item === "string" ? { text: item } : { text: item[0], tone: item[1] },
  ),
});

const impLine = (symbol: string, pkg: string): CodeLine =>
  toCodeLine([
    ["import", "keyword"],
    ` { ${symbol} } `,
    ["from", "keyword"],
    [` '${pkg}'`, "string"],
    ";",
  ]);

const blankLine: CodeLine = { tokens: [] };

interface LifecycleStagePreset {
  id: string;
  label: string;
  meta: string;
  fileName: string;
  command: string;
  outputLines: [string, string];
  dots: [string, string, string];
  glowPrimary: string;
  glowSecondary: string;
  code: CodeLine[];
}

const LIFECYCLE_STAGES: LifecycleStagePreset[] = [
  {
    id: "enroll-track",
    label: "01 · Enroll & Track",
    meta: "اختيار المسار",
    fileName: "01-EnrollTrack.tsx",
    command: "future-house enroll --track fullstack-nextjs --free-start",
    outputLines: [
      "Account verified & syllabus unlocked.",
      "Initialized structured 4-phase roadmap.",
    ],
    dots: ["#c4b5fd", "#8b7cf6", "#6d5ef0"],
    glowPrimary: "rgba(109, 94, 240, 0.42)",
    glowSecondary: "rgba(139, 124, 246, 0.28)",
    code: [
      impLine("enrollInTrack", "@/features/courses"),
      blankLine,
      toCodeLine([
        ["export async function ", "keyword"],
        ["startLearningJourney", "component"],
        "(studentId: string) {",
      ]),
      toCodeLine([["  return ", "keyword"], "enrollInTrack({"]),
      toCodeLine(["    ", ["studentId", "prop"], ","]),
      toCodeLine(["    ", ["track", "prop"], ": ", ['"nextjs-16-architecture"', "string"], ","]),
      toCodeLine(["    ", ["starterAccess", "prop"], ": ", ['"free"', "string"], ","]),
      toCodeLine(["  });"]),
      toCodeLine(["}"]),
    ],
  },
  {
    id: "watch-lesson",
    label: "02 · Controlled Player",
    meta: "مشاهدة وتقدم",
    fileName: "02-VideoPlayer.tsx",
    command: "future-house player sync --lesson 04 --save-progress",
    outputLines: ["HLS stream secured with watermark.", "Saved resume timestamp at 14:22 (85%)."],
    dots: ["#93c5fd", "#3b82f6", "#2563eb"],
    glowPrimary: "rgba(37, 99, 235, 0.42)",
    glowSecondary: "rgba(96, 165, 250, 0.28)",
    code: [
      impLine("VideoPlayer", "@/features/student-courses"),
      blankLine,
      toCodeLine([["export function ", "keyword"], ["LessonPlayerStage", "component"], "() {"]),
      toCodeLine(["  return ("]),
      toCodeLine(["    <", ["VideoPlayer", "component"]]),
      toCodeLine(["      ", ["autoResume", "prop"], "={true}"]),
      toCodeLine(["      ", ["progressThrottleMs", "prop"], "={5000}"]),
      toCodeLine(["      ", ["forensicWatermark", "prop"], "={true}"]),
      toCodeLine(["    />"]),
      toCodeLine(["  );"]),
      toCodeLine(["}"]),
    ],
  },
  {
    id: "solve-tasks",
    label: "03 · Tasks & Gate",
    meta: "تحديات الاجتياز",
    fileName: "03-TaskGate.ts",
    command: "future-house task verify --lesson 04 --unlock-next",
    outputLines: ["All 6 engineering checks passed.", "Unlocked Lesson 05 in curriculum tree."],
    dots: ["#99f6e4", "#2eb8a5", "#1d8778"],
    glowPrimary: "rgba(29, 135, 120, 0.40)",
    glowSecondary: "rgba(46, 184, 165, 0.26)",
    code: [
      impLine("submitTaskGate", "@/features/student-courses"),
      blankLine,
      toCodeLine([["const ", "keyword"], "gate = await ", ["submitTaskGate", "component"], "({"]),
      toCodeLine(["  ", ["lessonId", "prop"], ": 4,"]),
      toCodeLine(["  ", ["passedTests", "prop"], ": true,"]),
      toCodeLine(["});"]),
      blankLine,
      toCodeLine([
        ["if", "keyword"],
        " (gate.unlockedNext) ",
        ["advanceCurriculum", "prop"],
        "(gate.nextLessonId);",
      ]),
    ],
  },
  {
    id: "live-review",
    label: "04 · Live Code Review",
    meta: "مراجعة ومناقشة",
    fileName: "04-LiveMentorship.ts",
    command: "future-house zoom join --session weekly-architecture-review",
    outputLines: ["Connected to mentor Zoom room.", "Code review feedback saved to portfolio."],
    dots: ["#fde68a", "#f59e0b", "#dc8f09"],
    glowPrimary: "rgba(220, 143, 9, 0.36)",
    glowSecondary: "rgba(246, 168, 35, 0.24)",
    code: [
      impLine("scheduleReview", "@/features/mentorship"),
      blankLine,
      toCodeLine([
        ["export const ", "keyword"],
        ["reviewSession", "component"],
        " = scheduleReview({",
      ]),
      toCodeLine(["  ", ["format", "prop"], ": ", ['"live-zoom"', "string"], ","]),
      toCodeLine(["  ", ["focus", "prop"], ": ", ['"architecture-and-pr-review"', "string"], ","]),
      toCodeLine(["  ", ["mentorFeedback", "prop"], ": true,"]),
      toCodeLine(["});"]),
    ],
  },
  {
    id: "verified-graduate",
    label: "05 · Verified Certificate",
    meta: "تخرج وشهادة",
    fileName: "05-Certificate.ts",
    command: "future-house cert issue --track fullstack --verify-public",
    outputLines: ["Issued permanent verification URL.", "Ready for CV & LinkedIn showcase."],
    dots: ["#f9a8d4", "#c084fc", "#8b7cf6"],
    glowPrimary: "rgba(168, 85, 247, 0.40)",
    glowSecondary: "rgba(236, 72, 153, 0.24)",
    code: [
      impLine("issueCertificate", "@/features/certificates"),
      blankLine,
      toCodeLine([
        ["const ", "keyword"],
        "credential = await ",
        ["issueCertificate", "component"],
        "({",
      ]),
      toCodeLine(["  ", ["completedProjects", "prop"], ": 4,"]),
      toCodeLine(["  ", ["allGatesPassed", "prop"], ": true,"]),
      toCodeLine(["  ", ["linkedinShareable", "prop"], ": true,"]),
      toCodeLine(["});"]),
    ],
  },
];

const TOKEN_CLASSES: Record<NonNullable<CodeLine["tokens"][number]["tone"]>, string> = {
  keyword: "text-[#c084fc]",
  component: "text-[#60a5fa]",
  prop: "text-[#a5b4fc]",
  string: "text-[#5eead4]",
  muted: "text-muted-foreground",
  plain: "text-foreground/85",
};

export default function HeroProjectShowcase() {
  const [selectedId, setSelectedId] = useState<string>(LIFECYCLE_STAGES[0].id);
  const [copied, setCopied] = useState(false);

  const activeStage =
    LIFECYCLE_STAGES.find((stage) => stage.id === selectedId) ?? LIFECYCLE_STAGES[0];

  const handleCopyCommand = async () => {
    try {
      await navigator.clipboard?.writeText(activeStage.command);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="relative mx-auto mt-10 w-full max-w-6xl lg:mt-14">
      {/* Outer 21st.dev-style atmospheric indigo aura behind the framed showcase */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-4 -z-10 rounded-[28px] opacity-60 blur-3xl motion-safe:transition-all motion-safe:duration-500 motion-reduce:transition-none"
        style={{
          background: `radial-gradient(60% 55% at 50% 45%, ${activeStage.glowPrimary}, transparent 75%)`,
        }}
      />

      {/* Framed Showcase Window */}
      <div className="g3-island relative overflow-hidden rounded-2xl border border-border/80 bg-background p-4 shadow-2xl sm:p-6 lg:p-8">
        {/* ReactBits-style ambient glowing wave background inside the frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 motion-safe:transition-all motion-safe:duration-500 motion-reduce:transition-none"
          style={{
            background: `
              radial-gradient(85% 75% at 15% 85%, ${activeStage.glowPrimary} 0%, transparent 62%),
              radial-gradient(75% 70% at 88% 20%, ${activeStage.glowSecondary} 0%, transparent 58%),
              linear-gradient(135deg, #0b0e17 0%, #101526 55%, #0c101d 100%)
            `,
          }}
        />

        {/* Subtle SVG wave overlay */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1200 420"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 size-full opacity-25"
        >
          <path
            d="M0,260 C240,180 420,340 680,250 C920,170 1050,270 1200,210 L1200,420 L0,420 Z"
            fill={activeStage.glowPrimary}
          />
          <path
            d="M0,310 C310,240 520,370 810,280 C990,225 1100,295 1200,260 L1200,420 L0,420 Z"
            fill={activeStage.glowSecondary}
          />
        </svg>

        {/* Inner 2-column showcase grid (LTR so code & terminal stay natural) */}
        <div dir="ltr" className="relative z-10 grid items-stretch gap-4 lg:grid-cols-12">
          {/* Left: Code Editor Card */}
          <div className="flex flex-col overflow-hidden rounded-xl border border-white/10 bg-card/90 shadow-xl backdrop-blur-md lg:col-span-7">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <span className="text-xs font-medium text-muted-foreground">
                {activeStage.fileName}
              </span>
              <span className="rounded-md bg-white/5 px-2 py-0.5 text-[11px] font-medium text-foreground/80">
                {activeStage.meta}
              </span>
            </div>

            <pre className="flex-1 overflow-x-auto p-4 font-mono text-xs leading-6 text-foreground/85 sm:p-5 sm:text-[13px]">
              <code>
                {activeStage.code.map((line, index) => (
                  <div key={`${activeStage.id}-${index}`} className="flex gap-4">
                    <span className="w-5 shrink-0 select-none text-end text-muted-foreground/50">
                      {index + 1}
                    </span>
                    <span className="whitespace-pre">
                      {line.tokens.length === 0
                        ? " "
                        : line.tokens.map((token, tokenIndex) => (
                            <span
                              key={tokenIndex}
                              className={
                                token.tone ? TOKEN_CLASSES[token.tone] : "text-foreground/85"
                              }
                            >
                              {token.text}
                            </span>
                          ))}
                    </span>
                  </div>
                ))}
              </code>
            </pre>
          </div>

          {/* Right: Terminal Card + Project Lifecycle Presets Card */}
          <div className="flex flex-col gap-4 lg:col-span-5">
            {/* Top-right: Terminal Card */}
            <div className="overflow-hidden rounded-xl border border-white/10 bg-card/90 shadow-xl backdrop-blur-md">
              <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
                <div className="flex items-center gap-2 text-xs font-medium text-foreground/80">
                  <Terminal className="size-3.5 text-muted-foreground" aria-hidden="true" />
                  <span>Terminal</span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyCommand}
                  aria-label="Copy command"
                  className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-md text-muted-foreground hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:transition-colors motion-reduce:transition-none"
                >
                  {copied ? (
                    <Check className="size-3.5 text-emerald-400" aria-hidden="true" />
                  ) : (
                    <Copy className="size-3.5" aria-hidden="true" />
                  )}
                </button>
              </div>

              <div className="space-y-1.5 p-4 font-mono text-xs leading-relaxed">
                <p className="truncate text-foreground">
                  <span className="me-2 select-none text-muted-foreground/70">$</span>
                  {activeStage.command}
                </p>
                {activeStage.outputLines.map((line) => (
                  <p key={line} className="flex items-center gap-2 text-muted-foreground">
                    <Check className="size-3 shrink-0 text-emerald-400" aria-hidden="true" />
                    <span className="truncate">{line}</span>
                  </p>
                ))}
              </div>
            </div>

            {/* Bottom-right: Project Lifecycle Presets Card */}
            <div className="flex flex-1 flex-col justify-between overflow-hidden rounded-xl border border-white/10 bg-card/90 p-4 shadow-xl backdrop-blur-md">
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Project Lifecycle
                  </h2>
                  <span className="text-[11px] text-muted-foreground/70">
                    رحلة التعلم خطوة بخطوة
                  </span>
                </div>

                <div role="list" aria-label="Project Lifecycle" className="space-y-1">
                  {LIFECYCLE_STAGES.map((stage) => {
                    const isActive = stage.id === activeStage.id;
                    return (
                      <button
                        key={stage.id}
                        type="button"
                        aria-pressed={isActive}
                        onClick={() => setSelectedId(stage.id)}
                        className={`flex min-h-[44px] w-full items-center justify-between rounded-lg px-3 py-2 text-start text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:transition-colors motion-reduce:transition-none ${
                          isActive
                            ? "bg-white/10 text-white"
                            : "text-foreground/80 hover:bg-white/5 hover:text-white"
                        }`}
                      >
                        <span className="flex items-center gap-2.5 font-medium">
                          <span className="flex items-center -space-x-1" aria-hidden="true">
                            {stage.dots.map((dot, idx) => (
                              <span
                                key={idx}
                                className="size-2.5 rounded-full ring-1 ring-card"
                                style={{ backgroundColor: dot }}
                              />
                            ))}
                          </span>
                          <span>{stage.label}</span>
                        </span>
                        <span className="text-[11px] text-muted-foreground">{stage.meta}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-3 border-t border-white/10 pt-3">
                <Link
                  href="/#methodology"
                  className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-medium text-foreground/80 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span>اكتشف دورة حياة المشروع</span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

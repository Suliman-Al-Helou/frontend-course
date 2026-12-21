"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import LogoIcon from "@/components/Logo";
import { RevealCard, RevealTitle } from "./MotionPrimitives";
import { SilkHeroBackground } from "./SilkHeroBackground";

type MarqueeTile =
  | { kind: "brand"; subtitle: string; code: string }
  | {
      kind: "lang";
      name: string;
      tag: string;
      accent: string;
      bg: string;
      code: string;
      Icon: React.ComponentType<{ className?: string }>;
    };

function PyIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path
        d="M11.91 2C7.07 2 7.37 4.1 7.37 4.1l.01 2.18h4.62v.65H5.53S2.4 6.58 2.4 11.49c0 4.91 2.73 4.74 2.73 4.74h1.63v-2.28s-.09-2.73 2.69-2.73h4.63s2.6-.04 2.6-2.51V4.52S17.07 2 11.91 2Zm-2.58 1.5a.84.84 0 1 1 0 1.68.84.84 0 0 1 0-1.68Z"
        fill="#3776AB"
      />
      <path
        d="M12.09 22c4.84 0 4.54-2.1 4.54-2.1l-.01-2.18H12v-.65h6.47s3.13.35 3.13-4.56c0-4.91-2.73-4.74-2.73-4.74h-1.63v2.28s.09 2.73-2.69 2.73H9.92s-2.6.04-2.6 2.51v4.19S6.93 22 12.09 22Zm2.58-1.5a.84.84 0 1 1 0-1.68.84.84 0 0 1 0-1.68Z"
        fill="#FFD43B"
      />
    </svg>
  );
}

function ReactIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="2.15" fill="#61DAFB" />
      <g stroke="#61DAFB" strokeWidth="1.25">
        <ellipse cx="12" cy="12" rx="10" ry="3.85" />
        <ellipse cx="12" cy="12" rx="10" ry="3.85" transform="rotate(60 12 12)" />
        <ellipse cx="12" cy="12" rx="10" ry="3.85" transform="rotate(120 12 12)" />
      </g>
    </svg>
  );
}

function NextIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="#000" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
      <path d="M18.6 19.3L9.3 7.3H7.4v9.4h1.5V9.3l8.5 11Z" fill="#fff" />
      <rect x="15.1" y="7.3" width="1.5" height="6.8" fill="#fff" />
    </svg>
  );
}

function LaravelIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="#FF2D20"
      strokeWidth="1.3"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M5.5 4.2 8.7 6l-3.2 1.8L2.3 6 5.5 4.2Z" />
      <path d="M2.3 6v7.8l6.4 3.7v-3.7l-3.2-1.8V7.8L2.3 6Z" />
      <path d="M8.7 6v6l3.2 1.8V7.8L8.7 6Z" />
      <path d="M18.5 8.1 21.7 9.9l-3.2 1.8-3.2-1.8 3.2-1.8Z" />
      <path d="M15.3 9.9v3.8l3.2 1.8v-3.8l-3.2-1.8Z" />
      <path d="M21.7 9.9v3.8l-3.2 1.8v-3.8l3.2-1.8Z" />
      <path d="M12.1 13.7 15.3 15.5l-6.6 3.8L5.5 17.5l6.6-3.8Z" />
      <path d="M8.7 19.3v3.1l9.8-5.6v-3.1l-9.8 5.6Z" />
    </svg>
  );
}

function JsIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="4" fill="#F7DF1E" />
      <text
        x="12.5"
        y="17.5"
        textAnchor="middle"
        fill="#111"
        fontSize="11"
        fontWeight="800"
        fontFamily="monospace"
      >
        JS
      </text>
    </svg>
  );
}

function DockerIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="#2496ED" aria-hidden="true">
      <rect x="4" y="10" width="3" height="2.6" rx="0.4" />
      <rect x="7.8" y="10" width="3" height="2.6" rx="0.4" />
      <rect x="11.6" y="10" width="3" height="2.6" rx="0.4" />
      <rect x="7.8" y="6.6" width="3" height="2.6" rx="0.4" />
      <rect x="11.6" y="6.6" width="3" height="2.6" rx="0.4" />
      <path d="M2.2 13.6h16.5c.7 0 1.4-.4 1.9-1 .4.5.7 1.1.7 1.8-.8.5-1.7.7-2.6.6-1.2 2.9-3.9 4.5-8 4.5-4.9 0-8.1-2.2-8.5-5.9Z" />
    </svg>
  );
}

const MARQUEE_TILES: MarqueeTile[] = [
  {
    kind: "brand",
    subtitle: "Learn · Build · Ship",
    code: 'academy.start("Future House")',
  },
  {
    kind: "lang",
    name: "Python",
    tag: "3.12 · pytest",
    accent: "text-[#FFD43B]",
    bg: "from-[#0d1f36] to-[#071020]",
    code: "def apply_discount(p, pct):\n  return round(p * (1 - pct/100), 2)",
    Icon: PyIcon,
  },
  {
    kind: "lang",
    name: "React",
    tag: "Hooks · UI",
    accent: "text-[#61DAFB]",
    bg: "from-[#0e2029] to-[#071117]",
    code: 'const [ready, setReady] =\n  useState("Future House");',
    Icon: ReactIcon,
  },
  {
    kind: "lang",
    name: "Next.js",
    tag: "App Router",
    accent: "text-white",
    bg: "from-[#161820] to-[#090b10]",
    code: "export default async function Page() {\n  return <FutureHouse />\n}",
    Icon: NextIcon,
  },
  {
    kind: "brand",
    subtitle: "Future House Academy",
    code: "git push origin main // built",
  },
  {
    kind: "lang",
    name: "Laravel",
    tag: "REST APIs",
    accent: "text-[#FF6459]",
    bg: "from-[#261112] to-[#120809]",
    code: "Route::get('/courses',\n  [CourseController::class, 'index']);",
    Icon: LaravelIcon,
  },
  {
    kind: "lang",
    name: "JavaScript",
    tag: "ES6+ Async",
    accent: "text-[#F7DF1E]",
    bg: "from-[#23200d] to-[#100e06]",
    code: "const res = await fetch(url);\nreturn res.json();",
    Icon: JsIcon,
  },
  {
    kind: "lang",
    name: "Docker",
    tag: "DevOps · CI",
    accent: "text-[#5cb6ff]",
    bg: "from-[#0b1f33] to-[#06101b]",
    code: 'FROM node:22-alpine\nCMD ["npm", "run", "build"]',
    Icon: DockerIcon,
  },
];

export default function CTASection() {
  return (
    <section
      id="join"
      aria-labelledby="cta-section-title"
      className="mx-auto max-w-[1152px] scroll-mt-20 px-4 py-20 sm:px-6 md:py-24"
    >
      <RevealCard>
        <div className="relative overflow-hidden rounded-[28px] bg-[#040726] px-6 py-20 text-center text-white shadow-2xl sm:py-24">
          <div className="pointer-events-none absolute inset-0 opacity-70">
            <SilkHeroBackground darkOnly />
          </div>

          {/* 3 rotated drifting rows (.g-drift 80s/100s/120s) with Future House brand, language logos & code */}
          <div
            aria-hidden="true"
            className="bidi-ltr pointer-events-none absolute inset-[-22%] flex rotate-[-8deg] flex-col justify-center gap-4 opacity-80"
          >
            {[
              { dir: "l", d: "80s", shift: 0 },
              { dir: "r", d: "100s", shift: 3 },
              { dir: "l", d: "120s", shift: 5 },
            ].map((row) => {
              const items = [
                ...MARQUEE_TILES.slice(row.shift),
                ...MARQUEE_TILES.slice(0, row.shift),
              ];
              const doubled = [...items, ...items];
              return (
                <div
                  key={row.d}
                  className="g-drift flex w-max gap-4"
                  data-dir={row.dir}
                  style={{ "--d": row.d } as React.CSSProperties}
                >
                  {doubled.map((tile, idx) =>
                    tile.kind === "brand" ? (
                      <div
                        key={`${row.d}-brand-${idx}`}
                        className="flex aspect-[960/510] w-[260px] shrink-0 flex-col justify-between overflow-hidden rounded-2xl border border-sky-400/25 bg-gradient-to-br from-[#0b1b4a] via-[#09122c] to-[#060914] p-4 text-left shadow-lg sm:w-[300px]"
                      >
                        <div className="flex items-center justify-between">
                          <span className="flex items-center gap-1.5 text-white">
                            <LogoIcon size={20} />
                            <span className="text-[12.5px] font-bold tracking-tight text-white">
                              Future House
                            </span>
                          </span>
                          <span className="rounded-full border border-sky-400/30 bg-sky-400/10 px-2 py-0.5 font-mono text-[9.5px] text-sky-200">
                            Academy
                          </span>
                        </div>
                        <div>
                          <p className="text-[11px] font-medium text-sky-200/80">{tile.subtitle}</p>
                          <code className="mt-1 block truncate rounded-lg border border-white/10 bg-black/35 px-2.5 py-1.5 font-mono text-[10px] text-emerald-300">
                            {tile.code}
                          </code>
                        </div>
                      </div>
                    ) : (
                      <div
                        key={`${row.d}-${tile.name}-${idx}`}
                        className={`flex aspect-[960/510] w-[260px] shrink-0 flex-col justify-between overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-br ${tile.bg} p-4 text-left shadow-lg sm:w-[300px]`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-black/35 p-1.5">
                              <tile.Icon className="h-5 w-5" />
                            </span>
                            <div>
                              <p className={`text-[12.5px] font-bold leading-tight ${tile.accent}`}>
                                {tile.name}
                              </p>
                              <p className="font-mono text-[9.5px] text-white/55">{tile.tag}</p>
                            </div>
                          </div>
                          <span className="font-mono text-[9px] text-white/35">FutureHouse</span>
                        </div>
                        <pre className="overflow-hidden rounded-lg border border-white/10 bg-black/40 px-2.5 py-2 font-mono text-[9.5px] leading-[1.45] text-zinc-200/90">
                          <code>{tile.code}</code>
                        </pre>
                      </div>
                    ),
                  )}
                </div>
              );
            })}
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(56% 68% at 50% 48%, rgba(3,4,12,0.92), rgba(3,6,22,0.68) 54%, rgba(2,8,34,0.34))",
            }}
          />

          <div className="relative z-10 mx-auto max-w-2xl">
            <RevealTitle>
              <h2
                id="cta-section-title"
                className="text-[32px] font-bold leading-[1.2] tracking-[-0.02em] text-white sm:text-[48px]"
              >
                لا تنتظر الوقت المثالي
                <br />
                <span className="text-sky-300">الوقت المثالي هو الآن</span>
              </h2>
            </RevealTitle>
            <p className="mx-auto mt-4 max-w-xl text-[15px] leading-[1.7] text-zinc-300 sm:text-[16px]">
              اختر مسارك، قدّم طلب الانضمام، وابدأ التعلم بعد تفعيل التسجيل. دروس مرتّبة، تطبيق عملي،
              ومتابعة لتقدمك في مكان واحد.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/register"
                className="inline-flex h-11 items-center gap-2 rounded-[10px] bg-primary px-6 text-[14.5px] font-medium text-white shadow-[0_8px_28px_rgba(109,94,240,0.45)] transition-all hover:brightness-110"
              >
                ابدأ رحلتك مجاناً
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/courses"
                className="flex h-11 items-center rounded-[10px] border border-white/15 bg-white/10 px-6 text-[14.5px] font-medium text-white backdrop-blur-md transition-colors hover:bg-white/15"
              >
                تصفح الكورسات
              </Link>
            </div>
          </div>
        </div>
      </RevealCard>
    </section>
  );
}

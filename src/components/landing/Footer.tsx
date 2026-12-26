"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Instagram, Mail, MessageCircle, Monitor, Moon, Sun, type LucideIcon } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import LogoIcon from "@/components/Logo";
import { courseQueries } from "@/features/courses";
import { WHATSAPP_URL } from "@/features/contact";
import { useThemeStore } from "@/store/themeStore";

type ThemeMode = "system" | "light" | "dark";

interface SocialLink {
  icon: LucideIcon;
  href: string;
  label: string;
  external?: boolean;
}

interface LinkItem {
  label: string;
  href: string;
  external?: boolean;
}

const CONTACT_EMAIL = "contact@futurehouse.ps";
const INSTAGRAM_URL =
  "https://www.instagram.com/future.house2?utm_source=ig_web_button_share_sheet&stkn=ZDNlZDc0MzIxNw==";
const THEME_MODE_KEY = "fh-theme-mode";

const SOCIALS: SocialLink[] = [
  { icon: MessageCircle, href: WHATSAPP_URL, label: "تواصل عبر واتساب", external: true },
  { icon: Instagram, href: INSTAGRAM_URL, label: "متابعتنا على إنستغرام", external: true },
  { icon: Mail, href: `mailto:${CONTACT_EMAIL}`, label: "مراسلتنا عبر البريد الإلكتروني" },
];

const PLATFORM_LINKS: LinkItem[] = [
  { label: "الكورسات والمسارات", href: "/courses" },
  { label: "المدربون المعتمدون", href: "/instructors" },
  { label: "لوحة تحكم الطالب", href: "/dashboard" },
];

const SUPPORT_LINKS: LinkItem[] = [
  { label: "تواصل معنا", href: "/contact" },
  { label: "الأسئلة الشائعة", href: "/#faq" },
  { label: "الدعم المباشر (واتساب)", href: WHATSAPP_URL, external: true },
  { label: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}` },
];

const LEGAL_LINKS: LinkItem[] = [
  { label: "سياسة الخصوصية", href: "/privacy" },
  { label: "الشروط والأحكام", href: "/terms" },
];

const FOOTER_TOPICS = [
  "Python",
  "JavaScript ES6+",
  "React Hooks",
  "Next.js App Router",
  "Server Components",
  "TypeScript",
  "Generics",
  "Clean Architecture",
  "Clean Code",
  "OOP",
  "RESTful APIs",
  "Laravel Sanctum",
  "Spatie Permissions",
  "PostgreSQL",
  "SQL Indexing",
  "Docker Compose",
  "Kubernetes",
  "GitHub Actions",
  "CI/CD",
  "Monitoring",
  "Flutter",
  "Dart",
  "Firebase",
  "Machine Learning",
  "Deep Learning",
  "NLP",
  "Computer Vision",
  "Async/Await",
  "Promises",
  "DOM Events",
  "Tailwind CSS",
  "RTL & BiDi",
  "Accessibility",
  "Unit Testing",
  "Swagger Docs",
];

/** 12x12 pixel-grid house/FH mark inspired by 21st.dev footer aesthetic */
const PIXEL_HOUSE = [
  ".....##.....",
  "....####....",
  "...##..##...",
  "..##....##..",
  ".##########.",
  ".##......##.",
  ".##.###..##.",
  ".##.#.##.##.",
  ".##.###..##.",
  ".##.#.##.##.",
  ".##.#.##.##.",
  ".##########.",
];

const WORDMARK_GLYPHS: Record<string, string[]> = {
  F: [
    "#######",
    "#######",
    "##.....",
    "##.....",
    "######.",
    "######.",
    "##.....",
    "##.....",
    "##.....",
    "##.....",
  ],
  U: [
    "##...##",
    "##...##",
    "##...##",
    "##...##",
    "##...##",
    "##...##",
    "##...##",
    "##...##",
    "#######",
    ".#####.",
  ],
  T: [
    "#######",
    "#######",
    "..###..",
    "..###..",
    "..###..",
    "..###..",
    "..###..",
    "..###..",
    "..###..",
    "..###..",
  ],
  R: [
    "######.",
    "##...##",
    "##...##",
    "##...##",
    "######.",
    "#####..",
    "##..##.",
    "##...##",
    "##...##",
    "##...##",
  ],
  E: [
    "#######",
    "#######",
    "##.....",
    "##.....",
    "######.",
    "######.",
    "##.....",
    "##.....",
    "#######",
    "#######",
  ],
};

function renderGlyph(grid: string[], ox: number, keyPrefix: string) {
  const out: React.ReactNode[] = [];
  grid.forEach((row, y) => {
    [...row].forEach((ch, x) => {
      if (ch === "#") {
        out.push(
          <rect key={`${keyPrefix}-${x}-${y}`} x={ox + x} y={y} width={0.82} height={0.82} />,
        );
      }
    });
  });
  return out;
}

function FooterPixelWordmark() {
  const letters = ["F", "U", "T", "U", "R", "E"];
  return (
    <div className="bidi-ltr mt-14 w-full overflow-hidden select-none" aria-hidden="true">
      <div className="flex items-end gap-6 md:gap-12">
        <svg
          viewBox="0 0 12 12"
          fill="currentColor"
          shapeRendering="crispEdges"
          className="h-24 w-24 shrink-0 text-primary/45 dark:text-primary/80 sm:h-40 sm:w-40 md:h-48 md:w-48"
        >
          {PIXEL_HOUSE.map((row, y) =>
            [...row].map((ch, x) =>
              ch === "#" ? (
                <rect key={`fh-${x}-${y}`} x={x} y={y} width={0.84} height={0.84} />
              ) : null,
            ),
          )}
        </svg>
        <svg
          viewBox="0 0 51 10"
          fill="currentColor"
          shapeRendering="crispEdges"
          className="h-20 w-auto flex-1 text-foreground/[0.065] dark:text-foreground/[0.09] sm:h-32 md:h-40"
          preserveAspectRatio="xMinYMax meet"
        >
          {letters.map((ch, i) => renderGlyph(WORDMARK_GLYPHS[ch], i * 8.6, `${ch}-${i}`))}
        </svg>
      </div>
    </div>
  );
}

function applyThemeMode(mode: ThemeMode) {
  const prefersDark =
    typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches;
  const resolved: "light" | "dark" = mode === "system" ? (prefersDark ? "dark" : "light") : mode;

  document.documentElement.classList.toggle("dark", resolved === "dark");

  const store = useThemeStore.getState();
  if (store.theme !== resolved) {
    store.toggleTheme();
  }

  try {
    localStorage.setItem(THEME_MODE_KEY, mode);
    localStorage.setItem(
      "theme-storage",
      JSON.stringify({ state: { theme: resolved }, version: 0 }),
    );
  } catch {
    // Ignore storage errors (e.g., private browsing quota restrictions)
  }
}

function ThemeSwitcher() {
  const [theme, setTheme] = useState<ThemeMode>("dark");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      const savedMode = localStorage.getItem(THEME_MODE_KEY);
      if (savedMode === "system" || savedMode === "light" || savedMode === "dark") {
        setTheme(savedMode);
        return;
      }
      const isDark = document.documentElement.classList.contains("dark");
      setTheme(isDark ? "dark" : "light");
    } catch {
      // Fallback to default state
    }
  }, []);

  useEffect(() => {
    if (!mounted || theme !== "system") return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => applyThemeMode("system");
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [mounted, theme]);

  const handleChange = (mode: ThemeMode) => {
    setTheme(mode);
    applyThemeMode(mode);
  };

  const options: { id: ThemeMode; label: string; Icon: LucideIcon }[] = [
    { id: "system", label: "حسب النظام", Icon: Monitor },
    { id: "light", label: "فاتح", Icon: Sun },
    { id: "dark", label: "داكن", Icon: Moon },
  ];

  return (
    <div
      role="radiogroup"
      aria-label="المظهر"
      className="mt-5 inline-flex items-center gap-0.5 rounded-full border border-border bg-muted/60 p-1"
    >
      {options.map(({ id, label, Icon }) => {
        const active = mounted && theme === id;
        return (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={label}
            title={label}
            onClick={() => handleChange(id)}
            className={`flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full transition-all motion-reduce:transition-none cursor-pointer ${
              active
                ? "bg-card text-foreground shadow-sm ring-1 ring-border"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        );
      })}
    </div>
  );
}

function Brand() {
  return (
    <div className="flex flex-col items-start">
      <Link
        href="/"
        className="inline-flex items-center gap-2.5 rounded-lg transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-label="Future House - الصفحة الرئيسية"
      >
        <LogoIcon size={36} />
        <span className="bidi-ltr text-[18px] font-bold tracking-tight text-foreground">
          Future<span className="text-primary-text">House</span>
        </span>
      </Link>
      <p className="mt-4 max-w-[260px] text-[13px] leading-relaxed text-muted-foreground">
        منصة تعليمية عربية متخصصة في هندسة البرمجيات والتقنيات الحديثة بأسلوب تطبيقي رصين.
      </p>

      <div className="mt-4 flex items-center gap-2">
        {SOCIALS.map(({ icon: Icon, href, label, external }) => (
          <a
            key={label}
            href={href}
            aria-label={label}
            title={label}
            {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-border text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
          </a>
        ))}
      </div>

      <ThemeSwitcher />
    </div>
  );
}

function CoursesColumn() {
  const columnRef = useRef<HTMLDivElement>(null);
  const [shouldFetch, setShouldFetch] = useState(false);

  useEffect(() => {
    if (shouldFetch) return;
    const el = columnRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setShouldFetch(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldFetch(true);
          observer.disconnect();
        }
      },
      { rootMargin: "300px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldFetch]);

  const { data: topCourses = [], isPending } = useQuery({
    ...courseQueries.list(),
    enabled: shouldFetch,
    select: (allCourses) =>
      allCourses.slice(0, 5).map((course) => ({
        id: Number(course.id),
        title: String(course.title ?? ""),
      })),
  });

  return (
    <div ref={columnRef}>
      <h3 className="mb-3.5 text-[12.5px] font-semibold text-foreground">أبرز الكورسات</h3>
      {isPending ? (
        <div className="space-y-3" aria-hidden="true">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-4 w-32 rounded-md bg-muted/60 animate-pulse motion-reduce:animate-none"
            />
          ))}
        </div>
      ) : topCourses.length > 0 ? (
        <ul className="space-y-2.5 text-[13px] text-muted-foreground">
          {topCourses.map((course) => (
            <li key={course.id}>
              <Link
                href={`/courses/${course.id}`}
                className="block truncate transition-colors hover:text-foreground"
                title={course.title}
              >
                {course.title}
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-[13px] text-muted-foreground">لا توجد كورسات متاحة حالياً</p>
      )}
    </div>
  );
}

interface LinkColumnProps {
  title: string;
  items: LinkItem[];
}

function LinkColumn({ title, items }: LinkColumnProps) {
  return (
    <div>
      <h3 className="mb-3.5 text-[12.5px] font-semibold text-foreground">{title}</h3>
      <ul className="space-y-2.5 text-[13px] text-muted-foreground">
        {items.map((item) => {
          const isEmail = item.href.startsWith("mailto:");
          return (
            <li key={item.href + item.label}>
              {item.external || isEmail ? (
                <a
                  href={item.href}
                  {...(item.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className={`transition-colors hover:text-foreground ${
                    isEmail ? "bidi-ltr inline-block" : ""
                  }`}
                >
                  {item.label}
                </a>
              ) : (
                <Link href={item.href} className="transition-colors hover:text-foreground">
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default function Footer() {
  return (
    <footer className="border-t border-border bg-background pt-16 text-foreground">
      <div className="mx-auto max-w-[1152px] px-4 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-[260px_1fr]">
          <Brand />

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            <CoursesColumn />
            <LinkColumn title="المنصة" items={PLATFORM_LINKS} />
            <LinkColumn title="الدعم والمساعدة" items={SUPPORT_LINKS} />
            <LinkColumn title="السياسات" items={LEGAL_LINKS} />
          </div>
        </div>

        {/* Tech Topics Cloud */}
        <nav className="mt-14 border-t border-border/60 pt-9" aria-label="التقنيات والمواضيع">
          <p className="mb-3.5 text-[12.5px] font-medium text-muted-foreground">
            المهارات والتقنيات المغطاة في المناهج
          </p>
          <div className="bidi-ltr flex flex-wrap justify-end gap-x-3.5 gap-y-2 text-[12px] text-muted-foreground">
            {FOOTER_TOPICS.map((topic) => (
              <Link key={topic} href="/courses" className="transition-colors hover:text-foreground">
                {topic}
              </Link>
            ))}
          </div>
        </nav>

        {/* Giant Pixel-Art Display Wordmark */}
        <FooterPixelWordmark />

        {/* Bottom Copyright Row */}
        <div className="mt-8 border-t border-border/60 py-6 flex flex-col items-center justify-between gap-3 text-[12px] text-muted-foreground sm:flex-row">
          <p>
            <span className="bidi-ltr inline-block">© 2026 Future House</span> — جميع الحقوق محفوظة.
          </p>
          <p>منصة تعليمية عربية متخصصة في هندسة البرمجيات والتقنية الحديثة.</p>
        </div>
      </div>
    </footer>
  );
}

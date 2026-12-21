"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Award,
  Blend,
  Bookmark,
  BookOpen,
  Boxes,
  Check,
  ChevronLeft,
  CircleHelp,
  Copy,
  Grid2x2,
  Home,
  Image as ImageIcon,
  LayoutTemplate,
  LogIn,
  Menu,
  MessageSquare,
  MousePointerClick,
  Palette,
  PanelBottom,
  PlayCircle,
  Search,
  Sparkles,
  Video,
  X,
} from "lucide-react";

import LogoIcon from "@/components/Logo";
import {
  CATEGORY_GROUPS,
  COMING_SOON_COURSES,
  PUBLISHED_COURSES,
  ROADMAP_COURSES,
} from "./landingCatalog";
import { ComponentThumbnail } from "./ComponentThumbnails";
import { ScrollRiseWindow } from "./MotionPrimitives";
import { SilkHeroBackground } from "./SilkHeroBackground";

const SIDEBAR_ITEMS = [
  { id: "courses", label: "الكورسات المتاحة", icon: BookOpen },
  { id: "coming", label: "قريباً", icon: Sparkles },
  { id: "roadmap", label: "خارطة الطريق", icon: LayoutTemplate },
  { id: "live", label: "اللقاءات الحية", icon: Video },
  { id: "certs", label: "الإنجاز", icon: Award },
  { id: "bookmarks", label: "قائمة المذاكرة", icon: Bookmark },
];

const CAT_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  sparkles: Sparkles,
  image: ImageIcon,
  layout: LayoutTemplate,
  blend: Blend,
  palette: Palette,
  panelBottom: PanelBottom,
  mousePointer: MousePointerClick,
  boxes: Boxes,
  messageSquare: MessageSquare,
  menu: Menu,
  grid: Grid2x2,
  logIn: LogIn,
};

function PythonLogo({ className }: { className?: string }) {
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

function ReactLogo({ className }: { className?: string }) {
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

function NextJsLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <defs>
        <linearGradient
          id="fh-next-l1"
          x1="12.9"
          y1="14.3"
          x2="17.6"
          y2="20.1"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <linearGradient
          id="fh-next-l2"
          x1="15.8"
          y1="7.2"
          x2="15.8"
          y2="14.1"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#FFFFFF" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>
      <circle cx="12" cy="12" r="10.2" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
      <path
        d="M18.9 19.7L9.3 7.3H7.4v9.4h1.5V9.3l8.7 11.2c.5-.2.9-.5 1.3-.8Z"
        fill="url(#fh-next-l1)"
      />
      <rect x="15.1" y="7.3" width="1.5" height="6.8" fill="url(#fh-next-l2)" />
    </svg>
  );
}

function LaravelLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="#FFFFFF"
      strokeWidth="1.2"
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
      <path d="M8.7 19.3 2.3 15.6v-1.8l6.4 3.7v1.8Z" />
    </svg>
  );
}

const DOCK_STACK: Array<{
  name: string;
  tileStyle: string;
  ringStyle: string;
  tooltipStyle: string;
  dotColor: string;
  Icon: React.ComponentType<{ className?: string }>;
  href: string;
}> = [
  {
    name: "Python",
    tileStyle: "bg-[#102033] hover:bg-[#152b44]",
    ringStyle: "ring-[#3776AB]/45",
    tooltipStyle: "bg-[#102033]/95 border-[#FFD43B]/40 text-[#FFD43B]",
    dotColor: "#FFD43B",
    Icon: PythonLogo,
    href: "/courses",
  },
  {
    name: "React",
    tileStyle: "bg-[#20232A] hover:bg-[#282c34]",
    ringStyle: "ring-[#61DAFB]/45",
    tooltipStyle: "bg-[#20232A]/95 border-[#61DAFB]/45 text-[#61DAFB]",
    dotColor: "#61DAFB",
    Icon: ReactLogo,
    href: "/courses",
  },
  {
    name: "Next.js",
    tileStyle: "bg-[#000000] hover:bg-[#111111]",
    ringStyle: "ring-white/30",
    tooltipStyle: "bg-[#000000]/95 border-white/25 text-white",
    dotColor: "#FFFFFF",
    Icon: NextJsLogo,
    href: "/courses",
  },
  {
    name: "Laravel",
    tileStyle: "bg-[#FF2D20] hover:bg-[#e62418]",
    ringStyle: "ring-[#FF2D20]/55",
    tooltipStyle: "bg-[#FF2D20]/95 border-white/30 text-white",
    dotColor: "#FFFFFF",
    Icon: LaravelLogo,
    href: "/courses",
  },
];

const HERO_COPY = {
  title: "تعلّم البرمجة من البداية وحتى الاحتراف",
  description:
    "Future House هي المنصة التقنية العربية الأولى التي تأخذك من الفكرة إلى الوظيفة بمسارات مهيكلة، مدربين خبراء، ومشاريع تُضيفها لـ CV.",
  ctaPrimary: "ابدأ مجاناً الآن",
  ctaSecondary: "استعرض الكورسات",
  freeNote: "ابدأ مجاناً",
  progress: "متابعة التقدم",
  apply: "تطبيق عملي",
} as const;

export default function HeroSection() {
  const [activeNav, setActiveNav] = useState("home");
  const [hoveredDock, setHoveredDock] = useState<string>("React");

  // Choreographed auto-play walkthrough inside the hero window:
  // 0: idle -> 1: hover card #2 -> 2: click card #2 -> 3: modal open ->
  // 4: cursor to "نسخ رابط الموقع" -> 5: click -> "تم النسخ" -> 6: close -> 7: dock bounce
  const [demoStage, setDemoStage] = useState<number>(0);
  const [demoPaused, setDemoPaused] = useState(false);
  const [manualCopied, setManualCopied] = useState(false);
  const manualCopiedTimerRef = useRef<number | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const featuredCardThumbRef = useRef<HTMLDivElement>(null);
  const copyBtnRef = useRef<HTMLButtonElement>(null);
  const dockReactRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    return () => {
      if (manualCopiedTimerRef.current !== null) {
        window.clearTimeout(manualCopiedTimerRef.current);
      }
    };
  }, []);

  const handleClosePreviewModal = useCallback(() => {
    setManualCopied(false);
    setDemoStage(6);
  }, []);

  const handleCopySiteLink = useCallback(async () => {
    const url = window.location.origin;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = url;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }
    setManualCopied(true);
    if (manualCopiedTimerRef.current !== null) {
      window.clearTimeout(manualCopiedTimerRef.current);
    }
    manualCopiedTimerRef.current = window.setTimeout(() => {
      setManualCopied(false);
      manualCopiedTimerRef.current = null;
    }, 1800);
  }, []);

  const [cursorCoords, setCursorCoords] = useState<{ x: number; y: number; op: number }>({
    x: 560,
    y: 220,
    op: 0,
  });

  useEffect(() => {
    if (demoPaused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timings = [1200, 900, 420, 1100, 950, 1400, 820, 2200];
    const id = window.setTimeout(() => {
      setDemoStage((s) => (s + 1) % 8);
    }, timings[demoStage]);
    return () => window.clearTimeout(id);
  }, [demoStage, demoPaused]);

  const modalOpen = demoStage >= 3 && demoStage <= 5;
  const isCopied = demoStage === 5 || manualCopied;
  const cursorDown = demoStage === 2 || demoStage === 5 || demoStage === 7;
  const dockBouncing = demoStage === 7;
  const featuredCourse = PUBLISHED_COURSES[1]; // Python من الصفر إلى الاحتراف

  const updateCursorTarget = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const stageRect = stage.getBoundingClientRect();
    const centerOf = (el: HTMLElement | null) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return {
        x: r.left - stageRect.left + r.width / 2,
        y: r.top - stageRect.top + r.height / 2,
      };
    };

    if (demoStage === 0) {
      const cardCenter = centerOf(featuredCardThumbRef.current);
      setCursorCoords({
        x: cardCenter ? cardCenter.x + 110 : stageRect.width * 0.62,
        y: cardCenter ? cardCenter.y + 40 : stageRect.height * 0.34,
        op: 0,
      });
    } else if (demoStage === 1 || demoStage === 2) {
      const p = centerOf(featuredCardThumbRef.current);
      if (p) setCursorCoords({ x: p.x, y: p.y, op: 1 });
    } else if (demoStage === 3) {
      const p = centerOf(copyBtnRef.current);
      if (p) setCursorCoords({ x: p.x + 85, y: p.y + 70, op: 1 });
    } else if (demoStage === 4 || demoStage === 5) {
      const p = centerOf(copyBtnRef.current);
      if (p) setCursorCoords({ x: p.x, y: p.y, op: 1 });
    } else {
      const p = centerOf(dockReactRef.current);
      if (p) setCursorCoords({ x: p.x, y: p.y, op: 1 });
    }
  }, [demoStage]);

  useEffect(() => {
    updateCursorTarget();
    const raf = window.requestAnimationFrame(updateCursorTarget);
    window.addEventListener("resize", updateCursorTarget);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", updateCursorTarget);
    };
  }, [updateCursorTarget]);

  const extraCourses =
    activeNav === "coming"
      ? COMING_SOON_COURSES
      : activeNav === "roadmap"
        ? ROADMAP_COURSES
        : PUBLISHED_COURSES.slice(0, 3);

  return (
    <section
      id="hero"
      aria-labelledby="hero-title"
      className="relative overflow-hidden bg-background pb-16 pt-24 sm:pt-28 md:pb-24"
    >
      {/* Live flowing silk ribbon shader canvas */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[820px] overflow-hidden">
        <SilkHeroBackground />
        <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-background via-background/80 to-transparent" />
      </div>

      <div className="relative z-10 mx-auto max-w-[1152px] px-4 sm:px-6">
        {/* Hero Copy */}
        <div className="mx-auto max-w-[880px] text-center">
          <h1
            id="hero-title"
            className="text-[36px] font-bold leading-[1.16] tracking-[-0.02em] text-foreground sm:text-[54px] md:text-[66px]"
          >
            {HERO_COPY.title}
          </h1>
          <p className="mx-auto mt-5 max-w-[660px] text-[16.5px] font-normal leading-[1.7] text-muted-foreground sm:text-[19px]">
            {HERO_COPY.description}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/register"
              className="inline-flex h-[46px] items-center gap-2 rounded-[10px] bg-primary px-6 text-[15px] font-medium text-primary-foreground shadow-[0_8px_24px_rgba(109,94,240,0.28)] transition-all hover:brightness-110 active:scale-[0.98]"
            >
              {HERO_COPY.ctaPrimary}
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/courses"
              className="flex h-[46px] items-center rounded-[10px] bg-foreground/[0.06] px-6 text-[15px] font-medium text-foreground backdrop-blur-sm transition-colors hover:bg-foreground/[0.1]"
            >
              {HERO_COPY.ctaSecondary}
            </Link>
          </div>

          {/* Learning capabilities */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-4 text-[13.5px] text-muted-foreground">
            {[HERO_COPY.freeNote, HERO_COPY.progress, HERO_COPY.apply].map((label) => (
              <span key={label} className="inline-flex items-center gap-1.5">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Check className="h-3 w-3" aria-hidden="true" />
                </span>
                {label}
              </span>
            ))}
          </div>
        </div>

        {/* Flat Hero Preview Window with choreographed g5-ap auto-play walkthrough */}
        <ScrollRiseWindow id="preview-app" className="relative mx-auto mt-12 scroll-mt-20 md:mt-14">
          <div
            ref={stageRef}
            onMouseEnter={() => setDemoPaused(true)}
            onMouseLeave={() => setDemoPaused(false)}
            className="relative"
          >
            {/* Animated auto-play demo cursor (.g5-ap-cursor + .g5-ap-ring) */}
            <div
              aria-hidden="true"
              className="g5-ap-cursor hidden md:block"
              style={{
                left: `${cursorCoords.x}px`,
                top: `${cursorCoords.y}px`,
                opacity: demoPaused ? 0 : cursorCoords.op,
                transform: `translate(-2px, -2px) scale(${cursorDown ? 0.88 : 1})`,
                transition:
                  "left 0.72s cubic-bezier(.65,0,.35,1), top 0.72s cubic-bezier(.65,0,.35,1), transform 0.16s ease, opacity 0.25s ease",
              }}
            >
              {cursorDown && <span key={`ring-${demoStage}`} className="g5-ap-ring" />}
              <svg width="20" height="22" viewBox="0 0 20 22" fill="none">
                <path
                  d="M2 1.5L17.5 11.2L10.4 12.6L7.2 19.5L2 1.5Z"
                  fill="#0b0c10"
                  stroke="#ffffff"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <div className="relative overflow-hidden rounded-[24px] border border-foreground/[0.08] bg-card/75 p-2.5 shadow-[0_32px_90px_-24px_rgba(15,23,42,0.16)] backdrop-blur-xl sm:rounded-[30px] sm:p-5 dark:border-white/[0.08] dark:bg-card/55 dark:shadow-[0_40px_100px_-20px_rgba(0,0,0,0.85)]">
              {/* Interactive Preview Modal overlay */}
              <div
                className={`absolute inset-0 z-40 hidden items-start justify-center bg-black/55 px-6 pt-16 backdrop-blur-[2px] transition-opacity duration-300 md:flex ${
                  modalOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
                }`}
                aria-hidden={!modalOpen}
              >
                <button
                  type="button"
                  aria-label="إغلاق المعاينة"
                  onClick={handleClosePreviewModal}
                  tabIndex={modalOpen ? 0 : -1}
                  className="absolute inset-0 cursor-default"
                />
                <div
                  role="dialog"
                  aria-modal="true"
                  aria-label={`معاينة ${featuredCourse.title}`}
                  className={`relative z-10 w-full max-w-[660px] overflow-hidden rounded-2xl border border-border bg-card shadow-2xl transition-all duration-300 ${
                    modalOpen ? "translate-y-0 scale-100" : "translate-y-4 scale-[0.97]"
                  }`}
                >
                  <div className="flex items-center justify-between border-b border-border bg-card px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-sky-500/15 font-mono text-[10px] font-bold text-sky-600 dark:text-sky-300">
                        PY
                      </span>
                      <div>
                        <p className="text-[13px] font-semibold leading-tight text-foreground">
                          {featuredCourse.title}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {featuredCourse.levelLabel} · {featuredCourse.durationHours} ساعات · مثال
                          توضيحي
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        ref={copyBtnRef}
                        type="button"
                        onClick={handleCopySiteLink}
                        className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-[12px] font-medium text-white transition-all hover:brightness-110 active:scale-[0.96] ${
                          isCopied ? "bg-emerald-600 scale-[0.97]" : "bg-primary"
                        }`}
                      >
                        {isCopied ? (
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        {isCopied ? "تم النسخ" : "نسخ رابط الموقع"}
                      </button>
                      <button
                        type="button"
                        onClick={handleClosePreviewModal}
                        aria-label="إغلاق المعاينة"
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  <div className="bidi-ltr h-[260px] bg-[#060812] p-6 text-left text-white">
                    <ComponentThumbnail variant="python" />
                  </div>
                </div>
              </div>

              <div className="flex overflow-hidden rounded-[16px] border border-border/80 bg-card sm:rounded-[20px]">
                {/* Right App Sidebar (RTL) */}
                <aside className="hidden w-[228px] shrink-0 flex-col border-l border-border/70 bg-background/60 p-3.5 md:flex">
                  <div className="mb-3 flex items-center gap-2 px-1">
                    <LogoIcon size={24} />
                    <span className="text-sm font-bold tracking-tight text-foreground">
                      Future<span className="text-primary ps-0.5">House</span>
                    </span>
                  </div>

                  <Link
                    href="/courses"
                    className="mb-3 flex h-8 w-full items-center justify-between rounded-[8px] bg-foreground/[0.045] px-2.5 text-[12.5px] text-muted-foreground transition-colors hover:bg-foreground/[0.075]"
                  >
                    <span className="flex items-center gap-2">
                      <Search className="h-3.5 w-3.5" aria-hidden="true" />
                      ابحث في الكورسات
                    </span>
                    <span className="bidi-ltr text-[11px] opacity-70">⌘K</span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => setActiveNav("home")}
                    className={`flex h-[32px] w-full items-center gap-2 rounded-[7px] px-2.5 text-[13px] transition-colors ${
                      activeNav === "home"
                        ? "bg-foreground/[0.07] font-medium text-foreground"
                        : "text-foreground/75 hover:bg-foreground/[0.04]"
                    }`}
                  >
                    <Home className="h-3.5 w-3.5" aria-hidden="true" />
                    الرئيسية
                  </button>

                  <p className="mb-1.5 mt-4 px-2.5 text-[11px] font-medium text-muted-foreground/80">
                    استكشف الأكاديمية
                  </p>

                  <ul className="space-y-0.5">
                    {SIDEBAR_ITEMS.map((item) => {
                      const Icon = item.icon;
                      const active = activeNav === item.id;
                      return (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => setActiveNav(item.id)}
                            className={`flex h-[32px] w-full items-center justify-between rounded-[7px] px-2.5 text-[13px] transition-colors ${
                              active
                                ? "bg-foreground/[0.07] font-medium text-foreground"
                                : "text-foreground/75 hover:bg-foreground/[0.04] hover:text-foreground"
                            }`}
                          >
                            <span className="flex items-center gap-2">
                              <Icon className="h-3.5 w-3.5 opacity-80" aria-hidden="true" />
                              {item.label}
                            </span>
                            <ChevronLeft className="h-3 w-3 opacity-35" aria-hidden="true" />
                          </button>
                        </li>
                      );
                    })}
                  </ul>

                  <div className="mt-auto flex items-center justify-between pt-8 text-[12px] text-muted-foreground">
                    <Link
                      href="/contact"
                      className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-muted"
                      aria-label="المساعدة"
                    >
                      <CircleHelp className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                    <Link
                      href="/dashboard"
                      className="flex items-center gap-1 rounded-md px-2 py-1 text-[12px] font-medium text-foreground/80 hover:bg-muted"
                    >
                      <PlayCircle className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                      لوحة الطالب
                    </Link>
                  </div>
                </aside>

                {/* Main Feed Content */}
                <div className="min-w-0 flex-1 bg-card pb-12">
                  {/* Top Bar */}
                  <div className="flex h-12 items-center justify-between border-b border-border/60 px-4 sm:px-6">
                    <div className="flex items-center gap-2 md:hidden">
                      <LogoIcon size={22} />
                      <span className="text-sm font-bold tracking-tight text-foreground">
                        Future<span className="text-primary ps-0.5">House</span>
                      </span>
                    </div>
                    <div className="mr-auto flex items-center gap-3">
                      <Link
                        href="/courses"
                        className="text-muted-foreground hover:text-foreground md:hidden"
                        aria-label="بحث"
                      >
                        <Search className="h-4 w-4" aria-hidden="true" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => setActiveNav("bookmarks")}
                        className="text-muted-foreground transition-colors hover:text-foreground"
                        aria-label="قائمة المذاكرة"
                      >
                        <Bookmark className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <Link
                        href="/login"
                        aria-label="حساب الطالب"
                        className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-primary to-sky-400 text-[10px] font-bold text-white ring-1 ring-black/10"
                      >
                        س
                      </Link>
                    </div>
                  </div>

                  {/* Feed Rows */}
                  <div className="space-y-8 p-4 sm:p-6">
                    {/* Top Published Courses (Rank Watermarks 1-4) */}
                    <div>
                      <div className="mb-3 flex items-end justify-between gap-4">
                        <div>
                          <h3 className="text-[16.5px] font-semibold text-foreground">
                            دورات برمجية تطبيقية بالعربية
                          </h3>
                          <p className="text-[12.5px] text-muted-foreground">
                            معاينة تفاعلية للمسارات المتاحة على المنصة
                          </p>
                        </div>
                        <Link
                          href="/courses"
                          className="flex shrink-0 items-center gap-0.5 text-[12px] font-medium text-muted-foreground hover:text-foreground"
                        >
                          عرض الكل
                          <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </div>

                      <div className="fx-focus flex gap-4 overflow-x-auto pb-1">
                        {PUBLISHED_COURSES.map((course) => (
                          <Link
                            key={course.id}
                            href="/courses"
                            className="fx-tile group relative flex w-[238px] shrink-0 flex-col pr-6 text-right sm:w-[252px]"
                          >
                            <span
                              className="pointer-events-none absolute -right-0.5 top-8 select-none text-[82px] font-bold leading-none text-foreground/[0.08] dark:text-foreground/[0.11]"
                              aria-hidden="true"
                            >
                              {course.rank}
                            </span>
                            <div
                              ref={
                                course.id === featuredCourse.id ? featuredCardThumbRef : undefined
                              }
                              className="relative z-10 h-[126px] w-full overflow-hidden rounded-[12px] border border-black/10 bg-black shadow-sm transition-all duration-300 group-hover:-translate-y-0.5 group-hover:shadow-md dark:border-white/10"
                            >
                              <ComponentThumbnail variant={course.variant} />
                            </div>
                            <p className="relative z-10 mt-2 truncate text-[12.5px] font-semibold text-foreground">
                              {course.title}
                            </p>
                            <p className="relative z-10 text-[11px] text-muted-foreground">
                              {course.levelLabel} · {course.durationHours} ساعات
                            </p>
                          </Link>
                        ))}
                      </div>
                    </div>

                    {/* Coming Soon Courses */}
                    <div>
                      <div className="mb-3 flex items-end justify-between gap-4">
                        <div>
                          <h3 className="text-[16.5px] font-semibold text-foreground">
                            قريباً على المنصة
                          </h3>
                          <p className="text-[12.5px] text-muted-foreground">
                            مسارات متخصصة قيد التسجيل والإعداد الهندسي
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveNav("coming")}
                          className="flex shrink-0 items-center gap-0.5 text-[12px] font-medium text-muted-foreground hover:text-foreground"
                        >
                          التفاصيل
                          <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="fx-focus flex gap-4 overflow-x-auto pb-1">
                        {COMING_SOON_COURSES.map((course) => (
                          <Link
                            key={course.id}
                            href="/courses"
                            className="fx-tile group flex w-[225px] shrink-0 flex-col text-right"
                          >
                            <div className="h-[118px] w-full overflow-hidden rounded-[12px] border border-black/10 bg-black shadow-sm transition-all duration-300 group-hover:-translate-y-0.5 dark:border-white/10">
                              <ComponentThumbnail variant={course.variant} />
                            </div>
                            <p className="mt-2 truncate text-[12.5px] font-semibold text-foreground">
                              {course.title}
                            </p>
                            <p className="text-[11px] text-muted-foreground">
                              {course.levelLabel} · {course.durationHours} ساعات · قريباً
                            </p>
                          </Link>
                        ))}
                      </div>
                    </div>

                    {/* Categories Grid */}
                    <div>
                      <div className="mb-3 flex items-center justify-between">
                        <h3 className="text-[16.5px] font-semibold text-foreground">
                          الأقسام والمستويات
                        </h3>
                        <Link
                          href="/courses"
                          className="flex items-center gap-0.5 text-[12px] font-medium text-muted-foreground hover:text-foreground"
                        >
                          جميع الكورسات
                          <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </div>

                      <div className="grid gap-6 md:grid-cols-2">
                        {CATEGORY_GROUPS.map((group) => (
                          <div key={group.label}>
                            <p className="mb-2 text-[11.5px] font-medium text-muted-foreground">
                              {group.label}
                            </p>
                            <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
                              {group.items.map((cat) => {
                                const Icon = CAT_ICONS[cat.icon] || Sparkles;
                                return (
                                  <Link
                                    key={cat.name}
                                    href="/courses"
                                    className="flex items-center gap-2 rounded-md py-1 text-right text-[12.5px] text-foreground/85 transition-colors hover:text-foreground"
                                  >
                                    <Icon
                                      className="h-3.5 w-3.5 shrink-0 text-muted-foreground"
                                      aria-hidden="true"
                                    />
                                    <span className="truncate font-medium">{cat.name}</span>
                                    {cat.count && (
                                      <span className="bidi-ltr text-[11px] text-muted-foreground">
                                        {cat.count}
                                      </span>
                                    )}
                                  </Link>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Extra filtered view when user switches sidebar tab */}
                    {activeNav !== "home" && (
                      <div className="grid gap-4 border-t border-border/60 pt-6 sm:grid-cols-3">
                        {extraCourses.map((course) => (
                          <Link
                            key={course.id}
                            href="/courses"
                            className="group overflow-hidden rounded-xl border border-border bg-background/60 p-2 text-right transition-all hover:border-foreground/20"
                          >
                            <div className="h-24 overflow-hidden rounded-lg">
                              <ComponentThumbnail variant={course.variant} />
                            </div>
                            <p className="mt-2 truncate text-[12.5px] font-semibold text-foreground">
                              {course.title}
                            </p>
                            <p className="text-[11px] text-muted-foreground">
                              {course.levelLabel} · {course.statusLabel}
                            </p>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Floating Quick-Stack Dock with official language icons, brand colors & .g5p-bounce / .g5cc-peek */}
            <div className="bidi-ltr relative z-20 mx-auto -mt-7 flex w-fit items-end gap-2.5 rounded-[20px] border border-white/40 bg-zinc-500/45 px-3 py-2 shadow-[0_18px_40px_rgba(0,0,0,0.22)] backdrop-blur-xl dark:border-white/15 dark:bg-zinc-900/70">
              {DOCK_STACK.map((app) => {
                const { Icon } = app;
                const isActive = hoveredDock === app.name || (dockBouncing && app.name === "React");
                const isBounce = dockBouncing && app.name === "React";
                return (
                  <Link
                    key={app.name}
                    ref={app.name === "React" ? dockReactRef : undefined}
                    href={app.href}
                    onMouseEnter={() => setHoveredDock(app.name)}
                    className={`group relative flex flex-col items-center focus:outline-none ${
                      isBounce ? "g5p-bounce" : ""
                    }`}
                    aria-label={app.name}
                  >
                    {isActive && (
                      <span
                        className={`g5cc-peek absolute -top-9 inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1 text-[11px] font-semibold shadow-md backdrop-blur-md ${app.tooltipStyle}`}
                      >
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: app.dotColor }}
                        />
                        {app.name}
                      </span>
                    )}
                    <span
                      className={`flex items-center justify-center rounded-[12px] shadow-lg ring-1 transition-all duration-200 ${app.tileStyle} ${app.ringStyle} ${
                        isActive ? "h-12 w-12 -translate-y-1.5" : "h-10 w-10"
                      }`}
                    >
                      <Icon
                        className={`transition-all duration-200 ${isActive ? "h-7 w-7" : "h-6 w-6"}`}
                      />
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </ScrollRiseWindow>
      </div>
    </section>
  );
}

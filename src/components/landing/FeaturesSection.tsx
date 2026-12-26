"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Code2,
  Database,
  Globe,
  Hand,
  Layers,
  Lock,
  Mic,
  MicOff,
  Play,
  PlayCircle,
  Plus,
  Search,
  Server,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Terminal,
  Users,
  Video,
  X,
} from "lucide-react";
import { PUBLISHED_COURSES, WORKSPACE_THEMES } from "./landingCatalog";
import { RevealCard, RevealTitle, ScrollParallaxSilk, TiltCard } from "./MotionPrimitives";
import { SilkHeroBackground } from "./SilkHeroBackground";

/* ═══════════════════════════════════════════════════════════════════
 * Section 1: MoreThanComponentsSection ("أكثر من مجرد فيديوهات مسجلة")
 * ═══════════════════════════════════════════════════════════════════ */

const SKILL_TOPICS = [
  { name: "python اساسيات oop flask", label: "Python", Icon: Terminal },
  { name: "javascript es6 async promises", label: "JS", Icon: Code2 },
  { name: "react hooks components state", label: "React", Icon: Layers },
  { name: "nextjs app router rsc ssr", label: "Next.js", Icon: Globe },
  { name: "sql postgresql indexing", label: "SQL", Icon: Database },
  { name: "laravel api sanctum spatie", label: "Laravel", Icon: Server },
  { name: "docker kubernetes devops cicd", label: "Docker", Icon: ShieldCheck },
  { name: "flutter dart mobile ios android", label: "Flutter", Icon: Smartphone },
  { name: "auth security sanctum jwt", label: "Security", Icon: Lock },
  { name: "zoom live review", label: "Live", Icon: Video },
];

const THEME_PROGRESS_SETS: Record<string, { pct: string; bars: number[]; lessons: string }> = {
  obsidian: {
    pct: "84%",
    bars: [38, 64, 52, 82, 70, 92, 100],
    lessons: "+18 درس مكتمل مع اجتياز الاختبارات",
  },
  indigo: {
    pct: "91%",
    bars: [48, 72, 60, 88, 78, 95, 100],
    lessons: "+22 درس مكتمل · مستوى متقدم",
  },
  emerald: {
    pct: "76%",
    bars: [32, 54, 46, 70, 62, 84, 94],
    lessons: "+14 درس مكتمل · تقدّم مستمر",
  },
  coral: {
    pct: "88%",
    bars: [42, 68, 58, 76, 86, 90, 98],
    lessons: "+20 درس مكتمل · سلسلة 12 يوماً",
  },
};

const ZOOM_SLIDES = [
  {
    src: "/zoom-slide-1.jpg",
    alt: "مكالمة Zoom جماعية مباشرة بين المدرب والطلاب",
    position: "object-center",
  },
  {
    src: "/zoom-slide-2.jpg",
    alt: "مدرب يشرح الكود مباشرة عبر مشاركة الشاشة",
    position: "object-center",
  },
  {
    src: "/zoom-slide-3.jpg",
    alt: "طالب يشارك ويرفع يده في جلسة برمجية تفاعلية",
    position: "object-center",
  },
];

const PROGRESS_MODULES = [
  { label: "أساسيات المسار", meta: "6 دروس" },
  { label: "التطبيق العملي", meta: "8 دروس" },
  { label: "المشروع النهائي", meta: "4 دروس" },
];

function CourseProgressPreview() {
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      setStep((s) => (s + 1) % 3);
    }, 2200);
    return () => window.clearInterval(id);
  }, [paused]);

  const completed = step + 1;
  const pct = completed === 3 ? 100 : Math.round((completed / 3) * 100);
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative flex h-[210px] flex-col justify-between overflow-hidden rounded-[14px] bg-gradient-to-br from-[#07102c] via-[#0b1947] to-[#04060d] p-4 text-white"
    >
      <div className="flex items-center justify-between gap-3 rounded-xl border border-white/12 bg-white/[0.05] px-3.5 py-2.5 backdrop-blur-md">
        <div className="text-start">
          <p className="text-[11px] text-sky-200/75">تقدّم الدورة</p>
          <p className="mt-0.5 text-[18px] font-bold leading-none tabular-nums">
            {completed} <span className="text-[12px] font-normal text-white/50">/ 3 وحدات</span>
          </p>
        </div>

        <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
          <svg className="h-14 w-14 -rotate-90" viewBox="0 0 64 64" aria-hidden="true">
            <circle
              cx="32"
              cy="32"
              r={radius}
              fill="none"
              stroke="rgba(255,255,255,0.14)"
              strokeWidth="5"
            />
            <circle
              cx="32"
              cy="32"
              r={radius}
              fill="none"
              stroke={pct === 100 ? "#34d399" : "#38bdf8"}
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              style={{
                transition:
                  "stroke-dashoffset 650ms cubic-bezier(0.22, 1, 0.36, 1), stroke 400ms ease",
              }}
            />
          </svg>
          <span className="bidi-ltr absolute font-mono text-[11px] font-bold tabular-nums text-white">
            {pct}%
          </span>
        </div>
      </div>

      <div className="space-y-1.5">
        {PROGRESS_MODULES.map((mod, idx) => {
          const done = idx <= step;
          return (
            <div
              key={mod.label}
              className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-[11.5px] transition-all duration-400 ${
                done
                  ? "border-emerald-400/25 bg-emerald-500/12 text-white"
                  : "border-white/10 bg-white/[0.03] text-white/55"
              }`}
            >
              <span className="flex items-center gap-2">
                <span
                  className={`flex h-4 w-4 items-center justify-center rounded-full transition-all duration-300 ${
                    done
                      ? "scale-100 bg-emerald-400 text-[#04111d]"
                      : "scale-95 border border-white/30"
                  }`}
                >
                  {done && <CheckCircle2 className="h-3 w-3" aria-hidden="true" />}
                </span>
                <span className={done ? "font-medium" : ""}>{mod.label}</span>
              </span>
              <span className="text-[10px] text-white/50">{mod.meta}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function LiveZoomPreview() {
  const [stage, setStage] = useState(0);
  const [slideIdx, setSlideIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  const boxRef = useRef<HTMLDivElement>(null);
  const micRef = useRef<HTMLSpanElement>(null);
  const handRef = useRef<HTMLSpanElement>(null);
  const joinRef = useRef<HTMLSpanElement>(null);
  const [cursor, setCursor] = useState<{ x: number; y: number; op: number }>({
    x: 160,
    y: 120,
    op: 0,
  });

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timings = [1500, 950, 1200, 1000, 1800];
    const id = window.setTimeout(() => {
      setStage((s) => (s + 1) % 5);
    }, timings[stage]);
    return () => window.clearTimeout(id);
  }, [stage, paused]);

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      setSlideIdx((idx) => (idx + 1) % ZOOM_SLIDES.length);
    }, 3800);
    return () => window.clearInterval(id);
  }, [paused]);

  const updateCursor = useCallback(() => {
    const box = boxRef.current;
    if (!box) return;
    const br = box.getBoundingClientRect();
    const centerOf = (el: HTMLElement | null) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: r.left - br.left + r.width / 2, y: r.top - br.top + r.height / 2 };
    };
    if (stage === 0) {
      setCursor({ x: br.width * 0.72, y: br.height * 0.44, op: 0 });
    } else if (stage === 1) {
      const p = centerOf(micRef.current);
      if (p) setCursor({ x: p.x, y: p.y, op: 1 });
    } else if (stage === 2) {
      const p = centerOf(handRef.current);
      if (p) setCursor({ x: p.x, y: p.y, op: 1 });
    } else {
      const p = centerOf(joinRef.current);
      if (p) setCursor({ x: p.x, y: p.y, op: 1 });
    }
  }, [stage]);

  useEffect(() => {
    updateCursor();
    const raf = window.requestAnimationFrame(updateCursor);
    window.addEventListener("resize", updateCursor);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", updateCursor);
    };
  }, [updateCursor]);

  const micActive = stage >= 1 && stage <= 4;
  const handRaised = stage === 2;
  const isJoined = stage === 4;
  const isClicking = stage === 1 || stage === 2 || stage === 4;

  return (
    <div
      ref={boxRef}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className={`relative h-[210px] overflow-hidden rounded-[14px] bg-[#040914] ring-1 transition-all duration-300 ${
        isJoined ? "ring-emerald-400/70" : "ring-white/10"
      }`}
    >
      {ZOOM_SLIDES.map((slide, idx) => {
        const active = idx === slideIdx;
        return (
          <Image
            key={slide.src}
            src={slide.src}
            alt={slide.alt}
            fill
            loading="lazy"
            sizes="(max-width: 768px) 100vw, 520px"
            className={`object-cover ${slide.position} will-change-[opacity,transform] ${
              active ? "scale-100 opacity-100" : "scale-[1.05] opacity-0"
            }`}
            style={{
              transition:
                "opacity 1200ms cubic-bezier(0.4, 0, 0.2, 1), transform 3800ms cubic-bezier(0.22, 1, 0.36, 1)",
            }}
          />
        );
      })}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-black/25" />

      <div
        className="pointer-events-none absolute bottom-[52px] start-3 z-10 flex items-center gap-1"
        aria-hidden="true"
      >
        {ZOOM_SLIDES.map((slide, idx) => {
          const active = idx === slideIdx;
          return (
            <span
              key={slide.src}
              className={`relative h-1 overflow-hidden rounded-full bg-white/40 transition-all duration-500 ${
                active ? "w-5" : "w-1.5"
              }`}
            >
              {active && (
                <span
                  key={`dot-${slideIdx}`}
                  className="g-step-fill absolute inset-0 rounded-full bg-white"
                  style={{
                    animationDuration: "3800ms",
                    animationPlayState: paused ? "paused" : "running",
                  }}
                />
              )}
            </span>
          );
        })}
      </div>

      <div className="pointer-events-none absolute inset-x-3 top-3 flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-black/60 px-2.5 py-1 text-[10.5px] font-medium text-white backdrop-blur-md">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rose-500" />
          Zoom
          <span className="me-0.5 inline-flex h-2.5 items-end gap-[2px]" aria-hidden="true">
            <span className="fh-eq-bar h-full w-[2px] rounded-full bg-emerald-400" />
            <span
              className="fh-eq-bar h-full w-[2px] rounded-full bg-emerald-400"
              style={{ animationDelay: "0.25s" }}
            />
            <span
              className="fh-eq-bar h-full w-[2px] rounded-full bg-emerald-400"
              style={{ animationDelay: "0.45s" }}
            />
          </span>
        </span>

        <span className="bidi-ltr inline-flex items-center gap-1 rounded-full bg-black/60 px-2 py-1 font-mono text-[10px] font-medium text-white/90 backdrop-blur-md">
          <Users className="h-3 w-3 text-sky-300" aria-hidden="true" />
          24
        </span>
      </div>

      {handRaised && (
        <span
          key={`hand-${stage}`}
          aria-hidden="true"
          className="fh-float-hand pointer-events-none absolute bottom-14 left-1/2 z-20 -translate-x-1/2 rounded-full border border-white/25 bg-black/65 px-2.5 py-1 text-[13px] shadow-lg backdrop-blur-md"
        >
          ✋
        </span>
      )}

      <div className="bidi-ltr pointer-events-none absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-white/20 bg-black/60 px-2 py-1.5 shadow-xl backdrop-blur-md">
        <span
          ref={micRef}
          className={`flex h-7 w-7 items-center justify-center rounded-full transition-colors duration-200 ${
            micActive ? "bg-emerald-500/90 text-white" : "bg-white/15 text-white/85"
          }`}
        >
          {micActive ? (
            <Mic className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <MicOff className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </span>
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 text-white/90">
          <Video className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
        <span
          ref={handRef}
          className={`flex h-7 w-7 items-center justify-center rounded-full transition-colors duration-200 ${
            handRaised ? "bg-warning text-black" : "bg-white/15 text-white/85"
          }`}
        >
          <Hand className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
        <span
          ref={joinRef}
          className={`inline-flex h-7 items-center gap-1 rounded-full px-3 text-[11px] font-semibold text-white transition-all duration-200 ${
            isJoined ? "scale-[0.97] bg-emerald-500" : "bg-primary"
          }`}
        >
          {isJoined && <Check className="h-3 w-3" aria-hidden="true" />}
          {isJoined ? "متصل" : "انضم"}
        </span>
      </div>

      <div
        aria-hidden="true"
        className="g5-ap-cursor z-30"
        style={{
          left: `${cursor.x}px`,
          top: `${cursor.y}px`,
          opacity: paused ? 0 : cursor.op,
          transform: `translate(-2px, -2px) scale(${isClicking ? 0.86 : 1})`,
          transition:
            "left 0.6s cubic-bezier(.65,0,.35,1), top 0.6s cubic-bezier(.65,0,.35,1), transform 0.16s ease, opacity 0.25s ease",
        }}
      >
        {isClicking && <span key={`zring-${stage}`} className="g5-ap-ring" />}
        <svg width="16" height="18" viewBox="0 0 20 22" fill="none">
          <path
            d="M2 1.5L17.5 11.2L10.4 12.6L7.2 19.5L2 1.5Z"
            fill="#0b0c10"
            stroke="#ffffff"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
 * Section 2: BuiltForShippingSection ("المنهجية الهندسية في التدريب")
 * ═══════════════════════════════════════════════════════════════════ */

const PLAYER_STEPS = [
  { pct: 34, label: "حفظ تلقائي عند الدقيقة 14:22" },
  { pct: 68, label: "فتح الدرس التالي بعد الاجتياز" },
  { pct: 100, label: "اكتمال الوحدة وتحديث التقدم" },
];

function StructuredPlayerCard() {
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      setStep((s) => (s + 1) % (PLAYER_STEPS.length + 1));
    }, 1600);
    return () => window.clearInterval(id);
  }, [paused]);

  const currentPct =
    step === 0 ? 12 : PLAYER_STEPS[Math.min(step - 1, PLAYER_STEPS.length - 1)].pct;

  return (
    <TiltCard className="flex h-[360px] flex-col justify-between overflow-hidden rounded-[22px] bg-gradient-to-b from-[#bd7153] via-[#c77454] to-[#c96e4b] p-6 text-white shadow-sm hover:shadow-xl">
      <div
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className="rounded-2xl border border-white/20 bg-black/20 p-4 text-[12px] leading-relaxed backdrop-blur-md"
      >
        <div className="flex items-center justify-between text-white/90">
          <span className="font-medium">مشغل الدرس المحكوم</span>
          <span className="bidi-ltr font-mono text-[11px] font-semibold tabular-nums">
            {currentPct}%
          </span>
        </div>

        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/25">
          <div
            className="h-full rounded-full bg-white transition-all duration-700 ease-out"
            style={{ width: `${currentPct}%` }}
          />
        </div>

        <div className="mt-3.5 space-y-2 border-b border-white/15 pb-3">
          {PLAYER_STEPS.map((item, idx) => {
            const visible = idx < step;
            return (
              <div
                key={item.label}
                className={`flex items-center gap-2 text-[11.5px] transition-all duration-500 ease-out ${
                  visible
                    ? "translate-y-0 text-white opacity-100"
                    : "translate-y-1.5 text-white/60 opacity-35"
                }`}
              >
                <span
                  className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full transition-all duration-300 ${
                    visible
                      ? "scale-100 bg-emerald-400 text-[#052e16]"
                      : "scale-90 border border-white/35"
                  }`}
                >
                  {visible && <Check className="h-2.5 w-2.5 stroke-[3]" aria-hidden="true" />}
                </span>
                <span className="truncate">{item.label}</span>
              </div>
            );
          })}
        </div>

        <div className="bidi-ltr mt-2.5 flex items-center gap-1.5 font-mono text-[10.5px] text-white/80">
          <span className="text-emerald-300">&gt;</span>
          <span className="truncate">
            {step === 3 ? "lesson.completed = True" : "player.sync(progress)"}
          </span>
          <span className="inline-block h-3 w-1.5 animate-pulse bg-white/90" aria-hidden="true" />
        </div>
      </div>

      <div>
        <div className="flex items-center gap-2 text-[16px] font-semibold">
          <PlayCircle className="h-4 w-4" aria-hidden="true" />
          مسارات مهيكلة ومشغل متطور
        </div>
        <p className="mt-1.5 text-[13px] leading-relaxed text-white/85">
          دروس متسلسلة خطوة بخطوة مع حفظ تلقائي لنقاط التوقف ونسبة الإنجاز الفعلية لكل درس.
        </p>
      </div>
    </TiltCard>
  );
}

const PASS_CODE = "return round(price * (1 - pct / 100), 2)";
const FAIL_CODE = "return round(price - pct, 2)";

function CodeQuizRunnerCard() {
  const [mode, setMode] = useState<"pass" | "fail">("pass");
  const [phase, setPhase] = useState<0 | 1 | 2>(0);
  const [typedLen, setTypedLen] = useState(0);
  const [paused, setPaused] = useState(false);

  const cardRef = useRef<HTMLDivElement>(null);
  const runBtnRef = useRef<HTMLButtonElement>(null);
  const [cursor, setCursor] = useState<{ x: number; y: number; op: number }>({
    x: 90,
    y: 70,
    op: 0,
  });

  const targetCode = mode === "pass" ? PASS_CODE : FAIL_CODE;

  useEffect(() => {
    if (paused || phase !== 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTypedLen(targetCode.length);
      setPhase(2);
      return;
    }
    if (typedLen < targetCode.length) {
      const id = window.setTimeout(() => {
        setTypedLen((n) => n + 1);
      }, 42);
      return () => window.clearTimeout(id);
    }
    const id = window.setTimeout(() => setPhase(1), 320);
    return () => window.clearTimeout(id);
  }, [paused, phase, typedLen, targetCode.length]);

  useEffect(() => {
    if (paused || phase === 0) return;
    const id = window.setTimeout(
      () => {
        if (phase === 1) {
          setPhase(2);
        } else {
          setMode((m) => (m === "pass" ? "fail" : "pass"));
          setTypedLen(0);
          setPhase(0);
        }
      },
      phase === 1 ? 750 : 2100,
    );
    return () => window.clearTimeout(id);
  }, [paused, phase]);

  const updateCursor = useCallback(() => {
    const card = cardRef.current;
    const btn = runBtnRef.current;
    if (!card || !btn) return;
    const cr = card.getBoundingClientRect();
    const br = btn.getBoundingClientRect();
    if (phase === 0) {
      setCursor({ x: cr.width * 0.48, y: cr.height * 0.56, op: 0 });
    } else {
      setCursor({
        x: br.left - cr.left + br.width / 2,
        y: br.top - cr.top + br.height / 2,
        op: 1,
      });
    }
  }, [phase]);

  useEffect(() => {
    updateCursor();
    const raf = window.requestAnimationFrame(updateCursor);
    window.addEventListener("resize", updateCursor);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", updateCursor);
    };
  }, [updateCursor]);

  const showResult = phase === 2;
  const isPass = mode === "pass";

  return (
    <TiltCard className="relative flex h-[360px] flex-col justify-between overflow-hidden rounded-[22px] bg-[#1e2d9e] p-6 text-white shadow-sm hover:shadow-xl">
      <div className="pointer-events-none absolute inset-0 opacity-95">
        <SilkHeroBackground darkOnly />
      </div>

      <div
        ref={cardRef}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className="relative z-10 overflow-hidden rounded-2xl border border-white/50 bg-white p-3.5 text-zinc-900 shadow-2xl"
      >
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] font-semibold text-primary">اختبار وحدة · pytest</p>
          <span className="bidi-ltr font-mono text-[10px] text-zinc-400">
            <span className="text-emerald-600">{showResult ? (isPass ? "+2" : "+1") : "+1"}</span>{" "}
            <span className="text-rose-500">{showResult && !isPass ? "-1" : "-0"}</span>
          </span>
        </div>

        <div className="bidi-ltr mt-2 overflow-hidden rounded-xl border border-zinc-200 bg-zinc-50 font-mono text-[9.5px] leading-[1.6]">
          <div className="flex items-center justify-between border-b border-zinc-200 bg-zinc-100/80 px-2.5 py-1 text-[9.5px] text-zinc-500">
            <span>pricing/test_discount.py</span>
            <span className="text-zinc-400">Python 3.12</span>
          </div>
          <div className="px-2.5 py-1.5 text-zinc-600">
            <div className="text-zinc-500">def apply_discount(price, pct):</div>
            <div
              className={`-mx-2.5 truncate px-2.5 transition-colors duration-300 ${
                showResult
                  ? isPass
                    ? "bg-emerald-100/90 text-emerald-900"
                    : "bg-rose-100/90 text-rose-900"
                  : "bg-transparent text-zinc-800"
              }`}
            >
              <span className="me-1 select-none opacity-65">
                {showResult ? (isPass ? "+" : "-") : " "}
              </span>
              <span>{targetCode.slice(0, typedLen)}</span>
              {phase === 0 && (
                <span className="ms-0.5 inline-block h-3 w-[2px] animate-pulse bg-primary align-middle" />
              )}
            </div>
            <div className="mt-1 border-t border-zinc-200/80 pt-1 text-[9px] text-zinc-500">
              assert apply_discount(200, 20) == 160.0
            </div>
          </div>
        </div>

        <div className="mt-2.5 flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 text-[10px] font-medium transition-colors duration-300 ${
              showResult ? (isPass ? "text-emerald-600" : "text-rose-600") : "text-zinc-500"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full transition-colors duration-300 ${
                showResult ? (isPass ? "bg-emerald-500" : "bg-rose-500") : "bg-zinc-300"
              }`}
            />
            {showResult ? (
              isPass ? (
                <span className="inline-flex items-center gap-1">
                  2/2 نجح · 18ms
                  <Check className="h-3 w-3" aria-hidden="true" />
                </span>
              ) : (
                <span className="inline-flex items-center gap-1">
                  فشل · الناتج 180.0 بدل 160.0
                  <X className="h-3 w-3" aria-hidden="true" />
                </span>
              )
            ) : (
              "جاهز لتشغيل pytest"
            )}
          </span>

          <button
            ref={runBtnRef}
            type="button"
            onClick={() => {
              setTypedLen(targetCode.length);
              setPhase(2);
            }}
            className={`inline-flex h-7 cursor-pointer items-center gap-1 rounded-full px-3 text-[10.5px] font-semibold text-white transition-all ${
              showResult
                ? isPass
                  ? "scale-[0.97] bg-emerald-600"
                  : "scale-[0.97] bg-rose-600"
                : "bg-zinc-900 hover:bg-zinc-800"
            }`}
          >
            <Play className="h-2.5 w-2.5 fill-current" aria-hidden="true" />
            تشغيل
          </button>
        </div>

        <div
          aria-hidden="true"
          className="g5-ap-cursor z-30"
          style={{
            left: `${cursor.x}px`,
            top: `${cursor.y}px`,
            opacity: paused ? 0 : cursor.op,
            transform: `translate(-2px, -2px) scale(${phase === 2 ? 0.85 : 1})`,
            transition:
              "left 0.58s cubic-bezier(.65,0,.35,1), top 0.58s cubic-bezier(.65,0,.35,1), transform 0.16s ease, opacity 0.25s ease",
          }}
        >
          {phase === 2 && <span key={`run-${mode}`} className="g5-ap-ring" />}
          <svg width="16" height="18" viewBox="0 0 20 22" fill="none">
            <path
              d="M2 1.5L17.5 11.2L10.4 12.6L7.2 19.5L2 1.5Z"
              fill="#0b0c10"
              stroke="#ffffff"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>

      <div className="relative z-10">
        <div className="flex items-center gap-2 text-[16px] font-semibold">
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          مهام واختبارات اجتياز
        </div>
        <p className="mt-1.5 text-[13px] leading-relaxed text-white/85">
          تطبيقات واختبارات تفاعلية بعد كل مفهوم لضمان ترسيخ الفهم قبل الانتقال للمرحلة التالية.
        </p>
      </div>
    </TiltCard>
  );
}

const PYTHON_SAMPLE = `class StudentProgress:
    def __init__(self, course: str):
        self.course = course
        self.completed = set()

    def pass_quiz(self, lesson_id: int, score: int):
        if score >= 70:
            self.completed.add(lesson_id)
            return True
        return False`;

const QUIZ_OPTIONS = ["int", "float", "str", "bool"];

export default function FeaturesSection() {
  const [courseIdx, setCourseIdx] = useState(0);
  const [themeIdx, setThemeIdx] = useState(0);
  const [themePaused, setThemePaused] = useState(false);
  const [topicQuery, setTopicQuery] = useState("");

  const [islandTab, setIslandTab] = useState<"code" | "quiz">("code");
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [tasks, setTasks] = useState([
    { name: "مقدمة وتثبيت البيئة (معاينة مجانية)", done: true },
    { name: "المتغيرات وأنواع البيانات + اختبار", done: true },
    { name: "الشروط والحلقات + اختبار", done: false },
  ]);
  const [newTask, setNewTask] = useState("");
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      setCourseIdx((prev) => (prev + 1) % PUBLISHED_COURSES.length);
    }, 4800);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (themePaused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      setThemeIdx((prev) => (prev + 1) % WORKSPACE_THEMES.length);
    }, 2600);
    return () => window.clearInterval(id);
  }, [themePaused]);

  const activeCourse = PUBLISHED_COURSES[courseIdx];
  const activeTheme = WORKSPACE_THEMES[themeIdx] || WORKSPACE_THEMES[0];
  const themeMetrics =
    THEME_PROGRESS_SETS[activeTheme.id] || Object.values(THEME_PROGRESS_SETS)[themeIdx % 4];

  const filteredTopics = useMemo(() => {
    const q = topicQuery.trim().toLowerCase();
    if (!q) return SKILL_TOPICS;
    return SKILL_TOPICS.filter((t) => t.name.includes(q) || t.label.toLowerCase().includes(q));
  }, [topicQuery]);

  const toggleTask = (idx: number) => {
    setTasks((prev) => prev.map((t, i) => (i === idx ? { ...t, done: !t.done } : t)));
  };

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    const v = newTask.trim();
    if (!v) return;
    setTasks((prev) => [...prev, { name: v, done: false }]);
    setNewTask("");
    setAdding(false);
  };

  return (
    <>
      {/* MoreThanComponentsSection */}
      <section
        id="methodology"
        aria-labelledby="methodology-title"
        className="relative scroll-mt-20 overflow-hidden border-t border-border/60 bg-background py-20 md:py-24"
      >
        <ScrollParallaxSilk className="pointer-events-none absolute inset-x-0 -top-20 h-96 opacity-75">
          <SilkHeroBackground subtle />
        </ScrollParallaxSilk>

        <div className="relative z-10 mx-auto max-w-[1152px] px-4 sm:px-6">
          <RevealTitle className="mb-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2
                id="methodology-title"
                className="text-[32px] font-bold leading-[1.15] tracking-[-0.02em] text-foreground sm:text-[42px]"
              >
                أكثر من مجرد فيديوهات مسجلة
              </h2>
              <p className="mt-2.5 max-w-[460px] text-[15.5px] leading-[1.6] text-muted-foreground">
                أقسام مرتّبة، مشغل محكوم، اختبارات اجتياز، متابعة للتقدم، ولقاءات حية — كلها في بيئة
                عربية واحدة.
              </p>
            </div>
            <Link
              href="/courses"
              className="inline-flex h-10 shrink-0 items-center rounded-[10px] bg-foreground/[0.06] px-4 text-[13.5px] font-medium text-foreground transition-colors hover:bg-foreground/[0.1]"
            >
              استعرض المسارات
            </Link>
          </RevealTitle>

          {/* Row 1: 2-column Bento */}
          <div className="grid gap-4 md:grid-cols-2">
            {/* Card 1: Curriculum Carousel with .g-swap & .g-step-fill */}
            <RevealCard delay={0.05}>
              <article className="flex h-full flex-col overflow-hidden rounded-[22px] border border-border/80 bg-card p-3">
                <div
                  key={activeCourse.id}
                  className="g-swap flex h-[290px] flex-col justify-between overflow-hidden rounded-[14px] bg-[#08090d] p-5 text-white"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="rounded-full bg-primary/25 px-2.5 py-0.5 text-[11px] font-medium text-sky-200">
                      {activeCourse.levelLabel} · {activeCourse.durationHours} ساعات
                    </span>
                    <span className="text-[11px] text-white/60">{activeCourse.studentsLabel}</span>
                  </div>

                  <div>
                    <h4 className="text-[20px] font-bold tracking-tight text-white">
                      {activeCourse.title}
                    </h4>
                    <div className="mt-3 space-y-2">
                      {activeCourse.sections.slice(0, 2).map((sec) => (
                        <div
                          key={sec.title}
                          className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5"
                        >
                          <p className="text-[12px] font-medium text-white">{sec.title}</p>
                          <div className="mt-1.5 flex flex-wrap gap-1.5">
                            {sec.lessons.slice(0, 3).map((ls) => (
                              <span
                                key={ls.title}
                                className="inline-flex items-center gap-1 rounded-md bg-white/[0.07] px-2 py-0.5 text-[10.5px] text-white/80"
                              >
                                <PlayCircle className="h-3 w-3 text-sky-400" aria-hidden="true" />
                                {ls.title}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Link
                    href="/courses"
                    className="w-fit rounded-lg bg-white px-3 py-1.5 text-[12px] font-medium text-black transition-opacity hover:opacity-90"
                  >
                    عرض كامل المنهج
                  </Link>
                </div>

                <div
                  className="mt-3 grid grid-cols-4 gap-2 px-1"
                  role="tablist"
                  aria-label="المسارات"
                >
                  {PUBLISHED_COURSES.map((c, i) => (
                    <button
                      key={c.id}
                      type="button"
                      role="tab"
                      aria-selected={i === courseIdx}
                      aria-label={c.shortTitle}
                      onClick={() => setCourseIdx(i)}
                      className="relative h-[3px] overflow-hidden rounded-full bg-border"
                    >
                      {i === courseIdx && (
                        <span
                          key={`bar-${courseIdx}`}
                          style={{ animationDuration: "4800ms" }}
                          className="g-step-fill absolute inset-0 rounded-full bg-foreground"
                        />
                      )}
                    </button>
                  ))}
                </div>

                <footer className="mt-auto flex items-end justify-between gap-3 px-2 pb-2 pt-5">
                  <div>
                    <h3 className="text-[16px] font-semibold text-foreground">
                      مناهج مقسّمة إلى أقسام ودروس
                    </h3>
                    <p className="text-[13px] text-muted-foreground">تسلسل هندسي واضح من الصفر</p>
                  </div>
                  <Link
                    href="/courses"
                    className="inline-flex shrink-0 items-center gap-1 text-[13px] font-medium text-foreground hover:opacity-75"
                  >
                    التفاصيل
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </footer>
              </article>
            </RevealCard>

            {/* Card 2: Auto-Cycling Workspace Theme Switcher */}
            <RevealCard delay={0.14}>
              <article
                onMouseEnter={() => setThemePaused(true)}
                onMouseLeave={() => setThemePaused(false)}
                className="flex h-full flex-col overflow-hidden rounded-[22px] border border-border/80 bg-card p-3"
              >
                <div
                  className="flex h-[290px] flex-col justify-between overflow-hidden rounded-[14px] border p-5 transition-colors duration-500 ease-out"
                  style={{
                    backgroundColor: activeTheme.bg,
                    borderColor: activeTheme.border,
                    color: activeTheme.text,
                  }}
                >
                  <div>
                    <p
                      className="text-[12px] transition-colors duration-500"
                      style={{ color: activeTheme.muted }}
                    >
                      نسبة التقدم الأسبوعي للطالب
                    </p>
                    <p
                      key={`pct-${activeTheme.id}`}
                      className="g-swap mt-1 text-[36px] font-bold tracking-tight tabular-nums"
                    >
                      {themeMetrics.pct}
                    </p>
                    <p
                      key={`ls-${activeTheme.id}`}
                      className="g-swap text-[12.5px] transition-colors duration-500"
                      style={{ color: activeTheme.muted }}
                    >
                      {themeMetrics.lessons}
                    </p>
                  </div>

                  <div className="flex h-32 items-end gap-2.5 pt-4">
                    {themeMetrics.bars.map((h, i) => (
                      <div
                        key={i}
                        className="flex-1 rounded-t-[6px] transition-all duration-500 ease-out"
                        style={{
                          height: `${h}%`,
                          backgroundColor: activeTheme.bar,
                          opacity: i === 6 ? 1 : 0.88,
                          transitionDelay: `${i * 28}ms`,
                        }}
                      />
                    ))}
                  </div>
                </div>

                <div
                  className="mt-3 flex items-center gap-2.5 px-2"
                  role="tablist"
                  aria-label="سمة المنصة"
                >
                  {WORKSPACE_THEMES.map((preset, i) => {
                    const selected = i === themeIdx;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        aria-label={preset.name}
                        onClick={() => setThemeIdx(i)}
                        className={`h-4 w-4 rounded-full transition-all duration-300 ${
                          selected
                            ? "scale-110 ring-2 ring-foreground ring-offset-2 ring-offset-card"
                            : "opacity-85 hover:scale-105"
                        }`}
                        style={{ backgroundColor: preset.swatch }}
                      />
                    );
                  })}
                  <span
                    key={`name-${activeTheme.id}`}
                    className="g-swap ms-1 text-[13px] font-medium text-foreground"
                  >
                    {activeTheme.name}
                  </span>
                </div>

                <footer className="mt-auto flex items-end justify-between gap-3 px-2 pb-2 pt-4">
                  <div>
                    <h3 className="text-[16px] font-semibold text-foreground">
                      بيئة مذاكرة مريحة للعين
                    </h3>
                    <p className="text-[13px] text-muted-foreground">
                      سمات هادئة لجلسات البرمجة الطويلة
                    </p>
                  </div>
                  <a
                    href="#shipping"
                    className="inline-flex shrink-0 items-center gap-1 text-[13px] font-medium text-foreground hover:opacity-75"
                  >
                    اكتشف المزيد
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </footer>
              </article>
            </RevealCard>
          </div>

          {/* Row 2: 3-column Bento */}
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {/* Course Progress Tracking (circular ring) */}
            <RevealCard delay={0.04}>
              <article className="flex h-full flex-col overflow-hidden rounded-[22px] border border-border/80 bg-card p-3">
                <CourseProgressPreview />

                <div className="mt-auto px-2 pb-2 pt-5">
                  <h3 className="text-[16px] font-semibold text-foreground">متابعة الإنجاز</h3>
                  <p className="mt-0.5 text-[13px] text-muted-foreground">
                    راجع تقدّمك من لوحة الطالب
                  </p>
                </div>
              </article>
            </RevealCard>

            {/* Searchable Topics */}
            <RevealCard delay={0.12}>
              <article className="flex h-full flex-col overflow-hidden rounded-[22px] border border-border/80 bg-card p-3">
                <div className="flex h-[210px] flex-col overflow-hidden rounded-[14px] border border-border/70 bg-muted/40 p-3">
                  <div className="flex h-8 shrink-0 items-center gap-2 rounded-lg border border-border bg-card px-2.5">
                    <Search
                      className="h-3.5 w-3.5 shrink-0 text-muted-foreground"
                      aria-hidden="true"
                    />
                    <input
                      value={topicQuery}
                      onChange={(e) => setTopicQuery(e.target.value)}
                      placeholder="ابحث: React، Python، Docker…"
                      aria-label="ابحث في المهارات"
                      className="w-full bg-transparent text-[12px] text-foreground placeholder:text-muted-foreground focus:outline-none"
                    />
                  </div>

                  <div className="mt-3 grid flex-1 grid-cols-5 content-start gap-2 overflow-hidden">
                    {filteredTopics.map(({ label, Icon }) => (
                      <div
                        key={label}
                        title={label}
                        className="flex flex-col items-center justify-center gap-1 rounded-lg py-2 text-foreground/75 transition-colors hover:bg-card hover:text-foreground"
                      >
                        <Icon className="h-4 w-4" aria-hidden="true" />
                        <span className="bidi-ltr text-[8.5px] font-medium text-muted-foreground">
                          {label}
                        </span>
                      </div>
                    ))}
                    {filteredTopics.length === 0 && (
                      <div className="col-span-5 py-8 text-center text-xs text-muted-foreground">
                        لا توجد مهارة مطابقة
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-auto px-2 pb-2 pt-5">
                  <h3 className="text-[16px] font-semibold text-foreground">
                    مكتبة مهارات متكاملة
                  </h3>
                  <p className="mt-0.5 text-[13px] text-muted-foreground">
                    تغطية شاملة من الأساسيات حتى DevOps
                  </p>
                </div>
              </article>
            </RevealCard>

            {/* Live Zoom Sessions */}
            <RevealCard delay={0.2}>
              <article className="group flex h-full flex-col overflow-hidden rounded-[22px] border border-border/80 bg-card p-3">
                <LiveZoomPreview />

                <div className="mt-auto px-2 pb-2 pt-5">
                  <h3 className="text-[16px] font-semibold text-foreground">لقاءات حية مباشرة</h3>
                  <p className="mt-0.5 text-[13px] text-muted-foreground">
                    لقاءات حسب الجدول الذي يحدده المدرب
                  </p>
                </div>
              </article>
            </RevealCard>
          </div>
        </div>
      </section>

      {/* BuiltForShippingSection */}
      <section
        id="shipping"
        className="relative scroll-mt-20 overflow-hidden border-t border-border/60 bg-background py-20 md:py-24"
      >
        <ScrollParallaxSilk className="pointer-events-none absolute inset-x-0 -top-24 h-80 opacity-65">
          <SilkHeroBackground subtle />
        </ScrollParallaxSilk>

        <div className="relative z-10 mx-auto max-w-[1152px] px-4 sm:px-6">
          <RevealTitle className="mb-10 max-w-[560px]">
            <h2 className="text-[32px] font-bold leading-[1.15] tracking-[-0.02em] text-foreground sm:text-[42px]">
              المنهجية الهندسية في التدريب
            </h2>
            <p className="mt-2.5 text-[15.5px] leading-[1.6] text-muted-foreground">
              ثلاث ركائز عملية تبني مهاراتك من الأساس النظري حتى قيادة المشاريع في بيئات العمل
              الواقعية.
            </p>
          </RevealTitle>

          {/* 3 Pillar Cards with scroll reveal + 3D pointer tilt */}
          <div className="grid gap-4 md:grid-cols-3">
            <RevealCard delay={0.04}>
              <StructuredPlayerCard />
            </RevealCard>

            <RevealCard delay={0.12}>
              <CodeQuizRunnerCard />
            </RevealCard>

            <RevealCard delay={0.2}>
              <TiltCard className="flex h-[360px] flex-col justify-between overflow-hidden rounded-[22px] border border-border/80 bg-gradient-to-br from-[#ece8ef] via-[#f8ecea] to-[#f7f7f5] p-6 text-foreground shadow-sm hover:shadow-xl dark:from-[#261f2b] dark:via-[#2c2123] dark:to-[#18181b]">
                <div className="rounded-2xl border border-white/10 bg-[#141416] p-4 text-[11.5px] text-white/85 shadow-2xl">
                  <p className="inline-flex items-center gap-1.5 text-[10.5px] text-sky-300">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                    جلسة مراجعة مباشرة عبر Zoom
                  </p>
                  <p className="mt-2.5 text-[12px] font-medium leading-relaxed text-white">
                    تفكيك معمارية المشاريع والإجابة عن أسئلة الطلاب
                  </p>
                  <div className="mt-3 space-y-1 text-[10.5px] text-white/60">
                    <p className="flex items-center gap-1.5">
                      <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                      مراجعة حية للكود والمشاريع
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Check className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                      إجابات مباشرة على الأسئلة
                    </p>
                  </div>
                  <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[10.5px] text-white/90">
                    <Sparkles className="h-3 w-3 text-amber-300" aria-hidden="true" />
                    مراجعة أسبوعية للكود
                  </span>
                </div>

                <div>
                  <div className="flex items-center gap-2 text-[16px] font-semibold">
                    <Video className="h-4 w-4 text-primary" aria-hidden="true" />
                    لقاءات حية وتوجيه مباشر
                  </div>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
                    جلسات تفاعلية دورية لمناقشة المعماريات البرمجية وحل التحديات مع مدربين خبراء.
                  </p>
                </div>
              </TiltCard>
            </RevealCard>
          </div>

          {/* Always-Dark .g3-island 2-col Interactive Showcase */}
          <RevealCard delay={0.1}>
            <div className="g3-island mt-4 grid overflow-hidden rounded-2xl border border-border bg-background md:grid-cols-2">
              <div className="flex flex-col border-b border-white/10 p-6 sm:p-8 md:border-b-0 md:border-e">
                <div className="mb-5 flex items-center justify-between">
                  <div className="inline-flex rounded-full border border-white/10 bg-white/[0.04] p-0.5 text-[12px]">
                    <button
                      type="button"
                      onClick={() => setIslandTab("code")}
                      className={`rounded-full px-3.5 py-1 font-medium transition-colors ${
                        islandTab === "code"
                          ? "bg-white/15 text-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      كود تطبيقي
                    </button>
                    <button
                      type="button"
                      onClick={() => setIslandTab("quiz")}
                      className={`rounded-full px-3.5 py-1 font-medium transition-colors ${
                        islandTab === "quiz"
                          ? "bg-white/15 text-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      اختبر نفسك
                    </button>
                  </div>
                  <Code2 className="h-4 w-4 text-muted-foreground/75" aria-hidden="true" />
                </div>

                <div className="flex min-h-[250px] flex-1 items-center justify-center">
                  {islandTab === "code" ? (
                    <div
                      key="code-view"
                      className="g-swap bidi-ltr w-full overflow-hidden rounded-xl border border-white/10 bg-card"
                    >
                      <div className="flex items-center gap-2 border-b border-white/10 px-4 py-2.5 text-[12px] text-foreground/85">
                        <span className="inline-flex h-4 w-4 items-center justify-center rounded bg-sky-500 text-[9px] font-bold text-white">
                          PY
                        </span>
                        student_progress.py
                      </div>
                      <pre className="overflow-x-auto p-4 font-mono text-[11.5px] leading-relaxed text-foreground/85">
                        <code>{PYTHON_SAMPLE}</code>
                      </pre>
                    </div>
                  ) : (
                    <div
                      key="quiz-view"
                      className="g-swap w-full rounded-xl border border-white/10 bg-card p-5"
                    >
                      <p className="text-[11.5px] text-sky-400">سؤال من درس المتغيرات — Python</p>
                      <p className="mt-1.5 text-[14.5px] font-semibold text-white">
                        ما نوع البيانات الناتج عن:{" "}
                        <code className="bidi-ltr rounded bg-white/10 px-1.5 py-0.5 font-mono text-[13px]">
                          type(3.14)
                        </code>
                        ؟
                      </p>
                      <div className="mt-4 grid grid-cols-2 gap-2.5">
                        {QUIZ_OPTIONS.map((opt) => {
                          const picked = selectedAnswer === opt;
                          const isCorrect = opt === "float";
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => setSelectedAnswer(opt)}
                              className={`bidi-ltr rounded-xl border px-3 py-2.5 font-mono text-[13px] transition-colors ${
                                !picked
                                  ? "border-white/15 bg-white/[0.04] text-foreground/90 hover:bg-white/10"
                                  : isCorrect
                                    ? "border-emerald-400 bg-emerald-500/20 text-emerald-200"
                                    : "border-rose-400 bg-rose-500/20 text-rose-200"
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {selectedAnswer && (
                        <p
                          className={`mt-3 text-[12.5px] ${
                            selectedAnswer === "float" ? "text-emerald-300" : "text-rose-300"
                          }`}
                        >
                          {selectedAnswer === "float"
                            ? "إجابة صحيحة! الأرقام العشرية في Python من نوع float."
                            : "حاول مرة أخرى — تذكّر أن 3.14 يحتوي على فاصلة عشرية."}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                <div className="mt-8">
                  <h3 className="text-[18px] font-semibold text-foreground">
                    تأسيس هندسي صارم بالممارسة
                  </h3>
                  <p className="mt-1.5 max-w-[400px] text-[13.5px] leading-relaxed text-muted-foreground">
                    لا يكتمل استيعاب الدرس بالمشاهدة السلبية، بل بكتابة الكود النظيف واجتياز اختبار
                    التثبيت بعد كل مفهوم.
                  </p>
                </div>
              </div>

              <div className="flex flex-col p-6 sm:p-8">
                <div className="flex min-h-[250px] flex-1 flex-col items-center justify-center">
                  <div className="w-full max-w-[360px] rounded-2xl border border-white/10 bg-card p-5 shadow-2xl">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-[32px] font-semibold leading-none tracking-tight tabular-nums text-foreground">
                          {Math.round((tasks.filter((t) => t.done).length / tasks.length) * 100)}%
                        </p>
                        <p className="mt-1 text-[11px] text-muted-foreground/75">
                          نسبة إكمال قسم أساسيات Python
                        </p>
                      </div>
                      <span className="rounded-full border border-emerald-400/25 bg-emerald-500/15 px-2.5 py-1 text-[11px] font-medium text-emerald-300">
                        {tasks.filter((t) => t.done).length} / {tasks.length}
                      </span>
                    </div>

                    <div className="mt-4 space-y-1.5">
                      {tasks.map((task, idx) => (
                        <button
                          key={task.name}
                          type="button"
                          onClick={() => toggleTask(idx)}
                          className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-start text-[12.5px] text-foreground/90 transition-colors hover:bg-white/5"
                        >
                          <span
                            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border ${
                              task.done ? "border-primary bg-primary text-white" : "border-white/25"
                            }`}
                          >
                            {task.done && <Check className="h-2.5 w-2.5" aria-hidden="true" />}
                          </span>
                          <span className={task.done ? "text-muted-foreground line-through" : ""}>
                            {task.name}
                          </span>
                        </button>
                      ))}
                    </div>

                    {adding ? (
                      <form onSubmit={addTask} className="mt-3 flex gap-1.5">
                        <input
                          value={newTask}
                          onChange={(e) => setNewTask(e.target.value)}
                          placeholder="أضف درساً أو مهمة مذاكرة…"
                          className="min-w-0 flex-1 rounded-md border border-white/15 bg-black/40 px-2.5 py-1.5 text-[12px] text-white outline-none"
                        />
                        <button
                          type="submit"
                          className="rounded-md bg-primary px-3 py-1 text-[11.5px] font-medium text-white"
                        >
                          إضافة
                        </button>
                      </form>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setAdding(true)}
                        className="mt-3 flex w-full items-center gap-1.5 border-t border-white/10 pt-2.5 text-[12px] text-muted-foreground hover:text-foreground"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        أضف مهمة إلى خطة المذاكرة
                      </button>
                    )}
                  </div>
                </div>

                <div className="mt-8">
                  <h3 className="text-[18px] font-semibold text-foreground">
                    تتبّع تقدمك خطوة بخطوة
                  </h3>
                  <p className="mt-1.5 max-w-[400px] text-[13.5px] leading-relaxed text-muted-foreground">
                    لوحة تحكم واضحة تُظهر الدروس المكتملة، الاختبارات المجتازة، وجدول جلسات البث
                    المباشر القادمة.
                  </p>
                </div>
              </div>
            </div>
          </RevealCard>
        </div>
      </section>
    </>
  );
}

import type { CourseItem } from "./landingCatalog";

export function ComponentThumbnail({ variant }: { variant: CourseItem["variant"] }) {
  switch (variant) {
    case "javascript":
      return (
        <div className="bidi-ltr relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#0a0a06] p-3.5 text-start text-white">
          <div className="absolute -end-8 -top-8 h-32 w-32 rounded-full bg-amber-400/35 blur-2xl" />
          <div className="relative z-10 flex items-center justify-between">
            <span className="rounded bg-amber-400 px-1.5 py-0.5 font-mono text-[10px] font-bold text-black">
              JS
            </span>
            <span className="font-mono text-[8.5px] text-amber-200/80">ES6+ · 6h</span>
          </div>
          <div className="relative z-10 rounded-lg border border-amber-300/15 bg-black/55 p-2 font-mono text-[8px] leading-relaxed text-amber-100/90 backdrop-blur-sm">
            <p className="text-amber-400">const data = await fetch(url);</p>
            <p className="text-white/60">{"// Promises & Async/Await"}</p>
          </div>
        </div>
      );

    case "python":
      return (
        <div className="bidi-ltr relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#040a16] p-3.5 text-start text-white">
          <div className="absolute -start-6 bottom-0 h-28 w-28 rounded-full bg-sky-500/35 blur-2xl" />
          <div className="absolute -end-6 -top-6 h-24 w-24 rounded-full bg-amber-400/25 blur-2xl" />
          <div className="relative z-10 flex items-center justify-between">
            <span className="rounded bg-sky-700 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
              PY
            </span>
            <span className="font-mono text-[8.5px] text-sky-200/80">3.12 · 4h</span>
          </div>
          <div className="relative z-10 rounded-lg border border-sky-400/20 bg-black/55 p-2 font-mono text-[8px] leading-relaxed text-sky-100">
            <p>
              <span className="text-amber-300">class</span> Course:
            </p>
            <p className="ps-2 text-sky-300">def __init__(self, title):</p>
            <p className="ps-4 text-white/60">self.title = title</p>
          </div>
        </div>
      );

    case "react":
      return (
        <div className="bidi-ltr relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#050d16] p-3.5 text-start text-white">
          <div className="absolute end-3 top-3 h-20 w-20 rounded-full border border-cyan-400/35">
            <div className="absolute inset-0 rotate-45 rounded-full border border-cyan-400/25" />
            <div className="absolute inset-0 -rotate-45 rounded-full border border-cyan-400/25" />
          </div>
          <div className="relative z-10 flex items-center justify-between">
            <span className="rounded bg-cyan-400/20 px-1.5 py-0.5 font-mono text-[9.5px] font-semibold text-cyan-300 ring-1 ring-cyan-400/40">
              React
            </span>
            <span className="font-mono text-[8.5px] text-cyan-200/75">Hooks · 5h</span>
          </div>
          <div className="relative z-10 rounded-lg border border-cyan-400/20 bg-black/55 p-2 font-mono text-[8px] leading-relaxed text-cyan-100">
            <p>const [state, set] =</p>
            <p className="text-cyan-300"> useState(&quot;ready&quot;);</p>
          </div>
        </div>
      );

    case "nextjs":
      return (
        <div className="bidi-ltr relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#050507] p-3.5 text-start text-white">
          <div
            className="absolute inset-0 opacity-45"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)",
              backgroundSize: "18px 18px",
            }}
          />
          <div className="absolute -bottom-8 left-1/2 h-24 w-40 -translate-x-1/2 rounded-full bg-indigo-500/45 blur-2xl" />
          <div className="relative z-10 flex items-center justify-between">
            <span className="rounded border border-white/25 bg-white px-1.5 py-0.5 font-mono text-[9.5px] font-bold text-black">
              NEXT.JS
            </span>
            <span className="font-mono text-[8.5px] text-white/80">v14 · 7h</span>
          </div>
          <div className="relative z-10">
            <p className="text-[11px] font-semibold tracking-tight text-white">
              App Router &amp; RSC
            </p>
            <p className="font-mono text-[7.5px] text-white/60">SSR · Streaming · Edge</p>
          </div>
        </div>
      );

    case "flutter":
      return (
        <div className="bidi-ltr relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#041122] p-3.5 text-start text-white">
          <div className="absolute -end-4 top-2 h-24 w-24 rounded-full bg-sky-400/40 blur-2xl" />
          <div className="relative z-10 flex items-center justify-between">
            <span className="rounded bg-sky-400/20 px-1.5 py-0.5 font-mono text-[9.5px] font-semibold text-sky-300">
              Flutter
            </span>
            <span className="rounded-full bg-white/10 px-1.5 py-0.5 text-[7.5px] text-sky-200">
              Soon
            </span>
          </div>
          <div className="relative z-10 flex items-center gap-2">
            <div className="h-10 w-6 rounded-md border border-sky-300/40 bg-sky-950/80 p-0.5">
              <div className="h-full w-full rounded-sm bg-sky-400/30" />
            </div>
            <div className="font-mono text-[8px] text-sky-100/85">
              <p>iOS + Android</p>
              <p className="text-sky-300/70">Dart · 1 codebase</p>
            </div>
          </div>
        </div>
      );

    case "devops":
      return (
        <div className="bidi-ltr relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#060914] p-3.5 text-start text-white">
          <div className="absolute -start-6 -top-6 h-24 w-24 rounded-full bg-blue-600/35 blur-2xl" />
          <div className="relative z-10 flex items-center justify-between">
            <span className="rounded bg-blue-500/25 px-1.5 py-0.5 font-mono text-[9.5px] font-semibold text-blue-300">
              Docker
            </span>
            <span className="font-mono text-[8px] text-blue-200/70">CI/CD</span>
          </div>
          <div className="relative z-10 grid grid-cols-3 gap-1">
            {["api", "web", "db"].map((svc) => (
              <div
                key={svc}
                className="rounded border border-blue-400/25 bg-blue-950/60 py-1.5 text-center font-mono text-[8px] text-blue-200"
              >
                {svc}
              </div>
            ))}
          </div>
        </div>
      );

    case "ai-python":
      return (
        <div className="bidi-ltr relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#0d061c] p-3.5 text-start text-white">
          <div className="absolute left-1/3 top-1/4 h-24 w-24 rounded-full bg-[conic-gradient(from_90deg,#8b5cf6,#3b82f6,#ec4899,#8b5cf6)] opacity-60 blur-xl" />
          <div className="relative z-10 flex items-center justify-between">
            <span className="rounded bg-violet-500/25 px-1.5 py-0.5 font-mono text-[9.5px] font-semibold text-violet-200">
              AI / ML
            </span>
            <span className="font-mono text-[8px] text-violet-200/75">NLP · CV</span>
          </div>
          <div className="relative z-10 font-mono text-[8px] text-violet-100/90">
            <p>model.fit(X_train, y_train)</p>
            <p className="text-emerald-300">accuracy: 0.942</p>
          </div>
        </div>
      );

    case "typescript":
      return (
        <div className="bidi-ltr relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#061124] p-3.5 text-start text-white">
          <span className="w-fit rounded bg-[#3178c6] px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
            TS
          </span>
          <p className="font-mono text-[8px] text-sky-100">
            type Result&lt;T&gt; = Ok&lt;T&gt; | Err;
          </p>
        </div>
      );

    case "sql":
      return (
        <div className="bidi-ltr relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#07151a] p-3.5 text-start text-white">
          <span className="w-fit rounded bg-emerald-500/25 px-1.5 py-0.5 font-mono text-[9.5px] font-semibold text-emerald-300">
            PostgreSQL
          </span>
          <p className="font-mono text-[8px] text-emerald-100">SELECT * FROM courses;</p>
        </div>
      );

    case "laravel":
      return (
        <div className="bidi-ltr relative flex h-full w-full flex-col justify-between overflow-hidden bg-[#1a0808] p-3.5 text-start text-white">
          <span className="w-fit rounded bg-rose-500/25 px-1.5 py-0.5 font-mono text-[9.5px] font-semibold text-rose-300">
            Laravel
          </span>
          <p className="font-mono text-[8px] text-rose-100">
            Route::get(&apos;/courses&apos;, ...);
          </p>
        </div>
      );
  }
}

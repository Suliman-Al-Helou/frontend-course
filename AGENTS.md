<!--VITE PLUS START-->

## Full-Stack Repository Navigation

- Frontend Workspace: `/home/suliman/Documents/courses/frontend-course`
- Backend Workspace: `/home/suliman/Documents/courses/backendCourse`
- Shared Wayfinder Docs: `docs/wayfinder/`

# Using Vite+, the Unified Toolchain for the Web

This project is using Vite+, a unified toolchain built on top of Vite, Rolldown, Vitest, tsdown, Oxlint, Oxfmt, and Vite Task. Vite+ wraps runtime management, package management, and frontend tooling in a single global CLI called `vp`. Vite+ is distinct from Vite, and it invokes Vite through `vp dev` and `vp build`. Run `vp help` to print a list of commands and `vp <command> --help` for information about a specific command.

Docs are local at `node_modules/vite-plus/docs` or online at https://viteplus.dev/guide/.

## Built-in Commands vs Scripts

`vp <name>` runs a built-in command. `vp run <name>` runs a `package.json` script or a `vite.config.ts` task. Scripts cannot overwrite built-ins, so `vp dev` and `vp run dev` may do different things. Check `package.json` and `vite.config.ts` first, and run `vp run <name>` when the project defines a script or task with that name.

## Tool Versions

Run `vp toolchain` to show versions and relationships in the active Vite+
release. Add a tool name to select part of the graph. For example, run
`vp toolchain vite`. Use `--global` to ignore the local `vite-plus` package. Use
`vp why <package>` to show the package-manager dependency graph.

## Review Checklist

- [ ] Run `vp install` after pulling remote changes and before getting started.
- [ ] Run `vp check` and `vp test` to format, lint, type check and test changes.
- [ ] Check if there are `vite.config.ts` tasks or `package.json` scripts necessary for validation, run via `vp run <script>`.
- [ ] If setup, runtime, or package-manager behavior looks wrong, run `vp env doctor` and include its output when asking for help.

<!--VITE PLUS END-->

---

# 🧭 GENERAL AGENT EXECUTION RULES (قواعد تشغيلية إجبارية في كل جلسة)

1. **فحص الـ Skills المتاحة أولاً واقتراحها للمهمة:**
   - يجب في بداية كل مهمة فحص مجلد الـ Skills (`.agents/skills/`) واقتراح واستدعاء الـ Skill المناسبة فوراً لمنع التشتت والهلوسة والدخول في حلقات مفرغة (Loops).
2. **منع الافتراضات والتخمين تماماً والاعتماد على البحث الحي في الويب:**
   - يُمنع منعاً باتاً افتراض حلول أو واجهات برمجية أو قيود تقنية دون فحص مباشر وبحث دقيق ومحدث في الويب لأحدث التوثيقات والممارسات.
3. **البحث المعماري عن أفضل الممارسات المتبعة (Industry Best Practices):**
   - قبل تصميم أو بناء أي Feature، يجب البحث عن أفضل الطرق الهندسية القياسية عالمياً لبنائها بأبسط شكل ممكن وأعلى جودة.
4. **البدء بالحد الأدنى الصارم للمكون (Minimalist Surface Rule):**
   - ابدأ دائماً بأبسط وأقل شكل ممكن للمكون (Minimalist Surface). يُمنع منعاً باتاً ابتكار شارات إضافية، أو نصوص زائدة، أو تفاصيل فرعية مشتتة لم تنص عليها المتطلبات الصريحة بدقة.

---

# 🛠️ MANDATORY TOOLING & SKILLS ACTIVATION MATRIX (مصفوفة التفعيل الإجباري للأدوات والمهارات)

يجب على أي Agent يعمل على المشروع الالتزام الصارم بتفعيل واستدعاء الـ MCP Servers والـ Skills المناسبة فور تحقق شروطها دون أي استثناء:

### 1. الـ MCP Servers الإلزامية:

- **`context7` (توثيق المكتبات الحديثة):**
  - **الشرط الإلزامي:** أي استفسار أو تعديل كود يخص Next.js 16، React 19، TanStack Query v5، Tailwind v4، أو HLS.js.
  - **الإجراء:** يُمنع الاعتماد على الذاكرة القديمة للنموذج؛ يجب استدعاء `context7` لمطابقة أحدث واجهات الـ API الرسمية.
- **`laravel-boost` (محرك فحص الباك إند):**
  - **الشرط الإلزامي:** عند الاستعلام عن جداول قاعدة البيانات، مسارات الـ API في Laravel، نماذج Eloquent، أو التحقق من FormRequests في الباك إند.
  - **الإجراء:** استخدم أدوات `laravel-boost` لفحص المسارات والحقول الفعلية في `backendCourse` بدلاً من التخمين.
- **`chrome-devtools` / Browser Subagent (أمان وفحص المتصفح):**
  - **الشرط الإلزامي:** اختبار مشغل الفيديو (HLS/YouTube)، تدقيق صمود العلامة المائية الفورنزية في الـ DOM، واختبار تسريبات الذاكرة في الـ Buffers (`memory-leak-debugging`).
  - **الإجراء:** تشغيل فحص المتصفح الفعلي لمراقبة الشبكة وانقضاء التوكنات وتدفق الميديا.
- **`github` (تتبع المستودعات والتوافق):**
  - **الشرط الإلزامي:** مراجعة الـ PRs، تتبع الـ Commits المترابطة بين مشروعي الفرونت والباك.

### 2. الـ Skills الإلزامية:

- **`impeccable`:**
  - **الشرط الإلزامي:** أي تعديل أو إنشاء لواجهة مستخدم (UI)، مكونات React، صفحات، أو حركات (Framer Motion).
  - **الإجراء:** الخضوع الصارم لدورة الحياة الرباعية (Critique -> Polish -> Harden -> Audit) وتطبيق توكنات `DESIGN.md`.
- **`ponytail`:**
  - **الشرط الإلزامي:** التخطيط المعماري أو حل أي مشكلة برمجية.
  - **الإجراء:** فرض أصغر وأبسط حل ممكن (YAGNI/KISS) ومنع الـ Over-engineering والتعقيد الزائد.
- **`tdd`:**
  - **الشرط الإلزامي:** بناء ميزات المنطق المتعدد (مثل شجرة المنهج، محرر الأسئلة الأوتوماتيكي، واختبارات التقدم).
  - **الإجراء:** كتابة الاختبارات أولاً (Red) ثم الكود (Green) ثم التحسين (Refactor).
- **`api-contract-sync`:**
  - **الشرط الإلزامي:** تعديل استدعاءات الـ API، مسارات الجلب، أو أنواع TypeScript (`src/types/`).
  - **الإجراء:** فحص FormRequest و API Resource المقابلة في `backendCourse` لمنع الـ Contract Drift وضمان تطابق الأنواع 100%.
- **`security-audit`:**
  - **الشرط الإلزامي:** قبل إعلان اكتمال أي ميزة تخص المصادقة، الصلاحيات، حماية الفيديو، أو إرسال النماذج.
  - **الإجراء:** فحص أقفال الإرسال المزدوج (`useRef`)، سرية الكوكيز، وحدود الإدخال، وحماية التوكنز.
- **`github-workflow-standard`:**
  - **الشرط الإلزامي:** عند بدء أي ميزة جديدة، إنشاء فرع، كتابة أو رفع أي Commit، فتح Pull Request، أو عمل Tag/Release.
  - **الإجراء:** الالتزام الصارم بـ GitHub Flow، تسمية الفروع (`<type>/<issue-id>-<short-kebab-summary>`)، رسائل Conventional Commits، فحص الجودة قبل الرفع، وترتيب الدمج (الباك إند قبل الفرونت إند).

---

# 🛡️ THE IMPECCABLE 4-STEP ATOMIC GOVERNANCE PROTOCOL

> **قواعد تشغيلية صارمة لحوكمة واجهات المستخدم (Frontend/UI) — ملزمة في كل جلسة جديدة**

كل تعديل يخص واجهات المستخدم في المشروع يجب أن يخضع بالكامل وبدون أي استثناء للقواعد التالية:

### 1. قاعدة العزل الذري الصارم (Atomic Isolation Rule):

- يتم التعديل في **أقل جزء ممكن (مكون واحد أو صفحة واحدة فقط)** لتسهيل احتواء التعديلات والتراجع الفوري في حال الفشل.
- يُحظر تماماً التعديل في عدة ملفات دفعة واحدة.

### 2. منع الافتراضات والتخمين (Zero-Assumption Guard):

- يُمنع منعاً باتاً كتابة أي سطر كود تعديلي قبل اكتمال مرحلة الفحص والتشخيص الأولى وعرض نتائجها على المستخدم وأخذ موافقته.

### 3. دورة الحياة الرباعية الإلزامية (The 4-Step Lifecycle):

- **الخطوة 1: فحص وتشخيص (`/impeccable critique` + الكاشف الآلي):**
  - فحص عيوب الواجهة ومعايير نيلسن الـ 10 (Nielsen Heuristics) بدرجات من 40.
  - فحص شجرة الـ DOM، التباين، وعيوب الـ RTL وحقول الـ BiDi ورصد أي كود عشوائي أو AI Slop.
  - رصد وتصنيف المشاكل بدقة: [P0] حرجة، [P1] جسيمة، [P2] تحسينية.
  - **شرط إلزامي:** توثيق كل مرحلة والتحقق من حفظها داخل ملف رسمي في:
    `frontend-course/.impeccable/critique/<timestamp>__<slug>.md`
  - **Git Commit:** `git commit -m "critique(<target>): diagnose heuristics & priority issues"`

- **الخطوة 2: الصقل ومطابقة نظام التصميم (`/impeccable polish`):**
  - إلزام الواجهة بتوكنز `DESIGN.md`.
  - تطبيق قاعدة 10% Indigo Rule، وقاعدة الخطين Two-Weights Rule.
  - معالجة كافة مشاكل الأولوية (P0 و P1).
  - **Git Commit:** `git commit -m "polish(<target>): enforce DESIGN.md tokens & resolve P0/P1"`

- **الخطوة 3: التحصين والتأمين الفني (`/impeccable harden`):**
  - منع الإرسال المزدوج (Double-submit lock عبر `useRef`).
  - دعم تفضيلات تقليل الحركة (`prefers-reduced-motion`).
  - تحصين حقول الـ BiDi وضبط هياكل التحميل (Suspense Skeletons) لمنع اهتزاز الشاشة (CLS).
  - تأمين أهداف اللمس (Touch Targets >= 44x44px).
  - **Git Commit:** `git commit -m "harden(<target>): add concurrency lock, reduced-motion & a11y"`

- **الخطوة 4: تنظيف الكود والتقييم النهائي (`Hygiene & Audit`):**
  - حذف الكود الميت، الدوال غير المستخدمة، والمكونات الوهمية.
  - تشغيل الفحص التقني بالأبعاد الخمسة وإصدار بطاقة التقييم النهائية (Audit Score /20).
  - تحديث ملف الـ critique في `.impeccable/critique/` وتعيين `closed: true`.
  - **Git Commit:** `git commit -m "audit(<target>): clean dead code & score technical audit"`

---

# ⚡ THE TANSTACK QUERY V5 & VERTICAL SLICE ARCHITECTURE PROTOCOL

> **بروتوكول إدارة البيانات والـ State الصارم لمشاريع Next.js 16 + TanStack Query v5**

يجب على أي Agent يعمل على المشروع الالتزام التام والقطعي بالقواعد الهندسية التالية:

### 1. قاعدة فصل النطاقات الصارم (Domain Segregation Rule):

- يُحظر تماماً جمع كل ما يحمل نفس الاسم في مجلد Feature واحد إذا اختلفت الصلاحيات ونية الاستخدام.
- الكورسات مفصولة قطيعاً إلى 3 مجالات معزولة:
  1. `src/features/courses/`: الكتالوج العام، واللاندينغ، وتفاصيل الكورس للزوار فقط.
  2. `src/features/student-courses/`: لوحة تحكم الطالب، الدروس المسجلة، مشغل الفيديو وتتبع التقدم.
  3. `src/features/admin-courses/`: عمليات CRUD ومودالات الإدارة للأدمن فقط.

### 2. قاعدة مصنع الاستعلامات الإلزامي (The `queryOptions` Factory Rule):

- يُمنع منعاً باتاً كتابة مفاتيح كاش عشوائية داخل المكونات (مثل `queryKey: ["courses"]`).
- يجب تعريف جميع الاستعلامات داخل `src/features/<feature>/queries/*.queries.ts` باستخدام دالة `queryOptions` الرسمية من `@tanstack/react-query`.
- هذا يضمن استخدام نفس المفتاح ودالة الجلب في السيرفر (RSC Prefetching) وفي العميل (`useQuery`) بتطابق تام في الأنواع (100% Type-safe).

### 3. بنية الطبقات الثلاث الصارمة (Strict 3-Layer Feature Pattern):

داخل كل Feature:

- `api/`: دوال جلب نقية فقط عبر Axios (تتصل بنقاط نهاية الـ API وترجع بيانات نظيفة).
- `queries/`: مصانع `queryOptions` التي تدمج المفاتيح مع دوال الـ API وتحدد الـ `staleTime`.
- `components/`: مكونات العرض فقط؛ تستهلك الكاش عبر `useQuery(featureQueries.xxx)`.
- **ممنوع منعاً باتاً:** استخدام `useState` + `useEffect` لجلب بيانات السيرفر في أي مكون.

### 4. قاعدة مشاركة الكاش عبر `select` (Memory Cache Sharing):

- عند حاجة أي جزء من التطبيق إلى نسخة جزئية أو مقتطعة من البيانات (مثل الـ 5 كورسات في الفوتر، أو شارة Hot في اللاندينغ):
  - **يُحظر** إرسال طلب شبكة جديد أو استخدام مفتاح كاش منفصل.
  - **يجب** استخدام نفس الاستعلام الأساسي مع خاصية `select`:
    ```ts
    useQuery({
      ...courseQueries.list(),
      select: (data) => transform(data),
    });
    ```

### 5. منع تكرار الحالة (No Derived State in useState):

- يُمنع تخزين البيانات المفلترة أو المشتقة من الكاش داخل `useState` إضافي.
- يجب استخدام `useMemo` نقي للحسابات المحلية (مثل البحث والفلترة) لمنع الـ Cascading Re-renders.

### 6. قاعدة الحذف الفوري للجسور والمخلفات (No Lingering Bridges):

- عند نقل أو إعادة هيكلة أي مكونات إلى `src/features/`:
  - يجب تحديث جميع الاستيرادات في الصفحات فوراً.
  - يجب حذف الملفات والمجلدات القديمة نهائياً فور اكتمال النقل (يُمنع ترك ملفات مكررة أو جسور Re-export دائمة).

### 7. التوثيق الثابت لكل ميزة (Immutable `ai-context.md` Anchor):

- كل مجلد Feature يجب أن يحتوي على ملف `ai-context.md` يحدد بدقة:
  - حدود الميزة ونطاقها (In-Scope vs Out-of-Scope).
  - عقود البيانات مع الـ Backend (Endpoints & Types).
  - القواعد الصارمة والديون الفنية المعروفة (Known Debts).

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Engineering & Security Standards

Read [agent lessons](docs/AI_LESSONS.md) before writing specs, designing data-driven UI, changing contracts or planning tests. Apply the relevant rules and record each new lesson there as a command with a failure case and a verification step.

Before declaring any task complete, you MUST verify:

1. **Impact Analysis**: Search (`grep`) for all references and subclasses of any Resource, Service, or Model you modify.
2. **Data Exposure**: Never expose internal IDs (`user_id`), emails, or relations in API Resources without checking if the endpoint is public vs admin-only.
3. **Input Bounds**: Always enforce strict upper limits (e.g., max 20 for dropdowns, max 50 for pagination) on query parameters.
4. **Symmetric Testing**: Every validation rule must be tested on BOTH Create (`POST`) and Update (`PUT/PATCH`) endpoints.
5. **Self-Review**: Run `git diff` and review your own changes for security flaws before reporting completion.
6. **Server Component Cookie Purity**: Never call `cookies().set()` or functions that mutate cookies (such as session-saving helpers) inside React Server Components (`layout.tsx`, `page.tsx`). Cookies can only be modified in a Server Action or Route Handler.
7. **Continuous Media Event Throttling**: Never dispatch unthrottled asynchronous network requests from high-frequency media events (`timeupdate`, `scroll`, `resize`). Throttle progress updates to at most once every 5 seconds (or on completion) to prevent DoS flooding and rate-limit exhaustion.
8. **Route Group URL Determinism**: When defining routes inside transparent route groups `(group)`, ensure the physical directory includes the slug segment (e.g., `src/app/(instructor)/instructor/page.tsx` for `/instructor`), preventing collision with the root `/`.

---

# 📋 Feature, QA & Incident Protocol

- **Before writing any production code**: Execute **0a. Baseline Check**, **0b. File-List Gate**, and **Session-Start Branch Gate** in `docs/FEATURE_WORKFLOW.md` (`## Pre-Flight: Session & Scope Gates`).
- **New Feature or Major Flow (`feat`)**: Follow `docs/FEATURE_WORKFLOW.md` strictly in order (`Risk Triage + /ponytail` -> `ADR Check + Evidence-Backed /grill-with-docs` -> `/to-spec` in `docs/specs/` & Linear -> `/to-tickets` in Linear -> `/tdd`).
- **Testing & Pre-Commit Gate**: Follow `docs/TESTING_PROTOCOL.md` before any `git commit` (`PASS = exit 0` on `npm run check && npm test` and `git diff --check`; otherwise `COMMIT BLOCKED`).
- **Incident & `/retro` Loop**: Whenever a bug or unexpected failure occurs, check `docs/INCIDENT_LOG.md` first; after fixing and adding a regression test, log the root cause in `docs/INCIDENT_LOG.md` and run `/retro` to convert mechanical errors into automated checks.
- **Milestone Tag Stop-Gate**: When a major change (defined in `docs/TESTING_PROTOCOL.md`) merges to `main`, STOP and ask for approval to create a matching `vX.Y.Z` annotated tag on both repos.
- **Living Workflow**: Append new rules to `docs/FEATURE_WORKFLOW.md` as they are discovered.
- **Evidence-Grounded Proposals Only**: Base every suggestion, next step, or recommendation strictly on verified project files (`docs/FEATURE_WORKFLOW.md`, `docs/TESTING_PROTOCOL.md`, `docs/INCIDENT_LOG.md`, `docs/adr/`, `docs/features/`, `docs/specs/`, and source code) — never propose unverified assumptions or invented work groupings.
- **Design System Engineering Rules**: Before creating or modifying any UI, component, layout, or style, read and strictly follow `docs/DESIGN_SYSTEM_RULES.md` alongside `DESIGN.md` (Tailwind v4 `@theme inline` / OKLCH semantic tokens, `src/components/ui/` primitives, RTL logical properties, zero new raw colors/hex). After every UI edit (new or existing feature), **automatically run `npm run check:design`** and report the exact pass/fail results and counts (`rawColorClasses`, `hardcodedHex`, `physicalDirection`) to the user; if debt decreased, offer or run `node scripts/check-design-tokens.mjs --update-baseline`.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

ا# Design System Engineering & Enforcement Rules

> مرجع عملي مُلزم لأي مطور أو AI Agent يعمل على واجهات المستخدم (UI / Components / CSS) في `frontend-course`.
> يكمّل هذا الملف `DESIGN.md` (الهوية البصرية والقيم) ولا يستبدله: `DESIGN.md` يشرح **ماذا** نعرض، وهذا الملف يفرض **كيف** نطبّقه ونفحصه برمجياً.

---

## 1. الطبقات الخمس للنظام (2026 Standard)

نظام التصميم ليس ملف Markdown فقط؛ هو بنية من 5 طبقات:

1. **Tokens SSOT (مصدر الحقيقة الوحيد):**
   - ملف المصدر الفعلي للألوان والـ Radius والخطوط هو `src/app/globals.css` بنظام **Tailwind CSS v4 (`@theme inline`)** وألوان **OKLCH**.
   - يُمنع الاعتماد على `tailwind.config.ts` القديم (صيغة v3 / `hsl(var(...))`) أو إضافة متغيرات ميتة خارج `globals.css`.
   - يُفصل دائماً بين **Primitive Tokens** (القيم الخام) و **Semantic Tokens** (`--background`, `--foreground`, `--card`, `--muted-foreground`, `--border`, `--primary`, `--primary-foreground`, `--destructive`).

2. **Primitives + CVA (مكونات مغلقة قابلة لإعادة الاستخدام):**
   - أي عنصر واجهة متكرر (زر، حقل، بطاقة، شارة، نافذة منبثقة، قائمة اختيار) يُستهلك حصراً من `src/components/ui/`.
   - لا تُنشئ أزراراً أو حقولاً خاماً بمزيج عشوائي من كلاسات Tailwind داخل الصفحات.
   - تُدار الأنماط عبر `class-variance-authority` (CVA) وبخصائص `variant` و `size` محددة، ولا تستهلك إلا Semantic Tokens.

3. **Hard Enforcement (الإلزام الآلي في الـ Lint/CI):**
   - التوثيق النصي وحده لا يمنع الانحراف البصري (Style Drift).
   - الهدف المعماري هو فرض القواعد آلياً عبر فحص ثابت (مثل `scripts/check-design-tokens.mjs` و ESLint/Oxlint) يمنع في أي كود جديد:
     - ألوان Tailwind الخام (`bg-blue-600`, `text-gray-500`, `border-slate-200`...).
     - أكواد الألوان الصلبة (`#fff`, `#09090b`...) خارج `globals.css`.
     - كلاسات الاتجاه الفيزيائية (`pl-`, `pr-`, `ml-`, `mr-`, `left-`, `right-`, `text-left`, `text-right`) إلا لحالات BiDi صريحة مع `dir="ltr"`.
     - المسافات أو الزوايا العشوائية غير الموثقة عند توفر token قياسي.

4. **Discovery, A11y & Visual Verification:**
   - فحص التباين (WCAG AA)، وأدوار ARIA، وحلقات التركيز (`focus-visible`)، وارتفاع أهداف اللمس (`>= 44px`).
   - التحقق في الوضعين الفاتح (`:root`) والمظلم (`.dark`) وتحت تفضيل `prefers-reduced-motion: reduce`.
   - يُوصى بإضافة كتالوج مكونات حي (Storybook) وفحص آلي عبر `@axe-core/playwright` ضمن `e2e/`.

5. **Agent Context & Golden Examples:**
   - `DESIGN.md` يحتوي على الهوية البصرية والقواعد المسماة (10% Primary Rule، Two-Weights Rule، Ambient Depth Rule).
   - عند بناء نمط متكرر (صفحة، بطاقة، نموذج، جدول)، اتبع مكوناً مرجعياً موثقاً (Golden Example) داخل المشروع بدلاً من اختراع تخطيط جديد.

---

## 2. القواعد الصارمة أثناء كتابة أو تعديل أي UI

- **مكونات موجودة أولاً:** افحص `src/components/ui/` قبل كتابة أي عنصر تفاعلي جديد.
- **Semantic Tokens فقط:** استخدم `bg-background`, `bg-card`, `text-foreground`, `text-muted-foreground`, `border-border`, `bg-primary`, `text-primary-foreground`, `border-destructive`... إلخ.
- **ممنوع الألوان الخام والـ Hex:** يُحظر إدخال أي `text-gray-*` / `bg-blue-*` / `#hex` جديد في `src/`.
- **RTL-First & BiDi:** استخدم الخصائص المنطقية دائماً (`ps-`, `pe-`, `ms-`, `me-`, `start-`, `end-`, `text-start`, `text-end`). لحقول البريد الإلكتروني والأكواد البرمجية أضف `dir="ltr"` مع `text-left placeholder:text-right` (أو `.bidi-ltr` للنص المختلط).
- **أهداف اللمس والوصول:** ارتفاع الأزرار والحقول `h-11` (44px) على الأقل، وكل زر أيقوني يحمل `aria-label` واضحاً.
- **لا إضافات غير مطلوبة (Minimalist Surface):** لا تضف شارات أو تدرجات نصية أو ظلالاً ملونة أو زجاجاً مبالغاً فيه لم تطلبها المتطلبات.
- **لا تكسر `prefers-reduced-motion`:** أي حركة جديدة يجب أن تحترم كتلة تقليل الحركة في `src/app/globals.css`.

---

## 3. العقد القياسي لأوامر الـ Agent (كيف يُطلب تعديل الـ UI)

عند تنفيذ أي مهمة UI، تحقق من توفر العناصر الأربعة التالية:

1. **المكونات المسموحة:** استخدم مكونات `src/components/ui/` المحددة فقط ولا تنشئ بدائل خام.
2. **التوكنز والاتجاه:** التزم بـ Semantic Tokens من `src/app/globals.css` والخصائص المنطقية (RTL).
3. **المرجع البصري (Golden Example):** طابق بنية وتباعد وطباعة المكوّن أو الصفحة المرجعية المحددة.
4. **بوابة التحقق:** نفّذ فحص الكود (`vp check` / `npm run check`) وتأكد من عدم إضافة أي ألوان خام أو مخالفات RTL قبل إعلان الاكتمال.

---

## 4. خط الأساس والثغرات المعروفة (Verified Baseline — 2026-12-21)

هذه ثغرات تم التحقق منها فعلياً في المستودع ويجب عدم زيادتها أو افتراض أنها محلولة:

- **تضارب Tailwind v3 / v4:** ما زال `tailwind.config.ts` موجوداً ويغلف المتغيرات بـ `hsl(var(...))` ويعرّف متغيرات غير موجودة في `globals.css` (`--gold`, `--blue-deep`, `--sidebar-*`, `--chart-*`).
- **تفاوت صيغ الألوان:** `--success` و `--warning` و `--destructive` ما زالت HEX في `globals.css` بينما باقي الألوان OKLCH.
- **كلاس `.g3-island`:** مذكور في `DESIGN.md` ومستخدم في `src/components/landing/FeaturesSection.tsx` لكنه غير معرّف في `src/app/globals.css`.
- **ديون قائمة في `src/` (يجب ألا تزيد مع أي تعديل جديد):**
  - **96** استخداماً لألوان Tailwind خام (`bg/text/border-gray/slate/blue/...`).
  - **174** كود Hex صلب خارج `globals.css`.
  - **131** كلاس اتجاه فيزيائي (`pl-/pr-/ml-/mr-/left-/right-/text-left/text-right`).
- **أدوات لم تُضَف بعد:** لا يوجد فحص آلي لتوكنز الـ UI في `eslint.config.mjs` أو `scripts/`، ولا يوجد Storybook أو `@axe-core/playwright`.

---

## 5. قائمة التحقق قبل تسليم أي تعديل UI

- [ ] استهلكت مكونات `src/components/ui/` الموجودة ولم أكرر عناصر خام.
- [ ] لا توجد أي ألوان خام (`gray-*`, `blue-*`, ...) أو أكواد `#hex` مضافة في الملفات المعدّلة.
- [ ] جميع خصائص التباعد والمحاذاة منطقية (RTL) وحقول الأكواد/البريد محصّنة بـ `dir="ltr"`.
- [ ] تم التحقق من التباين في الوضعين الفاتح والمظلم وأهداف اللمس (`>= 44px`).
- [ ] لم تُضَف حركات تتجاوز `prefers-reduced-motion`.
- [ ] لم تُزداد أي من ديون القسم (4).

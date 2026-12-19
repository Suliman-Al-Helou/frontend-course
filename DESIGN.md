---
name: Future House Academy
description: المنصة العربية المتخصصة في تعليم هندسة البرمجيات والتقنية الحديثة
colors:
  primary: "oklch(0.485 0.291 264.121)"
  primary-foreground: "oklch(1 0 0)"
  background-light: "oklch(0.985 0.001 286)"
  foreground-light: "oklch(0.17 0.005 286)"
  card-light: "oklch(1 0 0)"
  card-foreground-light: "oklch(0.17 0.005 286)"
  popover-light: "oklch(1 0 0)"
  popover-foreground-light: "oklch(0.17 0.005 286)"
  secondary-light: "oklch(0.955 0.002 286)"
  secondary-foreground-light: "oklch(0.17 0.005 286)"
  muted-light: "oklch(0.96 0.002 286)"
  muted-foreground-light: "oklch(0.48 0.012 286)"
  accent-light: "oklch(0.955 0.002 286)"
  accent-foreground-light: "oklch(0.17 0.005 286)"
  border-light: "oklch(0.915 0.003 286)"
  input-light: "oklch(0.89 0.003 286)"
  ring-light: "oklch(0.55 0.22 264)"
  background-dark: "oklch(0.115 0.002 286)"
  foreground-dark: "oklch(0.975 0.002 286)"
  card-dark: "oklch(0.158 0.003 286)"
  card-foreground-dark: "oklch(0.975 0.002 286)"
  popover-dark: "oklch(0.18 0.004 286)"
  popover-foreground-dark: "oklch(0.975 0.002 286)"
  secondary-dark: "oklch(0.21 0.004 286)"
  secondary-foreground-dark: "oklch(0.975 0.002 286)"
  muted-dark: "oklch(0.19 0.004 286)"
  muted-foreground-dark: "oklch(0.68 0.008 286)"
  accent-dark: "oklch(0.21 0.004 286)"
  accent-foreground-dark: "oklch(0.975 0.002 286)"
  border-dark: "oklch(0.24 0.004 286)"
  input-dark: "oklch(0.27 0.004 286)"
  ring-dark: "oklch(0.62 0.21 264)"
  success: "#1d8778"
  warning: "#dc8f09"
  destructive: "#dc2828"
  blue-deep: "#0d1b2a"
  blue-mid: "#2563eb"
  blue-light: "#60a5fa"
typography:
  display:
    fontFamily: "IBM Plex Sans Arabic, ui-sans-serif, system-ui, sans-serif"
    fontSize: "2.5rem"
    fontWeight: 700
    lineHeight: 1.2
  headline:
    fontFamily: "IBM Plex Sans Arabic, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 700
    lineHeight: 1.3
  title:
    fontFamily: "IBM Plex Sans Arabic, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.4
  body:
    fontFamily: "IBM Plex Sans Arabic, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "IBM Plex Sans Arabic, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.4
rounded:
  sm: "6px"
  md: "10px"
  lg: "12px"
  xl: "16px"
  2xl: "24px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  2xl: "48px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.lg}"
    padding: "0 24px"
    height: "44px"
  button-primary-hover:
    opacity: "0.9"
  input-field:
    backgroundColor: "{colors.background-light}"
    textColor: "{colors.foreground-light}"
    rounded: "{rounded.lg}"
    padding: "0 16px"
    height: "44px"
  card-surface:
    backgroundColor: "{colors.card-light}"
    textColor: "{colors.card-foreground-light}"
    rounded: "{rounded.xl}"
    padding: "24px"
---

# Design System: Future House Academy

## Overview

**Creative North Star: "The Modern Developer Sanctuary" (محراب المبرمج الحديث)**

منظومة بصرية هندسية صُممت لتقديم تجربة تعليمية برمجية رفيعة المستوى. تعتمد واجهة الهبوط الجديدة على **نظام ألوان OKLCH مستوحى من 21st.dev** يبدأ بالوضع الفاتح المحايد (Light-first Neutrals) مع وضع مظلم عالي التباين وجُزر عرض داكنة دائماً (`.g3-island`)، ويتوسطه لون **Electric Royal Blue** (`oklch(0.485 0.291 264.121)`) للدلالة على التفاعل والإنجاز دون تشويش بصري.

يرتكز النظام على توفير بيئة خالية من التشتيت (Zero Visual Clutter) تتيح للطالب الاستغراق في كتابة الأكواد وفهم المفاهيم المعمارية المعقدة لساعات طويلة دون إجهاد بصري، مع الحفاظ على لغة عربية تقنية واثقة وأصيلة.

**Key Characteristics:**

- **Light-First Neutrality + Dark Showcase Islands:** خلفية فاتحة هادئة (`--background: 0.985 0.001 286`) وبطاقات بيضاء نقية (`--card: 1 0 0`)، مع وضع مظلم متوازن وجُزر عرض داكنة مستقلة (`.g3-island`).
- **RTL-First Engineering:** خصائص هندسية منطقية (`ps/pe`, `start/end`) تحترم تدفق القراءة العربي وتدعم حقول الأكواد والبريد اللاتينية بسلاسة.
- **Purposeful Color Economy:** استخدام مقنن للألوان؛ اللون الأزرق الملكي الأساسي يخدم المهام التفاعلية فقط ولا يستهلك الواجهة كخلفيات زخرفية مبتذلة.

---

## Colors

لوحة ألوان بصيغة **OKLCH** مستوحاة من 21st.dev (بدرجة صفاء باردة خفيفة حول زاوية `286` للأسطح المحايدة وزاوية `264` للون الأساسي)، مصممة لتحقيق تباين WCAG AA في الوضعين الفاتح والمظلم.

> **ملاحظة انتقال (Changelog):** تم اعتماد لوحة **Electric Royal Blue** (`oklch(0.485 0.291 264.121)`) بنظام ألوان OKLCH الفاتح أولاً (Light-first) بديلاً عن اللوحة البنفسجية السابقة ذات التوجه الداكن أولاً، وتُطبق هذه القيم الآن مباشرة داخل `src/app/globals.css`. للرجوع إلى المرجع السابق، يُشار إلى الوسم **`v1.0-pre-21st-ui`**.

### Primary

- **Electric Royal Blue** (`--primary`: `oklch(0.485 0.291 264.121)` — موحد في الوضعين الفاتح والمظلم): اللون الأساسي للأزرار الرئيسية، وحلقات التركيز، ومؤشرات النقر التفاعلية.
- **Electric Royal Blue Hover** (`--primary-hover`: `oklch(0.44 0.27 264.121)` بالوضع الفاتح / `oklch(0.54 0.26 264.121)` بالوضع المظلم): حالة التحويم للأزرار الأساسية.
- **Pure White** (`--primary-foreground`: `oklch(1 0 0)`): نص أبيض نقي فوق خلفيات `primary`.
- **Royal Glow** (`--ring`: `oklch(0.55 0.22 264)` بالوضع الفاتح / `oklch(0.62 0.21 264)` بالوضع المظلم): حلقة التركيز التفاعلية (`focus-visible`).

### Secondary & Brand Accents

- **Cyber Blue Mid** (`#2563eb` / `hsl(var(--blue-mid))`): لون العلامة التجارية التكميلي المستخدم في بطاقات الأكواد وشارات الـ Terminal.
- **Glacier Blue Light** (`#60a5fa` / `hsl(var(--blue-light))`): تدرج مكمل لأيقونات الهوية وشعارات المسارات.

### Named Color Tokens & Neutral Surfaces (OKLCH)

| التوكن                                           | الوضع الفاتح (`:root` — افتراضي)                       | الوضع المظلم (`.dark` / `.g3-island`)                  | الاستخدام                            |
| ------------------------------------------------ | ------------------------------------------------------ | ------------------------------------------------------ | ----------------------------------- |
| `--background`                                   | **Canvas Mist** — `oklch(0.985 0.001 286)`             | **Obsidian Night** — `oklch(0.115 0.002 286)`          | خلفية الصفحة الكلية                 |
| `--foreground`                                   | **Ink Charcoal** — `oklch(0.17 0.005 286)`             | **Starlight White** — `oklch(0.975 0.002 286)`         | النصوص والعناوين الأساسية            |
| `--card`                                         | **Pure Surface** — `oklch(1 0 0)`                      | **Slate Surface** — `oklch(0.158 0.003 286)`           | أسطح البطاقات والحاويات             |
| `--card-foreground`                              | **Ink Charcoal** — `oklch(0.17 0.005 286)`             | **Starlight White** — `oklch(0.975 0.002 286)`         | نصوص البطاقات                       |
| `--popover`                                      | **Floating Surface** — `oklch(1 0 0)`                  | **Elevated Slate** — `oklch(0.18 0.004 286)`           | القوائم المنبثقة                    |
| `--popover-foreground`                           | **Ink Charcoal** — `oklch(0.17 0.005 286)`             | **Starlight White** — `oklch(0.975 0.002 286)`         | نصوص القوائم المنبثقة               |
| `--primary`                                      | **Electric Royal Blue** — `oklch(0.485 0.291 264.121)` | **Electric Royal Blue** — `oklch(0.485 0.291 264.121)` | اللون الأساسي التفاعلي               |
| `--primary-foreground`                           | **Pure White** — `oklch(1 0 0)`                        | **Pure White** — `oklch(1 0 0)`                        | النص فوق `primary`                  |
| `--secondary` / `--accent`                       | **Soft Mist** — `oklch(0.955 0.002 286)`               | **Carbon Surface** — `oklch(0.21 0.004 286)`           | الأسطح التفاعلية الثانوية            |
| `--secondary-foreground` / `--accent-foreground` | **Ink Charcoal** — `oklch(0.17 0.005 286)`             | **Starlight White** — `oklch(0.975 0.002 286)`         | نصوص الأسطح الثانوية                 |
| `--muted`                                        | **Quiet Cloud** — `oklch(0.96 0.002 286)`              | **Midnight Well** — `oklch(0.19 0.004 286)`            | الخلفيات الهادئة                    |
| `--muted-foreground`                             | **Muted Slate** — `oklch(0.48 0.012 286)`              | **Silver Fog** — `oklch(0.68 0.008 286)`               | النصوص التوضيحية والتسميات الثانوية |
| `--border`                                       | **Hairline Frost** — `oklch(0.915 0.003 286)`          | **Graphite Line** — `oklch(0.24 0.004 286)`            | حدود الفواصل بوزن `1px`             |
| `--input`                                        | **Input Stone** — `oklch(0.89 0.003 286)`              | **Steel Field** — `oklch(0.27 0.004 286)`              | إطارات حقول الإدخال                  |
| `--ring`                                         | **Royal Glow** — `oklch(0.55 0.22 264)`                | **Royal Glow** — `oklch(0.62 0.21 264)`                | حلقة التركيز التفاعلية              |

### Named Rules

**The 10% Primary Rule.** اللون الأساسي (`--primary`) لا يغطي أكثر من 10% من مساحة أي شاشة معروضة؛ تفرده وندرته هي مصدر جاذبيته وقوته التوجيهية لنظر الطالب.

**Always-Dark Showcase Islands.** استخدم الكلاس `.g3-island` لعزل أقسام العرض الداكنة داخل الصفحة الفاتحة دون تغيير `color-scheme` لباقي الصفحة.

---

## Typography

**Display & Body Font:** `IBM Plex Sans Arabic` (مع بدائل: `ui-sans-serif, system-ui, sans-serif`).
**Character:** خط هندسي حديث، يجمع بين وضوح الخط الطباعي الكوفي ورصانة واجهات الأنظمة التقنية المعاصرة.

### Hierarchy

- **Display** (Bold 700, `2.5rem` / 40px, Line-height: 1.2): عناوين صفحات الهبوط والشاشات الترحيبية الكبرى.
- **Headline** (Bold 700, `1.75rem` / 28px, Line-height: 1.3): عناوين الأقسام الرئيسية ولوحات التحكم.
- **Title** (Semibold 600, `1.25rem` / 20px, Line-height: 1.4): عناوين الكروت والدروس والوحدات التعليمية.
- **Body** (Regular 400, `0.9375rem` / 15px, Line-height: 1.6): نصوص المقالات والوصف وشروحات المسارات (بمقياس قراءة 65-75 حرفاً لكل سطر).
- **Label** (Medium 500, `0.875rem` / 14px, Line-height: 1.4): تسميات حقول الإدخال، الأزرار، والروابط.

### Named Rules

**The Two-Weights Rule.** لا تدمج أكثر من وزنين طباعيين (Regular و Bold/Semibold) في نفس شاشة التفاعل لحفظ التماسك البصري.

---

## Layout

- **Container Scale:** الحاوية العامة للصفحات لا تتجاوز `max-w-7xl` (1280px) مع هوامش جانبية متجاوبة (`px-4 sm:px-6 lg:px-8`).
- **Vertical Rhythm:** التباعد العمودي بين الأقسام الرئيسية هو `py-12` (48px) أو `py-16` (64px).
- **RTL Fluid Grid:** شبكة تعتمد التباعد المنطقي؛ المسافات الأفقية تستخدم دائماً الفئات المنطقية (`ps-4`, `pe-4`, `ms-2`, `me-2`) لتجنب أخطاء تداخل الأيقونات.

---

## Elevation & Depth

يعتمد النظام على **الطبقات اللونية الناعمة (Tonal Layering)** بدلاً من الظلال الكثيفة أو الزخرفية:

- الأسطح في وضع السكون مسطحة مع تحديد بحدود رقيقة `1px border-border`.
- الظلال تظهر فقط استجابة لحالات التفاعل (Hover على بطاقات الكورسات) كظل ناعم منتشر (`shadow-md`).

### Shadow Vocabulary

- **Rest Surface:** لا يوجد ظل (`shadow-none`)، والعمق يتحقق بالفارق اللوني بين `--background` و `--card` مع حدود `--border`.
- **Active / Hover Card:** `box-shadow: 0 4px 20px -2px rgba(0, 0, 0, 0.08)` (أو `rgba(0, 0, 0, 0.35)` في الوضع المظلم).

### Named Rules

**The Ambient Depth Rule.** الظلال وظيفية وليست ديكوراً؛ لا تستخدم ظلالاً ملونة (Colored Halos) أو ظلالاً صلبة (Hard 4px offset shadows).

---

## Shapes

- **Corner Radius:**
  - العناصر التفاعلية الصغيرة (Badges, Chips): `rounded-sm` (6px).
  - الأزرار وحقول الإدخال (Buttons & Inputs): `rounded-lg` (12px) أو `rounded-xl` (12px/14px).
  - البطاقات والحاويات الرئيسية (Cards & Modals): `rounded-2xl` (16px).
- **Borders:** سمك الحدود ثابت دائماً عند `1px`؛ لا تستخدم حدوداً سميكة ملونة لتمييز البطاقات.

---

## Components

### Buttons

- **Shape:** زوايا دائرية بـ `rounded-xl` بارتفاع موحد `h-11` (44px).
- **Primary:** خلفية `bg-primary`، نص `text-primary-foreground`، ووزن `font-semibold`.
- **States:**
  - التحويم: `hover:bg-primary/90` مع انتقال سلس `duration-200`.
  - الضغط: `active:scale-[0.99]`.
  - التحميل: استبدال المحتوى بـ `<Loader2 className="animate-spin" />` مع `aria-busy="true"`.
  - التركيز: `focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2`.

### Inputs / Form Fields

- **Shape:** ارتفاع `h-11` (44px) بـ `rounded-xl` وخلفية `bg-background` وحدود `border-border`.
- **Focus:** `focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none`.
- **BiDi Support:** حقول الإيميل والرموز البرمجية تُعطى صراحة `dir="ltr"` و `text-left placeholder:text-right`.
- **Error State:** حدود بلون الخطأ `border-destructive` وتنبيه صوتي `role="alert"`.

### Cards & Surfaces

- **Style:** خلفية `bg-card`، حدود `border border-border`، وزوايا `rounded-2xl` بتبطين داخلي `p-6` أو `p-8`.

---

## Motion System (21st.dev-Inspired)

حركات خفيفة ووظيفية مستوحاة من نمط الحركة النشط في 21st.dev (`_reference/21st-dev/src/index.css`) مع احترام اتجاه القراءة العربي (`RTL`).

### Active Motion Classes & Tokens

| الكلاس            | التوقيت ومنحنى الحركة                  | السلوك والغرض                                                                                                                  |
| ---------------- | -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `.g-reveal`      | `0.8s cubic-bezier(0.2, 0.7, 0.2, 1)`  | ظهور تدريجي بانزلاق `translateY(16px)` عند تحول `data-in="false"` إلى `data-in="true"`.                                         |
| `.g3-pb-1..7`    | ثابت (7 طبقات متدرجة)                  | ضبابية متدرجة للشريط العلوي اللاصق (Progressive Blur) بـ 7 أقنعة `mask-image` من `0.5px` حتى `28px`.                            |
| `.g-drift`       | `var(--d, 90s) linear infinite`        | حركة شريط لا نهائية (Marquee) للخلفية؛ يدعم `data-dir="r"` لعكس الاتجاه.                                                         |
| `.g-swap`        | `0.35s cubic-bezier(0.2, 0.7, 0.2, 1)` | تبديل ناعم للمحتوى أو التبويبات مع `blur(4px)` و `translateY(6px)`.                                                            |
| `.g-step-fill`   | `linear both`                          | شريط تقدم `scaleX(0 → 1)` لبطاقات العرض المتتابعة (`transform-origin: right center` لـ RTL).                                   |
| `.g5-ap-cursor`  | `0.72s cubic-bezier(0.65, 0, 0.35, 1)` | حركة مؤشر العرض التلقائي (Auto-play cursor) فوق واجهة الـ Hero.                                                                |
| `.g5-ap-ring`    | `0.42s ease-out forwards`              | حلقة نقر تتوسع (`scale 0.4 → 1.65`) بلون `--primary` مع تلاشي الشفافية.                                                         |
| `.g5p-bounce`    | `0.52s cubic-bezier(0.3, 1.6, 0.5, 1)` | قفزة خفيفة `translateY(-14px)` لتنبيهات التفاعل والأزرار المميزة.                                                               |
| `.g5cc-peek`     | `0.36s cubic-bezier(0.3, 1.5, 0.5, 1)` | إطلالة ظهور `translateY(8px)` مع شفافية لعناصر الشريط أو التسميات السفلية.                                                      |
| `.fh-eq-bar`     | `0.9s ease-in-out infinite`            | مؤشر معادل صوتي (`scaleY(0.35 → 1)`) في بطاقة البث المباشر (`transform-origin: bottom center`).                                |
| `.fh-float-hand` | `1.35s cubic-bezier(0.2, 0.8, 0.2, 1)` | حركة رفع اليد/التفاعل العائم من `translateY(8px)` حتى `translateY(-54px)` مع تلاشي تدريجي.                                      |
| `.fx-focus`      | `filter 0.28s` / `transform 0.26s`     | تمويه البطاقات المجاورة بـ `blur(3.5px)` عند التحويم أو التركيز على `.fx-tile` (تحت `@media (hover: hover)`) دون خفض الشفافية. |

### Reduced Motion Requirement (`prefers-reduced-motion: reduce`)

يجب تعطيل جميع الحركات والانتقالات تلقائياً عند تفعيل تفضيل تقليل الحركة في النظام:

- إيقاف `scroll-behavior` (`auto`) وتعطيل `animation` و `transition` عبر جميع العناصر (`*`, `::before`, `::after`).
- تعطيل جميع الكلاسات النشطة (`.g-swap`, `.g-step-fill`, `.g-drift`, `.g5-ap-ring`, `.g5p-bounce`, `.g5cc-peek`, `.fh-eq-bar`, `.fh-float-hand` وغيرها).
- إخفاء `.g5-ap-cursor` بالكامل (`display: none !important`).
- إظهار عناصر `.g-reveal` فوراً (`opacity: 1 !important; transform: none !important`).
- إلغاء الإمالة ثلاثية الأبعاد `.fx-tilt` (`transform: none !important`).

---

## Do's and Don'ts

### Do:

- **Do** استخدام الخصائص المنطقية للاتجاهات (`start`, `end`, `ps`, `pe`, `ms`, `me`) لضمان صحة الاتجاه في الواجهة العربية.
- **Do** استخدام `text-primary-foreground` مع أي عنصر يحمل خلفية `bg-primary` لمنع فشل التباين في الوضع المظلم.
- **Do** إعطاء الأزرار وحقول الإدخال ارتفاعاً لا يقل عن `44px` لضمان ملاءمتها للمس على الهواتف.
- **Do** تزويد أيقونات التفاعل وأزرار الإغلاق/الكشف بوسوم `aria-label` واضحة.

### Don't:

- **Don't** استخدام تدرجات لونية للنصوص (Gradient Text) تحت أي ظرف.
- **Don't** استخدام ألوان خام أو ثوابت مثل `text-gray-500` أو `bg-blue-600`؛ التزم بالتوكنز الدلالية (`text-muted-foreground`, `bg-primary`).
- **Don't** وضع عناصر تفاعلية (`<a>` أو `<button>`) داخل وسم `<label>`.
- **Don't** استخدام تأثيرات الزجاج المبالغ فيها (Heavy Glassmorphism) أو الظلال النيونية التي تشتت تجربة القراءة والتعلم.

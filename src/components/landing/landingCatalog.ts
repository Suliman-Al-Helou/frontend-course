export type CourseLevel = "beginner" | "intermediate" | "advanced";
export type CourseStatus = "published" | "coming_soon" | "draft";

export interface CourseLesson {
  title: string;
  duration: string;
  isPreview?: boolean;
  hasQuiz?: boolean;
}

export interface CourseSectionItem {
  title: string;
  lessons: CourseLesson[];
}

export interface CourseItem {
  id: string;
  title: string;
  shortTitle: string;
  description: string;
  level: CourseLevel;
  levelLabel: string;
  status: CourseStatus;
  statusLabel: string;
  durationHours: number;
  studentsLabel: string;
  category: string;
  rank?: number;
  sections: CourseSectionItem[];
  variant:
    | "python"
    | "react"
    | "javascript"
    | "nextjs"
    | "flutter"
    | "devops"
    | "ai-python"
    | "typescript"
    | "sql"
    | "laravel";
}

export const ALL_COURSES: CourseItem[] = [
  {
    id: "javascript-es6",
    title: "JavaScript الحديث \u2066ES6+\u2069",
    shortTitle: "JavaScript ES6+",
    description:
      "إتقان JavaScript الحديثة من الأساسيات حتى المفاهيم المتقدمة مثل Promises و Async/Await والـ Modules.",
    level: "beginner",
    levelLabel: "مبتدئ",
    status: "published",
    statusLabel: "متاح الآن",
    durationHours: 6,
    studentsLabel: "مسار أساسي",
    category: "تطوير الويب",
    rank: 1,
    sections: [
      {
        title: "أساسيات JavaScript",
        lessons: [
          { title: "مقدمة لـ JavaScript", duration: "13 د", isPreview: true },
          { title: "المتغيرات let و const و var", duration: "20 د", hasQuiz: true },
        ],
      },
      {
        title: "البرمجة غير المتزامنة",
        lessons: [{ title: "Promises و Async/Await", duration: "40 د", hasQuiz: true }],
      },
    ],
    variant: "javascript",
  },
  {
    id: "python-zero-to-pro",
    title: "Python من الصفر إلى الاحتراف",
    shortTitle: "Python",
    description:
      "كورس شامل يأخذك من لا تعرف شيئاً عن البرمجة إلى مستوى يُمكّنك من بناء مشاريع حقيقية بلغة Python.",
    level: "beginner",
    levelLabel: "مبتدئ",
    status: "published",
    statusLabel: "متاح الآن",
    durationHours: 4,
    studentsLabel: "مسار أساسي",
    category: "البرمجة الأساسية",
    rank: 2,
    sections: [
      {
        title: "أساسيات Python",
        lessons: [
          { title: "مقدمة وتثبيت البيئة", duration: "15 د", isPreview: true },
          { title: "المتغيرات وأنواع البيانات", duration: "22 د", hasQuiz: true },
          { title: "الشروط والحلقات", duration: "30 د", hasQuiz: true },
        ],
      },
      {
        title: "الدوال والوحدات",
        lessons: [{ title: "تعريف الدوال واستخدامها", duration: "25 د", hasQuiz: true }],
      },
    ],
    variant: "python",
  },
  {
    id: "react-web-dev",
    title: "تطوير تطبيقات الويب بـ React",
    shortTitle: "React",
    description:
      "تعلّم بناء تطبيقات ويب تفاعلية احترافية باستخدام React من المفاهيم الأساسية حتى Hooks المتقدمة وإدارة الحالة.",
    level: "intermediate",
    levelLabel: "متوسط",
    status: "published",
    statusLabel: "متاح الآن",
    durationHours: 5,
    studentsLabel: "مسار تطبيقي",
    category: "الواجهات الأمامية",
    rank: 3,
    sections: [
      {
        title: "أساسيات React",
        lessons: [
          { title: "مقدمة لـ React و JSX", duration: "20 د", isPreview: true },
          { title: "Components و Props", duration: "25 د", hasQuiz: true },
        ],
      },
      {
        title: "React Hooks",
        lessons: [{ title: "useState و useEffect", duration: "30 د", hasQuiz: true }],
      },
    ],
    variant: "react",
  },
  {
    id: "nextjs-14-pro",
    title: "Next.js — تطوير مواقع احترافية",
    shortTitle: "Next.js",
    description:
      "تعلّم بناء مواقع ويب كاملة بـ Next.js مع App Router و Server Components وتحسين الأداء الاحترافي.",
    level: "advanced",
    levelLabel: "متقدم",
    status: "published",
    statusLabel: "متاح الآن",
    durationHours: 7,
    studentsLabel: "مسار متقدم",
    category: "الواجهات الأمامية",
    rank: 4,
    sections: [
      {
        title: "App Router",
        lessons: [
          { title: "مقدمة لـ Next.js", duration: "18 د", isPreview: true },
          { title: "Server Components vs Client Components", duration: "40 د", hasQuiz: true },
        ],
      },
    ],
    variant: "nextjs",
  },
  {
    id: "flutter-mobile",
    title: "Flutter — تطوير تطبيقات الجوال",
    shortTitle: "Flutter",
    description: "بناء تطبيقات iOS و Android احترافية بكود واحد باستخدام Flutter ولغة Dart.",
    level: "intermediate",
    levelLabel: "متوسط",
    status: "coming_soon",
    statusLabel: "قريباً",
    durationHours: 8,
    studentsLabel: "قريباً",
    category: "تطبيقات الجوال",
    sections: [
      {
        title: "قيد الإعداد",
        lessons: [{ title: "أساسيات Dart وتصميم الواجهات", duration: "قريباً" }],
      },
    ],
    variant: "flutter",
  },
  {
    id: "devops-docker",
    title: "DevOps و Docker من الصفر",
    shortTitle: "DevOps & Docker",
    description: "تعلّم DevOps الحديث مع Docker و Kubernetes و CI/CD لرفع مشاريعك باحترافية.",
    level: "advanced",
    levelLabel: "متقدم",
    status: "coming_soon",
    statusLabel: "قريباً",
    durationHours: 9,
    studentsLabel: "قريباً",
    category: "البنية التحتية",
    sections: [
      {
        title: "قيد الإعداد",
        lessons: [{ title: "بناء الحاويات مع Dockerfile و Compose", duration: "قريباً" }],
      },
    ],
    variant: "devops",
  },
  {
    id: "ai-with-python",
    title: "الذكاء الاصطناعي مع Python",
    shortTitle: "AI & Python",
    description:
      "مدخل شامل لعالم الذكاء الاصطناعي وتعلم الآلة باستخدام Python وأشهر المكتبات العلمية.",
    level: "advanced",
    levelLabel: "متقدم",
    status: "coming_soon",
    statusLabel: "قريباً",
    durationHours: 10,
    studentsLabel: "قريباً",
    category: "الذكاء الاصطناعي",
    sections: [
      {
        title: "قيد الإعداد",
        lessons: [{ title: "مدخل إلى نماذج تعلم الآلة", duration: "قريباً" }],
      },
    ],
    variant: "ai-python",
  },
  {
    id: "typescript-pro",
    title: "TypeScript من المبتدئ للمحترف",
    shortTitle: "TypeScript",
    description: "إتقان TypeScript لكتابة كود JavaScript أكثر أماناً وقابلية للصيانة.",
    level: "intermediate",
    levelLabel: "متوسط",
    status: "draft",
    statusLabel: "خارطة الطريق",
    durationHours: 4.5,
    studentsLabel: "مسار قادم",
    category: "تطوير الويب",
    sections: [
      { title: "مخطط المنهج", lessons: [{ title: "Interfaces و Generics", duration: "قادم" }] },
    ],
    variant: "typescript",
  },
  {
    id: "sql-postgresql",
    title: "قواعد البيانات SQL و PostgreSQL",
    shortTitle: "SQL & PostgreSQL",
    description:
      "تعلّم التعامل مع قواعد البيانات العلائقية من الأساسيات حتى الاستعلامات المتقدمة والأداء.",
    level: "beginner",
    levelLabel: "مبتدئ",
    status: "draft",
    statusLabel: "خارطة الطريق",
    durationHours: 3.5,
    studentsLabel: "مسار قادم",
    category: "قواعد البيانات",
    sections: [
      { title: "مخطط المنهج", lessons: [{ title: "تصميم الجداول والفهارس", duration: "قادم" }] },
    ],
    variant: "sql",
  },
  {
    id: "laravel-apis",
    title: "Laravel — بناء APIs احترافية",
    shortTitle: "Laravel APIs",
    description:
      "بناء RESTful APIs كاملة ومحكمة باستخدام Laravel مع المصادقة والصلاحيات والاختبارات.",
    level: "intermediate",
    levelLabel: "متوسط",
    status: "draft",
    statusLabel: "خارطة الطريق",
    durationHours: 5.5,
    studentsLabel: "مسار قادم",
    category: "الأنظمة الخلفية",
    sections: [
      { title: "مخطط المنهج", lessons: [{ title: "المصادقة والاختبارات", duration: "قادم" }] },
    ],
    variant: "laravel",
  },
];

export const PUBLISHED_COURSES = ALL_COURSES.filter((c) => c.status === "published");
export const COMING_SOON_COURSES = ALL_COURSES.filter((c) => c.status === "coming_soon");
export const ROADMAP_COURSES = ALL_COURSES.filter((c) => c.status === "draft");

export const CATEGORY_GROUPS = [
  {
    label: "المسارات والمستويات",
    items: [
      { name: "مبتدئ من الصفر", count: "3", icon: "sparkles" },
      { name: "متوسط تطبيقي", count: "4", icon: "layout" },
      { name: "متقدم ومعماري", count: "3", icon: "boxes" },
      { name: "تطوير الويب", count: "4", icon: "palette" },
      { name: "الواجهات الأمامية", count: "2", icon: "image" },
      { name: "الأنظمة الخلفية و APIs", count: "2", icon: "panelBottom" },
    ],
  },
  {
    label: "المجالات التقنية",
    items: [
      { name: "البرمجة الأساسية", count: "Python", icon: "mousePointer" },
      { name: "الذكاء الاصطناعي", count: "AI/ML", icon: "messageSquare" },
      { name: "قواعد البيانات", count: "SQL", icon: "grid" },
      { name: "تطبيقات الجوال", count: "Flutter", icon: "menu" },
      { name: "البنية التحتية", count: "Docker", icon: "blend" },
      { name: "متابعة التقدم", count: "✓", icon: "logIn" },
    ],
  },
];

export interface ThemePreset {
  id: string;
  name: string;
  swatch: string;
  bg: string;
  surface: string;
  text: string;
  muted: string;
  bar: string;
  border: string;
}

const createTheme = (
  id: string,
  name: string,
  swatch: string,
  bg: string,
  surface: string,
  text: string,
  muted: string,
  bar: string,
  border: string,
): ThemePreset => ({ id, name, swatch, bg, surface, text, muted, bar, border });

export const WORKSPACE_THEMES: ThemePreset[] = [
  createTheme(
    "obsidian",
    "داكن IDE",
    "#111111",
    "#0a0a0c",
    "#111114",
    "#ffffff",
    "#9095a0",
    "#ffffff",
    "rgba(255,255,255,0.09)",
  ),
  createTheme(
    "indigo",
    "تركيز نيلي",
    "#6366f1",
    "#131426",
    "#1e1f38",
    "#e0e7ff",
    "#9aa5ce",
    "#818cf8",
    "rgba(129,140,248,0.2)",
  ),
  createTheme(
    "emerald",
    "أخضر هادئ",
    "#34d399",
    "#0b1612",
    "#13241d",
    "#ecfdf5",
    "#86b8a3",
    "#34d399",
    "rgba(52,211,153,0.18)",
  ),
  createTheme(
    "coral",
    "قراءة دافئة",
    "#d97757",
    "#faf9f5",
    "#ffffff",
    "#262624",
    "#6f6c64",
    "#d97757",
    "#e9e6dc",
  ),
];

export const CONTACT_EMAIL = "contact@futurehouse.ps";
export const WHATSAPP_URL = "https://wa.me/972592877251";

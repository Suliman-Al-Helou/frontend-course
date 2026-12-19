"use client";

import { CheckCircle2, Quote, Star, X } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { RevealCard, RevealTitle, ScrollParallaxSilk } from "./MotionPrimitives";
import { SilkHeroBackground } from "./SilkHeroBackground";

interface Testimonial {
  name: string;
  role: string;
  rating: number;
  text: string;
}

const TESTIMONIALS: Testimonial[] = [
  {
    name: "عبد الرحمن ابو العيس",
    role: "مطور Frontend — وظّف بعد ٦ أشهر",
    rating: 5,
    text: "كنت أبحث عن منصة تُعلّم البرمجة بالعربية بشكل جاد. وجدت ما أريد هنا. الكورسات منظمة، والاختبارات تُثبّت المعلومة، والمدربون يردون على كل سؤال.",
  },
  {
    name: "راوية مشتهى",
    role: "مهندسة بيانات — انتقلت من المحاسبة",
    rating: 5,
    text: "تغيير مساري المهني بدا مستحيلاً حتى وجدت المنصة. بعد سنة كاملة من التعلم المنتظم، أعمل الآن كمهندسة بيانات. الشهادة ساعدتني كثيراً في المقابلات.",
  },
  {
    name: "سليمان الحلو",
    role: "مطور مواقع — طالب جامعي",
    rating: 5,
    text: "أفضل استثمار في نفسي. الفيديوهات عالية الجودة، الشرح بالعربية الواضحة، وطريقة التقدم المحكوم جعلتني أفهم فعلاً لا مجرد أحفظ.",
  },
];

const COMPARISON_ROWS = [
  {
    aspect: "التسلسل والمنهج",
    futureHouse: "مسارات هندسية متدرّجة من الصفر حتى بناء المشاريع",
    traditional: "فيديوهات متفرّقة ومقالات بدون خطة واضحة",
  },
  {
    aspect: "الفهم والتطبيق",
    futureHouse: "تطبيق عملي واختبارات تثبيت بعد كل مفهوم",
    traditional: "مشاهدة سلبية تنتهي بنسيان الكود سريعاً",
  },
  {
    aspect: "التوجيه والدعم",
    futureHouse: "لقاءات Zoom ومراجعة كود مباشرة مع المدرب",
    traditional: "بحث فردي طويل دون مرجع يوجّهك عند التوقف",
  },
  {
    aspect: "متابعة الإنجاز",
    futureHouse: "لوحة طالب واضحة تُظهر ما أنجزته وما تبقّى",
    traditional: "روابط ومحفوظات مبعثرة دون تتبّع فعلي للتقدّم",
  },
  {
    aspect: "اللغة والمصطلحات",
    futureHouse: "شرح عربي سلس مع الحفاظ على المصطلح التقني الدقيق",
    traditional: "محتوى مترجم حرفياً أو لغة غير متّسقة",
  },
  {
    aspect: "بيئة التعلّم",
    futureHouse: "منصة واحدة تجمع المنهج، الاختبارات، واللقاءات",
    traditional: "التنقّل المستمر بين عدة منصات ومشتّتات",
  },
];

export default function TestimonialsSection() {
  return (
    <section
      id="testimonials"
      aria-labelledby="testimonials-title"
      className="relative scroll-mt-20 overflow-hidden border-t border-border/60 bg-background py-20 md:py-24"
    >
      <ScrollParallaxSilk className="pointer-events-none absolute inset-x-0 -top-24 h-80 opacity-65">
        <SilkHeroBackground subtle />
      </ScrollParallaxSilk>

      <div className="relative z-10 mx-auto max-w-[1152px] px-4 sm:px-6">
        {/* Side-by-side comparison */}
        <div className="mb-20">
          <RevealTitle className="mb-10 max-w-[620px]">
            <h2 className="text-[32px] font-bold leading-[1.2] tracking-[-0.02em] text-foreground sm:text-[42px]">
              الفرق مع <span className="bidi-ltr inline-block text-primary">Future House</span>
            </h2>
            <p className="mt-2.5 text-[15.5px] leading-[1.6] text-muted-foreground">
              مقارنة واضحة بين بيئة تعلّم منظّمة وبين الاعتماد على مصادر متفرّقة وعشوائية.
            </p>
          </RevealTitle>

          <RevealCard delay={0.08}>
            <div className="overflow-hidden rounded-[22px] border border-border bg-card shadow-sm">
              {/* Header row */}
              <div className="grid border-b border-border md:grid-cols-[190px_1fr_1fr]">
                <div className="hidden items-center px-6 py-4 text-[12px] font-semibold text-muted-foreground md:flex">
                  وجه المقارنة
                </div>
                <div className="flex items-center gap-2 border-b border-border bg-primary/[0.06] px-6 py-4 md:border-b-0 md:border-x">
                  <CheckCircle2 className="h-4 w-4 text-primary" aria-hidden="true" />
                  <span className="bidi-ltr text-[14px] font-bold text-primary">Future House</span>
                </div>
                <div className="flex items-center gap-2 bg-muted/35 px-6 py-4 text-[13.5px] font-semibold text-muted-foreground">
                  <X className="h-4 w-4 text-muted-foreground/80" aria-hidden="true" />
                  التعلّم العشوائي والمصادر المتفرقة
                </div>
              </div>

              {/* Comparison rows */}
              <div className="divide-y divide-border/80">
                {COMPARISON_ROWS.map((row) => (
                  <div
                    key={row.aspect}
                    className="grid transition-colors hover:bg-foreground/[0.015] md:grid-cols-[190px_1fr_1fr]"
                  >
                    <div className="px-6 pb-1 pt-4 text-[13px] font-semibold text-foreground md:flex md:items-center md:py-4">
                      {row.aspect}
                    </div>
                    <div className="flex items-start gap-2.5 bg-primary/[0.03] px-6 py-3 text-[13.5px] font-medium leading-relaxed text-foreground md:items-center md:border-x md:border-border/70 md:py-4">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 md:mt-0">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <span>{row.futureHouse}</span>
                    </div>
                    <div className="flex items-start gap-2.5 bg-muted/20 px-6 pb-4 pt-2 text-[13px] leading-relaxed text-muted-foreground md:items-center md:py-4">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-foreground/[0.06] text-muted-foreground/80 md:mt-0">
                        <X className="h-3 w-3" aria-hidden="true" />
                      </span>
                      <span>{row.traditional}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </RevealCard>
        </div>

        {/* Student Testimonials */}
        <div>
          <RevealTitle className="mb-10 max-w-[540px]">
            <h2
              id="testimonials-title"
              className="text-[32px] font-bold leading-[1.15] tracking-[-0.02em] text-foreground sm:text-[42px]"
            >
              قصص نجاح طلابنا
            </h2>
            <p className="mt-2.5 text-[15.5px] leading-[1.6] text-muted-foreground">
              أكثر من 500 طالب وطالبة وثّقوا تجربتهم وبدأوا مسيرتهم الاحترافية في سوق العمل التقني.
            </p>
          </RevealTitle>

          <div className="grid gap-4 md:grid-cols-3">
            {TESTIMONIALS.map((t, i) => (
              <RevealCard key={t.name} delay={i * 0.09}>
                <article className="relative flex h-full flex-col justify-between rounded-[22px] border border-border bg-card p-6 transition-colors hover:border-primary/35">
                  <Quote
                    className="absolute left-5 top-5 h-6 w-6 text-primary/15"
                    aria-hidden="true"
                  />
                  <div>
                    <div
                      className="mb-4 flex items-center gap-0.5"
                      role="img"
                      aria-label={`تقييم ${t.rating} من 5 نجوم`}
                    >
                      {Array.from({ length: t.rating }).map((_, j) => (
                        <Star
                          key={j}
                          className="h-4 w-4 fill-warning text-warning"
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <p className="text-[14px] leading-[1.8] text-muted-foreground">
                      &ldquo;{t.text}&rdquo;
                    </p>
                  </div>

                  <div className="mt-6 flex items-center gap-3 border-t border-border/70 pt-4">
                    <Avatar name={t.name} size="md" bordered className="shrink-0" />
                    <div className="min-w-0">
                      <p className="flex items-center gap-1.5 truncate text-[13.5px] font-semibold text-foreground">
                        {t.name}
                        <CheckCircle2
                          className="h-3.5 w-3.5 shrink-0 text-primary"
                          aria-hidden="true"
                        />
                      </p>
                      <p className="truncate text-[12px] text-muted-foreground">{t.role}</p>
                    </div>
                  </div>
                </article>
              </RevealCard>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

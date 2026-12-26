"use client";

import { useEffect, useState, useRef } from "react";
import { Mail, MessageCircle, Plus, Send, Check } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useContactForm, SUPPORT_EMAIL, WHATSAPP_URL } from "@/features/contact";
import { faqQueries } from "@/features/faqs";
import { RevealCard, RevealTitle, ScrollParallaxSilk } from "./MotionPrimitives";
import { SilkHeroBackground } from "./SilkHeroBackground";

interface FAQItem {
  q: string;
  a: string;
}

const STATIC_FAQS: FAQItem[] = [
  {
    q: "هل التسجيل في المنصة مجاني بالكامل؟",
    a: "نعم، التسجيل مجاني تماماً. يمكنك إنشاء حسابك والوصول للمحتوى المفتوح فوراً.",
  },
  {
    q: "كيف يعمل نظام التقدم والمشغل المحكوم؟",
    a: "كل درس يُفتح بعد استيفاء شروط الدرس السابق واجتياز التحدي لضمان ترسيخ الفهم الهندسي الحقيقي.",
  },
  {
    q: "هل أحتاج خبرة سابقة في البرمجة للبدء في المسارات؟",
    a: "تتدرج المسارات من الأساسيات المعمارية الصلبة وحتى المستويات المتقدمة، مع اختبارات تحديد مستوى ومسارات تمهيدية تنطلق بك خطوة بخطوة مهما كانت خلفيتك السابقة.",
  },
  {
    q: "هل تتوفر مراجعات كود ولقاءات حية؟",
    a: "بالتأكيد، تُراجع الأكواد أسبوعياً مع لقاءات دورية مباشرة عبر Zoom لمناقشة المعماريات والحلول.",
  },
  {
    q: "كيف أتابع تقدّمي في كل دورة؟",
    a: "تضم لوحة الطالب نسبة الإنجاز الفعلية لكل وحدة ودرس، مع حفظ تلقائي لنقطة التوقف لتعود من حيث انتهيت.",
  },
  {
    q: "كيف يتم تفعيل التسجيل في المسارات؟",
    a: "اختر مسارك وقدّم طلب الانضمام، وبعد مراجعة الطلب وتفعيله يفتح لك محتوى المسار داخل حسابك.",
  },
  {
    q: "هل أحصل على وصول دائم وتحديثات للمحتوى؟",
    a: "نعم، بمجرد تسجيلك في أي مسار تحصل على وصول دائم مدى الحياة للدروس والتطبيقات، بالإضافة إلى كافة التحديثات والتحسينات المعمارية التي تُضاف مستقبلاً مجاناً.",
  },
];

interface FAQSectionProps {
  initial?: { name?: string; email?: string };
  isDashboard?: boolean;
}

export default function FAQSection({ initial, isDashboard = false }: FAQSectionProps = {}) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [shouldFetch, setShouldFetch] = useState(isDashboard);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (isDashboard || shouldFetch) return;
    const el = sectionRef.current;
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
  }, [isDashboard, shouldFetch]);

  const { data: serverFaqs = [] } = useQuery({
    ...faqQueries.list(),
    enabled: isDashboard || shouldFetch,
  });
  const { form, sent, loading, error, updateField, handleSubmit } = useContactForm(initial);
  const isSubmittingRef = useRef(false);

  const handleSafeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmittingRef.current || loading) return;
    isSubmittingRef.current = true;
    try {
      await handleSubmit(e);
    } finally {
      isSubmittingRef.current = false;
    }
  };

  const faqs =
    Array.isArray(serverFaqs) && serverFaqs.length > 0
      ? serverFaqs.slice(0, 7).map((f) => ({ q: f.question, a: f.answer }))
      : STATIC_FAQS;

  return (
    <section
      ref={sectionRef}
      id="faq"
      className={
        isDashboard
          ? "relative w-full py-4 sm:py-6"
          : "relative scroll-mt-20 overflow-hidden py-20 md:py-24"
      }
    >
      {!isDashboard && (
        <ScrollParallaxSilk className="pointer-events-none absolute end-0 top-0 h-80 w-1/2 opacity-55">
          <SilkHeroBackground subtle />
        </ScrollParallaxSilk>
      )}

      <div
        className={`relative z-10 mx-auto w-full ${
          isDashboard ? "max-w-5xl px-0" : "max-w-[1152px] px-4 sm:px-6"
        }`}
      >
        <div className="grid gap-12 lg:grid-cols-[1.08fr_0.92fr] lg:gap-14">
          {/* Right (in RTL): Clean hairline FAQ Accordion */}
          <RevealCard delay={0.04}>
            <div className="mb-8">
              <RevealTitle>
                <h2 className="text-[32px] font-bold leading-[1.15] tracking-[-0.02em] text-foreground sm:text-[42px]">
                  الأسئلة الشائعة
                </h2>
              </RevealTitle>
              <p className="mt-2 text-[14.5px] text-muted-foreground">
                إجابات فورية على أكثر الاستفسارات التي يطرحها طلابنا قبل الانضمام.
              </p>
            </div>

            <div className="border-t border-border">
              {faqs.map((faq, i) => {
                const isOpen = openIndex === i;
                return (
                  <div key={faq.q} className="border-b border-border">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${i}`}
                      onClick={() => setOpenIndex(isOpen ? null : i)}
                      className="flex w-full cursor-pointer items-center justify-between gap-4 py-4.5 text-start"
                    >
                      <h3 className="text-[15.5px] font-medium text-foreground">{faq.q}</h3>
                      <Plus
                        className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 ${
                          isOpen ? "rotate-45 text-foreground" : ""
                        }`}
                      />
                    </button>
                    <div
                      id={`faq-panel-${i}`}
                      className={`grid transition-[grid-template-rows,opacity] duration-250 ease-out motion-reduce:transition-none ${
                        isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                      }`}
                    >
                      <div className="overflow-hidden">
                        <p className="pb-4.5 pe-6 text-[14px] leading-[1.75] text-muted-foreground">
                          {faq.a}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </RevealCard>

          {/* Left (in RTL): Contact Card wired to real useContactForm */}
          <RevealCard delay={0.14}>
            <div id="contact" className="scroll-mt-24">
              <div className="mb-8">
                <RevealTitle>
                  <h2 className="text-[32px] font-bold leading-[1.15] tracking-[-0.02em] text-foreground sm:text-[42px]">
                    تواصل معنا
                  </h2>
                </RevealTitle>
                <p className="mt-2 text-[14.5px] text-muted-foreground">
                  راسلنا مباشرة وسنرد عليك في أقرب وقت ممكن.
                </p>
              </div>

              {sent ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="flex flex-col items-center justify-center rounded-[22px] border border-border bg-card p-10 text-center shadow-sm"
                >
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                    <Check className="h-6 w-6" />
                  </div>
                  <h3 className="text-[17px] font-bold text-foreground">تم استلام رسالتك بنجاح</h3>
                  <p className="mt-1.5 text-[13.5px] text-muted-foreground">
                    سنعاود الرد عليك خلال أقل من 24 ساعة عبر البريد الإلكتروني.
                  </p>
                </div>
              ) : (
                <form
                  onSubmit={handleSafeSubmit}
                  className="space-y-4 rounded-[22px] border border-border bg-card p-6 shadow-sm"
                >
                  <div className="space-y-1.5">
                    <Label htmlFor="c-name" className="text-[13px] font-medium text-foreground">
                      الاسم الكامل
                    </Label>
                    <Input
                      id="c-name"
                      required
                      value={form.name}
                      onChange={updateField("name")}
                      placeholder="مثال: أحمد عبد الله"
                      className="h-11 rounded-[10px] border-input bg-background px-3.5 text-[13.5px] focus-visible:border-ring focus-visible:ring-ring/20"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="c-email" className="text-[13px] font-medium text-foreground">
                      البريد الإلكتروني
                    </Label>
                    <Input
                      id="c-email"
                      type="email"
                      required
                      value={form.email}
                      onChange={updateField("email")}
                      placeholder="name@example.com"
                      dir="ltr"
                      className="h-11 rounded-[10px] border-input bg-background px-3.5 text-start text-[13.5px] focus-visible:border-ring focus-visible:ring-ring/20"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="c-msg" className="text-[13px] font-medium text-foreground">
                      الرسالة أو الاستفسار
                    </Label>
                    <Textarea
                      id="c-msg"
                      rows={4}
                      required
                      value={form.message}
                      onChange={updateField("message")}
                      placeholder="اشرح استفسارك أو هدفك بالتفصيل حول المسارات، المشاريع، أو منهجية التدريب…"
                      className="resize-none rounded-[10px] border-input px-3.5 py-2.5 text-[13.5px] leading-relaxed focus-visible:border-ring focus-visible:ring-ring/20"
                    />
                  </div>

                  {error && <p className="text-xs font-medium text-destructive">{error}</p>}

                  <div className="grid grid-cols-2 gap-2.5">
                    <a
                      href={WHATSAPP_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex h-10 items-center justify-center gap-1.5 rounded-[10px] border border-border text-[13px] font-medium text-foreground transition-colors hover:border-[#25D366]/50 hover:bg-[#25D366]/10"
                    >
                      <MessageCircle className="h-4 w-4 text-[#25D366]" />
                      واتساب
                    </a>
                    <a
                      href={`mailto:${SUPPORT_EMAIL}`}
                      className="flex h-10 items-center justify-center gap-1.5 rounded-[10px] border border-border text-[13px] font-medium text-foreground transition-colors hover:border-primary/50 hover:bg-primary/10"
                    >
                      <Mail className="h-4 w-4 text-primary" />
                      البريد
                    </a>
                  </div>

                  <Button
                    type="submit"
                    loading={loading}
                    className="h-11 w-full rounded-[10px] text-[14px] font-medium"
                  >
                    {!loading && <Send className="h-4 w-4 rtl:-scale-x-100" />}
                    {loading ? "جارٍ الإرسال..." : "إرسال الرسالة"}
                  </Button>
                </form>
              )}
            </div>
          </RevealCard>
        </div>
      </div>
    </section>
  );
}

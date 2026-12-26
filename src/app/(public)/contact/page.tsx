// src/app/(public)/contact/page.tsx
"use client";
import Navbar from "@/components/landing/Navbar";
import Footer from "@/components/landing/Footer";
import FAQSection from "@/components/landing/FAQSection";
import { PageHero } from "@/components/shared/PageHero";

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-background font-arabic" dir="rtl">
      <Navbar />

      <PageHero title="كيف يمكننا مساعدتك؟" description="فريقنا جاهز للرد على جميع استفساراتك" />

      <FAQSection />

      <Footer />
    </div>
  );
}

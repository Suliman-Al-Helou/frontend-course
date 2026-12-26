// باقي الصفحة تحمّل lazy لأنها تحت الـ fold
import dynamic from "next/dynamic";
import Navbar from "@/components/landing/Navbar";
import HeroSection from "@/components/landing/HeroSection";

const FeaturesSection = dynamic(() => import("@/components/landing/FeaturesSection"));
const TestimonialsSection = dynamic(() => import("@/components/landing/TestimonialsSection"));
const FAQSection = dynamic(() => import("@/components/landing/FAQSection"));
const CTASection = dynamic(() => import("@/components/landing/CTASection"));
const Footer = dynamic(() => import("@/components/landing/Footer"));

export const metadata = {
  title: "Future House — منصة التعلم التقني الأولى بالعربية",
  description: "منصة تعليمية محكومة لتعلم البرمجة والتقنية باحترافية.",
};

export default function HomePage() {
  return (
    <div className="min-h-screen font-arabic" dir="rtl">
      <Navbar />
      <main>
        <HeroSection />
        <FeaturesSection />
        <TestimonialsSection />
        <CTASection />
        <FAQSection />
      </main>
      <Footer />
    </div>
  );
}

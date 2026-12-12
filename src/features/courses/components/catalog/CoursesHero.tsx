"use client";

import { motion, useReducedMotion } from "framer-motion";
import { SearchInput } from "@/components/ui/search-input";

export interface CoursesHeroProps {
  search: string;
  onSearch: (value: string) => void;
  totalCourses?: number;
}

export function CoursesHero({ search, onSearch, totalCourses = 60 }: CoursesHeroProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <header className="bg-gradient-to-br from-blue-deep via-blue-mid to-blue-light pt-28 pb-16 px-4 text-center">
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
        animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-4xl mx-auto"
      >
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-primary-foreground mb-4 tracking-tight">
          اختر مسارك التقني
        </h1>

        <p className="text-primary-foreground/80 text-lg mb-10 max-w-xl mx-auto">
          +{totalCourses} كورس تقني عربي لكل المستويات
        </p>

        {/* Search Bar */}
        <div className="max-w-xl mx-auto">
          <SearchInput
            placeholder="ابحث عن كورس أو مهارة..."
            aria-label="ابحث عن كورس أو مهارة"
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            onClear={() => onSearch("")}
            className="shadow-xl bg-card border-border"
          />
        </div>
      </motion.div>
    </header>
  );
}

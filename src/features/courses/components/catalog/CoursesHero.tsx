"use client";

import { SearchInput } from "@/components/ui/search-input";
import { PageHero } from "@/components/shared/PageHero";

export interface CoursesHeroProps {
  search: string;
  onSearch: (value: string) => void;
  totalCourses?: number;
}

export function CoursesHero({ search, onSearch, totalCourses = 60 }: CoursesHeroProps) {
  return (
    <PageHero
      title="اختر مسارك التقني"
      description={`+${totalCourses} كورس تقني عربي لكل المستويات`}
    >
      <div className="max-w-xl mx-auto">
        <SearchInput
          placeholder="ابحث عن كورس أو مهارة..."
          aria-label="ابحث عن كورس أو مهارة"
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          onClear={() => onSearch("")}
          className="shadow-md bg-card border-border"
        />
      </div>
    </PageHero>
  );
}

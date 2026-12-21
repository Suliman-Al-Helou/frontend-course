import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { EnrolledCoursesGrid } from "@/features/student-courses";

export const metadata = {
  title: "كورساتي | أكاديمية بيت المستقبل",
  description: "الكورسات والمسارات التعليمية المسجل بها الطالب ومتابعة تقدم التعلم",
};

export default function MyCoursesPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">كورساتي</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            تابع تقدمك في المسارات التعليمية التي اشتركت بها واستكمل دروسك
          </p>
        </div>

        <Link
          href="/courses"
          className="inline-flex h-10 w-fit shrink-0 items-center gap-2 rounded-[10px] border border-border bg-card px-4 text-sm font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          تصفّح الكورسات
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <EnrolledCoursesGrid />
    </div>
  );
}

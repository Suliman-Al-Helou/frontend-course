// StudentHome.tsx  (Server Component: composition only)
import AllCoursesSliderCard from "./AllCoursesSliderCard";
import AttendanceCard from "./AttendanceCard";
import ContinueLearningCard from "./ContinueLearningCard";
import ExamResults from "./ExamResults";
import HomeHeader from "./HomeHeader";
import StatsCards from "./StatsCards";
import ZoomCalendar from "./zoom-calendar/ZoomCalendar";

export default function StudentHome() {
  return (
    <div className="mx-auto max-w-7xl space-y-6 pb-8 sm:space-y-8">
      <HomeHeader />
      <StatsCards />
      <div className="grid gap-4 lg:grid-cols-2 lg:items-stretch lg:*:only:col-span-2">
        <ContinueLearningCard />
        <AttendanceCard />
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-stretch">
        <div className="min-w-0 lg:col-span-7">
          <ExamResults />
        </div>
        <div className="min-w-0 lg:col-span-5">
          <AllCoursesSliderCard />
        </div>
      </div>
      <ZoomCalendar />
    </div>
  );
}

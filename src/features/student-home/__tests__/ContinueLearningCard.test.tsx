import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vite-plus/test";
import ContinueLearningCard from "../components/ContinueLearningCard";
import { studentHomeQueries } from "../queries/studentHome.queries";
import { studentCourseQueries } from "@/features/student-courses";

const lesson = {
  id: 2,
  title: "React Hooks",
  course: { cover_image: null, id: 1, title: "React" },
  section: { id: 3, title: "Basics" },
  watched_percent: 25,
  last_position: 0,
  duration_seconds: null,
};

function dashboard() {
  // A fresh server render must preserve the failure until the simulated recovery.
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, retryOnMount: false } },
  });
  const stats = studentHomeQueries.stats().queryKey;
  const lessons = studentCourseQueries.inProgressLessons().queryKey;
  const enroll = (count: number) =>
    client.setQueryData([...stats], { stats: { enrolled_courses: count } });
  const render = () =>
    renderToStaticMarkup(
      <QueryClientProvider client={client}>
        <ContinueLearningCard />
      </QueryClientProvider>,
    );
  return { client, stats, lessons, enroll, render };
}

it("hides free progress without approved enrollments", () => {
  const { client, lessons, enroll, render } = dashboard();
  enroll(0);
  client.setQueryData(lessons, [lesson]);
  expect(render()).toBe("");
});

it("waits for enrollment before showing an empty lesson list", () => {
  const { client, lessons, enroll, render } = dashboard();
  client.setQueryData(lessons, []);
  expect(render()).toContain('role="status"');
  enroll(1);
  expect(render()).toContain("لا توجد دروس قيد المتابعة حالياً");
});

it.each(["stats", "lessons"] as const)(
  "offers retry when %s fails and shows recovered progress",
  async (key) => {
    const card = dashboard();
    if (key === "lessons") card.enroll(1);
    else card.client.setQueryData(card.lessons, [lesson]);
    await expect(
      card.client.fetchQuery({
        queryKey: [...card[key]],
        queryFn: async () => {
          throw new Error("Offline");
        },
      }),
    ).rejects.toThrow("Offline");
    expect(card.render()).toContain("إعادة المحاولة");
    card.enroll(1);
    card.client.setQueryData(card.lessons, [lesson]);
    expect(card.render()).toContain("React Hooks");
  },
);

it("links جميع الدروس to the displayed course on the videos page", () => {
  const card = dashboard();
  card.enroll(1);
  card.client.setQueryData(card.lessons, [lesson]);
  const html = card.render();
  expect(html).toContain('href="/dashboard/videos?course=1"');
  expect(html).not.toContain("/dashboard/courses");
  expect(html).not.toContain("/dashboard/continue");
  expect(html).not.toContain("#curriculum");

  // Also keeps pointing to /dashboard/videos when empty
  card.client.setQueryData(card.lessons, []);
  expect(card.render()).toContain('href="/dashboard/videos"');
});

it("deduplicates by course and lesson and uses a single-direction infinite slider without numbers", () => {
  const card = dashboard();
  card.enroll(3);
  card.client.setQueryData(card.lessons, [
    {
      ...lesson,
      id: 10,
      title: "Course 1 Latest",
      course: { cover_image: null, id: 1, title: "Course 1" },
    },
    {
      ...lesson,
      id: 11,
      title: "Course 1 Duplicate",
      course: { cover_image: null, id: 1, title: "Course 1" },
    },
    {
      ...lesson,
      id: 10,
      title: "Lesson ID Duplicate",
      course: { cover_image: null, id: 2, title: "Course 2" },
    },
    {
      ...lesson,
      id: 20,
      title: "Course 2 Latest",
      course: { cover_image: null, id: 2, title: "Course 2" },
    },
    {
      ...lesson,
      id: 30,
      title: "Course 3 Latest",
      course: { cover_image: null, id: 3, title: "Course 3" },
    },
    {
      ...lesson,
      id: 40,
      title: "Course 4 Overflow",
      course: { cover_image: null, id: 4, title: "Course 4" },
    },
  ]);
  const html = card.render();
  expect(html).toContain("Course 1 Latest");
  expect(html).not.toContain("Course 1 Duplicate");
  expect(html).not.toContain("Lesson ID Duplicate");
  expect(html).not.toContain("Course 4 Overflow");
  expect(html).toContain('aria-label="الدرس التالي"');
  expect(html).not.toContain('aria-label="الدرس السابق"');
  expect(html).not.toContain("1 / 3");
  expect(html).toContain("touch-pan-y");
});

it("hides the slider control when only one unique course is in progress", () => {
  const card = dashboard();
  card.enroll(1);
  card.client.setQueryData(card.lessons, [
    {
      ...lesson,
      id: 10,
      title: "Course 1 Latest",
      course: { cover_image: null, id: 1, title: "Course 1" },
    },
    {
      ...lesson,
      id: 11,
      title: "Course 1 Older",
      course: { cover_image: null, id: 1, title: "Course 1" },
    },
  ]);
  const html = card.render();
  expect(html).toContain("Course 1 Latest");
  expect(html).not.toContain("Course 1 Older");
  expect(html).not.toContain('aria-label="الدرس التالي"');
});

it("renders course cover image when available and falls back cleanly when missing", () => {
  const card = dashboard();
  card.enroll(1);

  card.client.setQueryData(card.lessons, [
    { ...lesson, course: { ...lesson.course, cover_image: "https://cdn.example.com/react.jpg" } },
  ]);
  const withCover = card.render();
  expect(withCover).toContain('src="https://cdn.example.com/react.jpg"');
  expect(withCover).toContain("React");
  expect(withCover).toContain("React Hooks");

  card.client.setQueryData(card.lessons, [
    { ...lesson, course: { ...lesson.course, cover_image: null } },
  ]);
  const withoutCover = card.render();
  expect(withoutCover).not.toContain("<img");
  expect(withoutCover).toContain("React");
  expect(withoutCover).toContain("React Hooks");
});

it("displays saved playback time pair in LTR separately from watched percent and omits invalid pairs", () => {
  const card = dashboard();
  card.enroll(1);

  // 65% of 600s would be 06:30 if wrongly derived; must render saved 120s => 02:00 / 10:00
  card.client.setQueryData(card.lessons, [
    { ...lesson, watched_percent: 65, last_position: 120, duration_seconds: 600 },
  ]);
  const withTime = card.render();
  expect(withTime).toContain("65%");
  expect(withTime).toContain("02:00 / 10:00");
  expect(withTime).toContain('dir="ltr"');
  expect(withTime).not.toContain("06:30");

  // Missing duration -> omit time pair, preserve percentage
  card.client.setQueryData(card.lessons, [
    { ...lesson, watched_percent: 65, last_position: 0, duration_seconds: null },
  ]);
  const missingPos = card.render();
  expect(missingPos).toContain("65%");
  expect(missingPos).not.toContain(" / ");

  // Invalid duration (0) -> omit time pair, preserve percentage
  card.client.setQueryData(card.lessons, [
    { ...lesson, watched_percent: 65, last_position: 120, duration_seconds: 0 },
  ]);
  const zeroDuration = card.render();
  expect(zeroDuration).toContain("65%");
  expect(zeroDuration).not.toContain(" / ");
});

it("preserves zero saved seconds when the duration is known", () => {
  const card = dashboard();
  card.enroll(1);
  card.client.setQueryData(card.lessons, [{ ...lesson, last_position: 0, duration_seconds: 600 }]);
  expect(card.render()).toContain("00:00 / 10:00");
});

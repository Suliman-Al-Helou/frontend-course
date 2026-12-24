import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vite-plus/test";
import ContinueLearningCard from "../components/ContinueLearningCard";
import { studentHomeQueries } from "../queries/studentHome.queries";
import { studentCourseQueries } from "@/features/student-courses";

const lesson = {
  id: 2,
  title: "React Hooks",
  course: { id: 1, title: "React" },
  section: { id: 3, title: "Basics" },
  watched_percent: 25,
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

it("links جميع الدروس to the student's enrolled courses page", () => {
  const card = dashboard();
  card.enroll(1);
  card.client.setQueryData(card.lessons, [lesson]);
  const html = card.render();
  expect(html).toContain('href="/dashboard/courses"');
  expect(html).not.toContain("/dashboard/continue");
  expect(html).not.toContain("#curriculum");

  // Also keeps pointing to /dashboard/courses when empty
  card.client.setQueryData(card.lessons, []);
  expect(card.render()).toContain('href="/dashboard/courses"');
});

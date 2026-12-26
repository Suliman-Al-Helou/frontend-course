import { test, expect } from "@playwright/test";
import { loginViaUI } from "./helpers/auth";
import { attachConsoleGuard } from "./helpers/console-guard";

const SEEDED_FREE_COURSE = "كورس مجاني تجريبي E2E";
const SEEDED_FREE_SECTION = "القسم التمهيدي";
const SEEDED_FREE_LESSON = "الدرس الأول: مقدمة المنصة";

test.describe("Flow 2: Student Core Value (Enrolled Courses -> Open Lesson -> Player & Sidebar)", () => {
  test("student dashboard /dashboard/courses renders enrolled course and filters cleanly", async ({
    page,
  }) => {
    const guard = attachConsoleGuard(page);

    await loginViaUI(page, "student@e2e.test", "Password123!");
    await page.waitForURL(/\/dashboard/, { timeout: 15000 });

    await page.goto("/dashboard/courses", { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("heading", { level: 1, name: "كورساتي" })).toBeVisible({
      timeout: 15000,
    });

    // Enrolled seeded course card and status badge
    await expect(page.getByText(SEEDED_FREE_COURSE).first()).toBeVisible({ timeout: 15000 });
    await expect(page.getByText("مسجل", { exact: true }).first()).toBeVisible();
    await expect(page.getByRole("link", { name: /متابعة التعلم/ }).first()).toBeVisible();

    // Filter controls ("الكل" / "مجاني" / "مدفوع")
    const filterGroup = page.getByRole("group", { name: "تصفية الكورسات حسب النوع" });
    await expect(filterGroup).toBeVisible();

    await filterGroup.getByRole("button", { name: "مجاني" }).click();
    await expect(page.getByText(SEEDED_FREE_COURSE).first()).toBeVisible({ timeout: 10000 });

    await filterGroup.getByRole("button", { name: "مدفوع" }).click();
    await expect(page.getByText("لم تسجل في أي كورس بعد")).toBeVisible({ timeout: 10000 });

    guard.assertClean("/dashboard/courses");
  });

  test("student can open enrolled course lesson, see video player, and toggle lesson sidebar", async ({
    page,
  }) => {
    // GET /lessons/:id/task returns 404 when a lesson has no task; auto-enroll on a free already-enrolled course may return 403/409.
    const guard = attachConsoleGuard(page, { ignoreStatuses: [403, 404, 409] });

    // 1. Login as student
    await loginViaUI(page, "student@e2e.test", "Password123!");
    await page.waitForURL(/\/dashboard/, { timeout: 15000 });

    // 2. Navigate to public courses catalog
    await page.goto("/courses", { waitUntil: "domcontentloaded" });

    // Expect the seeded course to be visible in catalog
    const courseCard = page.getByText(SEEDED_FREE_COURSE).first();
    await expect(courseCard).toBeVisible({ timeout: 10000 });

    // Click on the course card to open course details
    await courseCard.click();
    await page.waitForURL(/\/courses\/\d+/, { timeout: 10000 });

    // 3. Verify Course Detail Page
    await expect(page.getByRole("heading", { level: 1 })).toContainText(SEEDED_FREE_COURSE);

    // Click enroll / start learning button
    const actionBtn = page
      .locator(
        'a:has-text("ابدأ التعلم"), a:has-text("الانتقال إلى محتوى الكورس"), button:has-text("ابدأ التعلم"), a:has-text("مشاهدة")',
      )
      .first();

    await expect(actionBtn).toBeVisible({ timeout: 10000 });
    await actionBtn.click();

    // 4. Verify Lesson Page and Video Player
    await page.waitForURL(/\/courses\/\d+\/lessons\/\d+/, { timeout: 15000 });
    await expect(page.getByRole("heading", { level: 1 })).toContainText(SEEDED_FREE_LESSON, {
      timeout: 15000,
    });

    const videoContainer = page.locator(".aspect-video").first();
    await expect(videoContainer).toBeVisible({ timeout: 10000 });

    // 5. Verify Lesson Sidebar syllabus content & progress bar
    const lessonSidebar = page.locator('aside[aria-label="قائمة فصول ودروس الكورس"]');
    await expect(lessonSidebar).toBeVisible({ timeout: 10000 });
    await expect(lessonSidebar.getByText("فهرس المحتوى")).toBeVisible();
    await expect(lessonSidebar.getByText(SEEDED_FREE_SECTION)).toBeVisible();
    await expect(lessonSidebar.getByText(SEEDED_FREE_LESSON)).toBeVisible();
    await expect(
      lessonSidebar.getByRole("progressbar", { name: "شريط نسبة إنجاز دروس الكورس" }),
    ).toBeVisible();

    // 6. Toggle Lesson Sidebar visibility on desktop
    const hideSidebarBtn = page.getByRole("button", { name: "إخفاء الفهرس" });
    await expect(hideSidebarBtn).toBeVisible();
    await hideSidebarBtn.click();
    await expect(lessonSidebar).toBeHidden();

    const showSidebarBtn = page.getByRole("button", { name: "إظهار الفهرس" });
    await expect(showSidebarBtn).toBeVisible();
    await showSidebarBtn.click();
    await expect(lessonSidebar).toBeVisible();

    // 7. Breadcrumb back link to enrolled courses is available
    await expect(
      page.getByRole("navigation", { name: "مسار التنقل" }).getByRole("link", { name: "كورساتي" }),
    ).toBeVisible();

    guard.assertClean("flow2 lesson page & sidebar");
  });
});

import { test, expect } from "@playwright/test";
import { loginViaUI } from "./helpers/auth";
import { attachConsoleGuard } from "./helpers/console-guard";

const SEEDED_FREE_SECTION = "القسم التمهيدي";
const SEEDED_FREE_LESSON = "الدرس الأول: مقدمة المنصة";

test.describe("Flow 6: Student Dashboard Edge Cases & Sub-Routes", () => {
  test("unauthenticated guest visiting /dashboard/courses is redirected to /login", async ({
    page,
  }) => {
    const guard = attachConsoleGuard(page);

    const response = await page.goto("/dashboard/courses", { waitUntil: "domcontentloaded" });
    expect(response?.status() ?? 200).toBeLessThan(500);

    await page.waitForURL(/\/login/, { timeout: 15000 });
    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByRole("button", { name: "تسجيل الدخول", exact: true })).toBeVisible();

    guard.assertClean("guest redirect from /dashboard/courses");
  });

  test("authenticated student visiting nonexistent course/lesson renders clean error state", async ({
    page,
  }) => {
    // Nonexistent IDs legitimately return 404; assert zero 5xx, pageerrors, and unexpected console errors.
    const guard = attachConsoleGuard(page, { ignoreStatuses: [403, 404] });

    await loginViaUI(page, "student@e2e.test", "Password123!");
    await page.waitForURL(/\/dashboard/, { timeout: 15000 });

    const response = await page.goto("/courses/999999/lessons/999999", {
      waitUntil: "domcontentloaded",
    });
    expect(response?.status() ?? 200).toBeLessThan(500);

    await expect(
      page.getByText("تعذر العثور على بيانات هذا الدرس. تأكد من صحة الرابط أو عُد لصفحة الكورس."),
    ).toBeVisible({ timeout: 15000 });
    await expect(page.getByRole("button", { name: "إعادة المحاولة" })).toBeVisible();
    await expect(page.getByRole("link", { name: "العودة للكورس" })).toBeVisible();
    expect(await page.locator("iframe").count()).toBe(0);

    guard.assertClean("/courses/999999/lessons/999999");
  });

  test("authenticated student sub-routes (/continue, /videos, /tasks) load cleanly with 0 5xx and 0 uncaught errors", async ({
    page,
  }) => {
    const guard = attachConsoleGuard(page);

    await loginViaUI(page, "student@e2e.test", "Password123!");
    await page.waitForURL(/\/dashboard/, { timeout: 15000 });

    // /dashboard/continue
    const continueRes = await page.goto("/dashboard/continue", { waitUntil: "domcontentloaded" });
    expect(continueRes?.status() ?? 200).toBeLessThan(500);
    await expect(page.getByRole("heading", { level: 1, name: "تابع التعلم" })).toBeVisible({
      timeout: 15000,
    });
    await expect(
      page
        .getByText("لا توجد دروس قيد المتابعة حالياً")
        .or(page.getByRole("link", { name: /استئناف الدرس/ }))
        .first(),
    ).toBeVisible({ timeout: 15000 });
    await expect(page.getByText("حدث خطأ أثناء جلب قائمة الدروس")).toHaveCount(0);
    guard.assertClean("/dashboard/continue");

    // /dashboard/videos
    const videosRes = await page.goto("/dashboard/videos", { waitUntil: "domcontentloaded" });
    expect(videosRes?.status() ?? 200).toBeLessThan(500);
    await expect(page.getByRole("heading", { level: 1, name: "الفيديوهات" })).toBeVisible({
      timeout: 15000,
    });
    await expect(page.getByText(SEEDED_FREE_SECTION)).toBeVisible({ timeout: 15000 });
    await expect(page.getByText(SEEDED_FREE_LESSON)).toBeVisible({ timeout: 15000 });
    await expect(page.getByText("تعذر تحميل دروس الكورس")).toHaveCount(0);
    guard.assertClean("/dashboard/videos");

    // /dashboard/tasks
    const tasksRes = await page.goto("/dashboard/tasks", { waitUntil: "domcontentloaded" });
    expect(tasksRes?.status() ?? 200).toBeLessThan(500);
    await expect(page.getByRole("heading", { level: 1, name: "المهام التطبيقية" })).toBeVisible({
      timeout: 15000,
    });
    await expect(page.getByRole("group", { name: "تصفية المهام حسب الحالة" })).toBeVisible({
      timeout: 15000,
    });
    await expect(page.getByText(SEEDED_FREE_LESSON)).toBeVisible({ timeout: 15000 });
    await expect(page.getByText("تعذر تحميل مهام الكورس")).toHaveCount(0);
    guard.assertClean("/dashboard/tasks");
  });
});

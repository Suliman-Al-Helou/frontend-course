import { expect, type Page } from "@playwright/test";

const HYDRATION_ERROR_PATTERN =
  /hydration|did not match|server-rendered html|text content does not match/i;

export interface ConsoleGuardOptions {
  /** HTTP status codes whose browser console "Failed to load resource" errors are expected. */
  ignoreStatuses?: number[];
  /** Additional console error patterns to ignore for negative-flow tests. */
  ignoreConsolePatterns?: RegExp[];
}

export interface ConsoleGuard {
  pageErrors: string[];
  consoleErrors: string[];
  serverErrors: string[];
  assertClean: (contextLabel?: string) => void;
  reset: () => void;
}

/**
 * Attaches listeners for uncaught page errors, console/hydration errors,
 * and unexpected 5xx network responses.
 */
export function attachConsoleGuard(page: Page, options: ConsoleGuardOptions = {}): ConsoleGuard {
  const ignoreStatuses = options.ignoreStatuses ?? [403];
  const ignoreConsolePatterns = options.ignoreConsolePatterns ?? [];
  const ignoredStatusRegex =
    ignoreStatuses.length > 0
      ? new RegExp(`status of (?:${ignoreStatuses.join("|")})\\b`, "i")
      : null;

  const pageErrors: string[] = [];
  const consoleErrors: string[] = [];
  const serverErrors: string[] = [];

  page.on("pageerror", (error) => {
    pageErrors.push(error.message || String(error));
  });

  page.on("console", (msg) => {
    const type = msg.type();
    const text = msg.text();

    if (type === "warning") {
      if (HYDRATION_ERROR_PATTERN.test(text)) {
        consoleErrors.push(`[hydration warning] ${text}`);
      }
      return;
    }

    if (type !== "error") return;

    if (ignoredStatusRegex && ignoredStatusRegex.test(text)) return;
    if (ignoreConsolePatterns.some((pattern) => pattern.test(text))) return;

    consoleErrors.push(text);
  });

  page.on("response", (response) => {
    if (response.status() >= 500) {
      serverErrors.push(`${response.status()} ${response.url()}`);
    }
  });

  return {
    pageErrors,
    consoleErrors,
    serverErrors,
    assertClean(contextLabel?: string) {
      const suffix = contextLabel ? ` (${contextLabel})` : "";
      expect(pageErrors, `Uncaught page errors${suffix}`).toEqual([]);
      expect(consoleErrors, `Unexpected console/hydration errors${suffix}`).toEqual([]);
      expect(serverErrors, `Unexpected 5xx responses${suffix}`).toEqual([]);
    },
    reset() {
      pageErrors.length = 0;
      consoleErrors.length = 0;
      serverErrors.length = 0;
    },
  };
}

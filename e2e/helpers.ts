import AxeBuilder from "@axe-core/playwright";
import { expect, type BrowserContext, type Page } from "@playwright/test";

export const locales = ["en", "si", "ta"] as const;
export type Locale = (typeof locales)[number];

/** Public routes that render without a session. Dynamic ones use fictional fixtures. */
export const publicRoutes = [
  "/",
  "/detector",
  "/assistant",
  "/academy",
  "/academy/fake-job",
  "/academy/fake-job/quiz",
  "/radar",
  "/radar/report",
  "/radar/report/demo",
  "/sign-in",
  "/sign-up",
  "/forgot-password",
  "/account",
] as const;

export const widths = [360, 768, 1024, 1440] as const;

/** Same cookie the language switcher writes, so the server renders the chosen locale. */
export async function setLocaleCookie(context: BrowserContext, locale: Locale) {
  await context.addCookies([{ name: "scamshield-locale", value: locale, url: "http://localhost:3000" }]);
}

/** Waits until client components have hydrated and fonts are ready. */
export async function settle(page: Page) {
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
}

/** Fictional seed accounts from supabase/seed.sql (local stack only). */
export const seedPassword = "LocalOnly2026";

const MAILPIT = "http://127.0.0.1:54324";

/**
 * Reads the newest local Mailpit email for an address and returns its ScamShield link.
 * Mailpit only exists in the local stack; no real email is ever sent.
 */
export async function emailLink(address: string, type: "email" | "recovery"): Promise<string> {
  for (let attempt = 0; attempt < 30; attempt++) {
    const search = await fetch(`${MAILPIT}/api/v1/search?query=${encodeURIComponent(`to:"${address}"`)}`);
    if (search.ok) {
      const { messages } = await search.json() as { messages: { ID: string }[] };
      for (const message of messages) {
        const detail = await fetch(`${MAILPIT}/api/v1/message/${message.ID}`);
        const { HTML } = await detail.json() as { HTML: string };
        const match = HTML.match(/href="([^"]*\/auth\/confirm\?[^"]*)"/);
        if (match && match[1].includes(`type=${type}`)) return match[1].replaceAll("&amp;", "&");
      }
    }
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  throw new Error(`No ${type} email arrived for the test address`);
}

/** Fails on serious or critical WCAG 2.2 AA findings on the current screen. */
export async function expectNoSeriousA11y(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  const blocking = results.violations
    .filter((v) => v.impact === "serious" || v.impact === "critical")
    .map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
  expect(blocking).toEqual([]);
}

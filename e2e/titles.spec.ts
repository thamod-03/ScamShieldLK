import { expect, test } from "@playwright/test";
import { documentTitle } from "../lib/i18n/page-titles";
import { academyCopy } from "../messages/academy";
import { locales, publicRoutes, setLocaleCookie, settle } from "./helpers";

// WCAG 2.4.2: every page has a descriptive title in the visitor's language.
for (const locale of locales) {
  test(`page titles ${locale}`, async ({ page, context }) => {
    await setLocaleCookie(context, locale);
    const seen = new Set<string>();
    for (const route of publicRoutes) {
      await page.goto(route);
      await expect(page).toHaveTitle(documentTitle(route, locale));
      seen.add(await page.title());
    }
    expect(seen.size).toBe(publicRoutes.length);
  });
}

test("title follows a language switch", async ({ page, context }) => {
  await setLocaleCookie(context, "en");
  await page.goto("/academy");
  await settle(page);
  await expect(page).toHaveTitle("Scam Academy · ScamShield LK");

  await page.getByRole("button", { name: "தமிழ்" }).first().click();
  await expect(page).toHaveTitle(documentTitle("/academy", "ta"));

  // The Academy opens lessons with history.pushState rather than a Next navigation.
  const lesson = academyCopy.ta.lessons.find((item) => item.id === "fake-job")!.title;
  await page.getByRole("article", { name: lesson }).getByRole("button").click();
  await expect(page).toHaveURL(/\/academy\/fake-job$/);
  await expect(page).toHaveTitle(documentTitle("/academy/fake-job", "ta"));

  await page.goto("/not-a-real-page");
  await expect(page).toHaveTitle(documentTitle("/not-a-real-page", "ta"));
});

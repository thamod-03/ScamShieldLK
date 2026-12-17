import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { locales, publicRoutes, setLocaleCookie, settle } from "./helpers";

// Automated WCAG 2.2 AA scan of every public route in each language. Serious and critical
// findings fail the run; moderate and minor ones are attached to the report for review.
for (const locale of locales) {
  for (const route of publicRoutes) {
    test(`axe ${locale} ${route}`, async ({ page, context }, testInfo) => {
      await setLocaleCookie(context, locale);
      await page.goto(route);
      await settle(page);
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      const blocking = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      if (results.violations.length) {
        await testInfo.attach("axe-violations.json", {
          body: JSON.stringify(results.violations.map((v) => ({
            id: v.id, impact: v.impact, help: v.help, targets: v.nodes.map((n) => n.target.join(" ")),
          })), null, 2),
          contentType: "application/json",
        });
      }
      expect(blocking.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
    });
  }
}

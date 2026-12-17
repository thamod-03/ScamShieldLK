import { expect, test } from "@playwright/test";
import { locales, publicRoutes, setLocaleCookie, settle, widths } from "./helpers";

// Responsive and Sinhala/Tamil expansion pass. Full-page screenshots are written to
// test-results (uploaded as a CI artifact, never committed). The run fails when a page
// scrolls sideways or a control's text is cut off.
const CONTROLS = "button, a, [role=tab], [role=radio], label, select, input, h1, h2, h3";

for (const locale of locales) {
  for (const route of publicRoutes) {
    test(`layout ${locale} ${route}`, async ({ page, context }, testInfo) => {
      await setLocaleCookie(context, locale);
      for (const width of widths) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto(route);
        await settle(page);
        const name = `${locale}${route === "/" ? "-home" : route.replaceAll("/", "-")}-${width}.png`;
        await page.screenshot({ path: testInfo.outputPath(name), fullPage: true });

        const problems = await page.evaluate((selector) => {
          const found: string[] = [];
          const doc = document.documentElement;
          if (doc.scrollWidth > window.innerWidth + 1) found.push(`page scrolls sideways (${doc.scrollWidth}px)`);
          for (const element of document.querySelectorAll<HTMLElement>(selector)) {
            const box = element.getBoundingClientRect();
            if (box.width === 0 || box.height === 0) continue;
            const style = getComputedStyle(element);
            if (style.visibility === "hidden" || element.closest(".sr-only")) continue;
            // Text wider than its box spills onto neighbours or is cut off. Taller-than-box text
            // only matters when it is clipped: tall Sinhala/Tamil glyphs in a tight line box are fine.
            const scrolls = (value: string) => value === "auto" || value === "scroll";
            const clipped = (value: string) => value === "hidden" || value === "clip";
            const clipsX = element.scrollWidth > element.clientWidth + 1 && !scrolls(style.overflowX);
            const clipsY = element.scrollHeight > element.clientHeight + 2 && clipped(style.overflowY);
            if ((clipsX || clipsY) && element.clientWidth > 0) {
              const label = (element.getAttribute("aria-label") ?? element.textContent ?? "").trim().slice(0, 40);
              found.push(`${element.tagName.toLowerCase()} "${label}" is cut off`);
            }
            if (box.right > window.innerWidth + 1) {
              const label = (element.textContent ?? "").trim().slice(0, 40);
              found.push(`${element.tagName.toLowerCase()} "${label}" runs off the screen`);
            }
          }
          return [...new Set(found)];
        }, CONTROLS);
        expect.soft(problems, `${route} at ${width}px in ${locale}`).toEqual([]);
      }
    });
  }
}

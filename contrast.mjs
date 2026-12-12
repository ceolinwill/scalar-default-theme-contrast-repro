// Runs axe-core on the default theme at a 390 px phone width, in light and dark mode.
import { chromium } from "playwright";
import { AxeBuilder } from "@axe-core/playwright";
import { startServer } from "./server.mjs";
import { fixCss, withFix } from "./fix.mjs";

const { server, url } = await startServer();
const browser = await chromium.launch();
let failures = 0;
console.log(`axe-core color-contrast and scrollable-region-focusable, 390x844, theme "default"${withFix ? ", with the suggested customCss" : ""}`);
for (const darkMode of [false, true]) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: darkMode ? "dark" : "light" });
  const page = await context.newPage();
  await page.goto(`${url}/?config=${encodeURIComponent(JSON.stringify({ darkMode, ...(withFix && { customCss: fixCss }) }))}`);
  await page.locator(".tag-section-container").first().waitFor();
  await page.waitForTimeout(1500);
  const results = await new AxeBuilder({ page }).withRules(["color-contrast", "scrollable-region-focusable"]).analyze();
  console.log(`\n== ${darkMode ? "dark" : "light"} mode`);
  if (results.violations.length === 0) console.log("no violations");
  for (const v of results.violations) {
    console.log(`${v.id} (${v.impact}): ${v.nodes.length} element(s)`);
    for (const n of v.nodes) {
      const d = n.any[0]?.data ?? {};
      const text = (await page.locator(n.target[0]).first().innerText().catch(() => "")).trim().replace(/\s+/g, " ").slice(0, 45);
      console.log(v.id === "color-contrast" ? `  ${d.fgColor} on ${d.bgColor}  ${d.contrastRatio}:1  "${text}"` : `  ${n.target.join(" ")}  "${text}"`);
    }
    failures += v.nodes.length;
  }
  await context.close();
}
await browser.close();
server.close();
console.log(failures ? `\nFAIL: ${failures} axe violation(s)` : "\nPASS: no violations");
process.exitCode = failures ? 1 : 0;

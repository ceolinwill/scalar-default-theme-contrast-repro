// Prints the WCAG contrast ratio of the default theme's text colors on its two page backgrounds.
import { chromium } from "playwright";
import { startServer } from "./server.mjs";
import { fixCss, withFix } from "./fix.mjs";

const COLORS = ["--scalar-color-1", "--scalar-color-2", "--scalar-color-3", "--scalar-color-accent", "--scalar-color-blue", "--scalar-color-green", "--scalar-color-orange", "--scalar-color-red", "--scalar-color-yellow", "--scalar-color-purple"];
const BACKGROUNDS = ["--scalar-background-1", "--scalar-background-2"];

const { server, url } = await startServer();
const browser = await chromium.launch();
let failures = 0;
for (const darkMode of [false, true]) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto(`${url}/?config=${encodeURIComponent(JSON.stringify({ darkMode, ...(withFix && { customCss: fixCss }) }))}`);
  await page.locator(".section-container").first().waitFor();
  const rows = await page.evaluate(({ COLORS, BACKGROUNDS }) => {
    const host = document.querySelector(".section-container");
    const probe = document.createElement("span");
    host.append(probe);
    const resolve = (v) => {
      probe.style.color = `var(${v})`;
      const c = getComputedStyle(probe).color;
      let m = c.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)/);
      if (m) return [m[1], m[2], m[3]].map(Number).map((x) => x / 255);
      m = c.match(/color\(display-p3 ([\d.e-]+) ([\d.e-]+) ([\d.e-]+)/);
      if (m) {
        const lin = (x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);
        const [r, g, b] = [m[1], m[2], m[3]].map(Number).map(lin);
        const srgbLin = [1.2249 * r - 0.2247 * g + 0 * b, -0.0420 * r + 1.0419 * g + 0 * b, -0.0197 * r - 0.0786 * g + 1.0979 * b];
        return srgbLin.map((x) => Math.min(1, Math.max(0, x))).map((x) => (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055));
      }
      throw new Error(`Unparsed color ${v}: ${c}`);
    };
    const hex = (c) => "#" + c.map((x) => Math.round(x * 255).toString(16).padStart(2, "0")).join("");
    const lum = (c) => { const [r, g, b] = c.map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
    const ratio = (a, b) => { const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x); return (l1 + 0.05) / (l2 + 0.05); };
    const out = [];
    for (const bg of BACKGROUNDS) for (const fg of COLORS) {
      const f = resolve(fg), b = resolve(bg);
      out.push({ fg, bg, fgHex: hex(f), bgHex: hex(b), ratio: Math.floor(ratio(f, b) * 100) / 100 });
    }
    probe.remove();
    return out;
  }, { COLORS, BACKGROUNDS });
  console.log(`\n== ${darkMode ? "dark" : "light"} mode (theme: "default")`);
  for (const r of rows) {
    const pass = r.ratio >= 4.5;
    if (!pass) failures++;
    console.log(`${pass ? "pass" : "FAIL"}  ${r.fg.padEnd(22)} ${r.fgHex} on ${r.bg} ${r.bgHex}  ${r.ratio.toFixed(2)}:1`);
  }
  await page.close();
}
await browser.close();
server.close();
console.log(failures ? `\n${failures} text color/background pairs are below WCAG AA 4.5:1` : "\nAll pairs pass WCAG AA");
process.exitCode = failures ? 1 : 0;

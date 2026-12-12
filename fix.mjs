// Darker light-mode hues and a lighter dark-mode grey and red that pass 4.5:1 on both backgrounds.
export const fixCss = `
.light-mode {
  --scalar-color-2: #5e5e5e;
  --scalar-color-3: #6b6b6b;
  --scalar-color-accent: #0072c6;
  --scalar-color-blue: #006bb0;
  --scalar-color-green: #04754f;
  --scalar-color-orange: #b35400;
  --scalar-color-red: #c40005;
  --scalar-color-yellow: #8a6a00;
}
.dark-mode {
  --scalar-color-3: #949494;
  --scalar-color-red: #ff6b66;
}`;
export const withFix = process.argv.includes("--with-fix");

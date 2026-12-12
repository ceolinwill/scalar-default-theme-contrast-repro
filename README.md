# Scalar default theme fails WCAG AA text contrast

With `theme: "default"`, `@scalar/api-reference` 1.88.0 draws muted text (`--scalar-color-3`) and several HTTP method labels below the 4.5:1 contrast WCAG 1.4.3 asks for. axe-core reports `color-contrast` (serious) on a plain page with a small OpenAPI document: the server description, the unselected client library tabs and the POST, PUT, PATCH and DELETE labels in the operations list. The server URL in the introduction card also fails `scrollable-region-focusable` (serious) when it is longer than the card, because its `overflow-x-auto` span can't take keyboard focus.

Issue: https://github.com/scalar/scalar/issues/11512

## Reproduction

Node 20 or later.

```sh
npm install
npm run setup   # installs Playwright's Chromium
npm run repro
```

`npm run repro` runs two scripts against a static page that calls `createApiReference('#app', { url: '/openapi.json', theme: 'default' })` with the ESM standalone build (the one `https://cdn.jsdelivr.net/npm/@scalar/api-reference/esm.js` loads), served from `node_modules`.

`tokens.mjs` resolves each text color token against `--scalar-background-1` and `-2` in the rendered page, light and dark:

```
== light mode (theme: "default")
pass  --scalar-color-1       #1b1b1b on --scalar-background-1 #ffffff  17.22:1
pass  --scalar-color-2       #707070 on --scalar-background-1 #ffffff  4.95:1
FAIL  --scalar-color-3       #8e8e8e on --scalar-background-1 #ffffff  3.27:1
FAIL  --scalar-color-accent  #009cff on --scalar-background-1 #ffffff  2.92:1
pass  --scalar-color-blue    #0074c3 on --scalar-background-1 #ffffff  4.88:1
FAIL  --scalar-color-green   #00935d on --scalar-background-1 #ffffff  3.95:1
FAIL  --scalar-color-orange  #ff5700 on --scalar-background-1 #ffffff  3.16:1
FAIL  --scalar-color-red     #ff0000 on --scalar-background-1 #ffffff  3.99:1
FAIL  --scalar-color-yellow  #f6bc00 on --scalar-background-1 #ffffff  1.73:1
pass  --scalar-color-purple  #5a00da on --scalar-background-1 #ffffff  8.58:1
pass  --scalar-color-1       #1b1b1b on --scalar-background-2 #f6f6f6  15.93:1
pass  --scalar-color-2       #707070 on --scalar-background-2 #f6f6f6  4.58:1
FAIL  --scalar-color-3       #8e8e8e on --scalar-background-2 #f6f6f6  3.03:1
FAIL  --scalar-color-accent  #009cff on --scalar-background-2 #f6f6f6  2.70:1
pass  --scalar-color-blue    #0074c3 on --scalar-background-2 #f6f6f6  4.52:1
FAIL  --scalar-color-green   #00935d on --scalar-background-2 #f6f6f6  3.65:1
FAIL  --scalar-color-orange  #ff5700 on --scalar-background-2 #f6f6f6  2.93:1
FAIL  --scalar-color-red     #ff0000 on --scalar-background-2 #f6f6f6  3.69:1
FAIL  --scalar-color-yellow  #f6bc00 on --scalar-background-2 #f6f6f6  1.60:1
pass  --scalar-color-purple  #5a00da on --scalar-background-2 #f6f6f6  7.94:1

== dark mode (theme: "default")
pass  --scalar-color-1       #e7e7e7 on --scalar-background-1 #0f0f0f  15.50:1
pass  --scalar-color-2       #a4a4a4 on --scalar-background-1 #0f0f0f  7.69:1
FAIL  --scalar-color-3       #797979 on --scalar-background-1 #0f0f0f  4.40:1
pass  --scalar-color-accent  #00aeff on --scalar-background-1 #0f0f0f  7.75:1
pass  --scalar-color-blue    #00b6f2 on --scalar-background-1 #0f0f0f  8.16:1
pass  --scalar-color-green   #00b934 on --scalar-background-1 #0f0f0f  7.32:1
pass  --scalar-color-orange  #ff8539 on --scalar-background-1 #0f0f0f  7.92:1
FAIL  --scalar-color-red     #f00000 on --scalar-background-1 #0f0f0f  4.30:1
pass  --scalar-color-yellow  #ffc600 on --scalar-background-1 #0f0f0f  12.19:1
pass  --scalar-color-purple  #b78fff on --scalar-background-1 #0f0f0f  7.68:1
pass  --scalar-color-1       #e7e7e7 on --scalar-background-2 #1a1a1a  14.07:1
pass  --scalar-color-2       #a4a4a4 on --scalar-background-2 #1a1a1a  6.98:1
FAIL  --scalar-color-3       #797979 on --scalar-background-2 #1a1a1a  3.99:1
pass  --scalar-color-accent  #00aeff on --scalar-background-2 #1a1a1a  7.04:1
pass  --scalar-color-blue    #00b6f2 on --scalar-background-2 #1a1a1a  7.41:1
pass  --scalar-color-green   #00b934 on --scalar-background-2 #1a1a1a  6.64:1
pass  --scalar-color-orange  #ff8539 on --scalar-background-2 #1a1a1a  7.19:1
FAIL  --scalar-color-red     #f00000 on --scalar-background-2 #1a1a1a  3.90:1
pass  --scalar-color-yellow  #ffc600 on --scalar-background-2 #1a1a1a  11.06:1
pass  --scalar-color-purple  #b78fff on --scalar-background-2 #1a1a1a  6.97:1

16 text color/background pairs are below WCAG AA 4.5:1
```

`contrast.mjs` runs axe-core 4.14.1 at 390x844:

```
== light mode
color-contrast (serious): 7 element(s)
  #8e8e8e on #ffffff  3.27:1  "API v1"
  #8e8e8e on #ffffff  3.27:1  "Ruby"
  #8e8e8e on #ffffff  3.27:1  "Node.js"
  #00935d on #ffffff  3.93:1  "POST"
  #ff5700 on #ffffff  3.17:1  "PUT"
  #f6bc00 on #ffffff  1.73:1  "PATCH"
  #ff0000 on #ffffff  3.99:1  "DELETE"
scrollable-region-focusable (serious): 1 element(s)
  .h-auto > .overflow-x-auto  "https://sandbox.eu-central-1.api.bookshop.exa"

== dark mode
color-contrast (serious): 4 element(s)
  #797979 on #0f0f0f  4.4:1  "API v1"
  #797979 on #0f0f0f  4.4:1  "Ruby"
  #797979 on #0f0f0f  4.4:1  "Node.js"
  #f00000 on #272727  3.34:1  "DELETE"
scrollable-region-focusable (serious): 1 element(s)
  .h-auto > .overflow-x-auto  "https://sandbox.eu-central-1.api.bookshop.exa"

FAIL: 13 axe violation(s)
```

The hue tokens are `color(display-p3 …)` values; the hex values above are what Chromium and axe resolve them to in sRGB.

`npm run repro:with-fix` passes the `customCss` from `fix.mjs` and every color pair passes; only the two `scrollable-region-focusable` findings remain:

```
All pairs pass WCAG AA
FAIL: 2 axe violation(s)
```

## Expected

The default theme's text passes 4.5:1 on the backgrounds it is drawn on, and a scrollable server URL can take keyboard focus.

## Actual

- `packages/themes/src/presets/default.css`: light `--scalar-color-3: #8e8e8e` (3.27:1 on white), dark `--scalar-color-3: #797979` (4.40:1 on `#0f0f0f`). The light hues and the dark red in the `@supports (color: color(display-p3 1 1 1))` block resolve to the failing colors above.
- `--scalar-color-3` text: the server description in `ServerSelector.vue` (`class="text-c-3 …"`), the client library tab labels in `ClientSelector.vue` (`.client-libraries-text`, `color: var(--scalar-color-3)`), the sidebar search placeholder (`--scalar-sidebar-search-color: var(--scalar-color-3)` in the same preset).
- Method labels: `OperationsListItem.vue` colors `.endpoint-method` with `getHttpMethodInfo(method).colorVar`, the raw hue tokens.
- Server URL: `blocks/scalar-server-selector-block/components/Selector.vue` renders a single server as `<span class="overflow-x-auto">` with no `tabindex`.

Other presets I checked (alternate, moon, purple, solarized, bluePlanet, saturn, kepler, mars, deepSpace) fail only on `--scalar-color-3`. The hue failures are specific to the default preset.

## Environment

- `@scalar/api-reference` 1.88.0 (latest), `@scalar/themes` 0.23.0
- Playwright 1.66.0 (Chromium 160), axe-core 4.14.1
- macOS 27, Node 24

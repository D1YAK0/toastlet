<p align="center"><a href="README-fa.md">📖 نسخه فارسی</a></p>

<p align="center">
  <img src="logo.svg" alt="toastlet logo" width="200" height="200">
</p>

<h1 align="center">toastlet</h1>

<p align="center">Tiny toast notifications. Zero dependencies, zero config — include the file and call <code>Toastlet.show()</code>.</p>

<p align="center">
  <a href="https://d1yak0.github.io/toastlet/"><strong>Explore the live demo »</strong></a>
</p>

<p align="center">
  <a href="https://github.com/D1YAK0/toastlet/releases"><img src="https://img.shields.io/badge/version-0.2.0-blue" alt="version 0.2.0"></a>
  <a href="https://d1yak0.github.io/toastlet/"><img src="https://img.shields.io/badge/demo-live-brightgreen" alt="live demo"></a>
  <img src="https://img.shields.io/badge/size-9%20KB%20min-blueviolet" alt="9 KB minified">
  <img src="https://img.shields.io/badge/gzip-3%20KB-blueviolet" alt="3 KB gzipped">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-green" alt="MIT license"></a>
</p>

<p align="center">
  <img src="banner.jpg" alt="toastlet banner — glass toast card on dark sky-blue" width="100%">
</p>

```html
<script src="toastlet.js"></script>
<script>
  Toastlet.show('Saved.');
  Toastlet.success('Profile updated.');
  Toastlet.error('Could not reach the server.');
</script>
```

## What it does

Shows small toast messages in a corner of the page. Four types (`success`, `error`, `info`, `warning`), each with its own colored dot. Toasts stack, queue when too many are visible, and dismiss themselves after a few seconds — or stay until closed when `duration` is `0`.

## Features

- **Zero config** — include the script, call `show()`. Sensible defaults: bottom-right, 4 seconds, auto light/dark theme.
- **Four types** — `success`, `error`, `info`, `warning`, each with its own color.
- **Six positions** — every corner plus top-center and bottom-center.
- **Stacks & queues** — up to 5 toasts per position; extras wait in a queue and slide in as space frees. Nothing is dropped silently.
- **Your colors** — a global palette via `Toastlet.init({ colors: {...} })`, or one toast's own accent via `{ color: '#7c3aed' }`. Invalid colors are ignored, defaults kept.
- **Sticky toasts** — `duration: 0` keeps a toast until the user closes it.
- **Handles** — `show()` returns a handle with `.dismiss()`; `Toastlet.clear()` dismisses everything.
- **Events** — `toastlet:shown` and `toastlet:dismissed` CustomEvents on `document`.
- **Accessible** — `aria-live="polite"` containers, `role="status"` toasts, labelled close button, `prefers-reduced-motion` respected, RTL just works.
- **Tiny** — one file, 9 KB minified (~3 KB gzip). No dependencies, no build step, no network requests, no telemetry.

## Install

```html
<!-- CDN (jsDelivr, serves the file straight from GitHub) -->
<script src="https://cdn.jsdelivr.net/gh/D1YAK0/toastlet@main/toastlet.min.js"></script>

<!-- npm -->
<!-- npm install toastlet -->
```

Or download `toastlet.js` / `toastlet.min.js` from the repo and self-host them. `npm install toastlet` is not published yet — use the CDN until then.

## Usage

```js
// Basic
Toastlet.show('Hello.');                       // info, 4s, bottom-right
Toastlet.success('Order placed.');              // green dot
Toastlet.error('Payment failed.');              // red dot
Toastlet.warning('Session expires soon.');      // amber dot
Toastlet.info('A new version is available.');  // blue dot

// The handle lets you dismiss one toast yourself
const toast = Toastlet.show('Uploading…', { duration: 0 });
toast.dismiss();

// Dismiss everything
Toastlet.clear(); // same as Toastlet.dismissAll()
```

## Options

Per toast (`show(message, options)`) or global (`Toastlet.init({...})`, or `window.ToastletConfig` set before the script loads):

| Option | Default | What it does |
| --- | --- | --- |
| `type` | `'info'` | `'success'`, `'error'`, `'info'`, `'warning'` |
| `duration` | `4000` | ms before auto-dismiss; `0` = sticky until closed |
| `position` | `'bottom-right'` | `'bottom-left'`, `'bottom-center'`, `'top-right'`, `'top-left'`, `'top-center'` |
| `maxVisible` | `5` | toasts shown at once per position; extras queue up |
| `closable` | `true` | show the × button |
| `dismissOnClick` | `false` | dismiss when the toast body is clicked |
| `theme` | `'auto'` | `'light'`, `'dark'`, or `'auto'` (follows the OS) |
| `colors` | `{}` | your own palette — see [Custom colors](#custom-colors) |
| `color` | — | per-toast accent color, e.g. `'#7c3aed'` — overrides just that toast's dot and left edge |

Set `window.ToastletNoAuto = true` before loading to skip the automatic config read — then you must call `Toastlet.init()` yourself.

```js
Toastlet.init({ position: 'top-right', duration: 6000, theme: 'dark' });
```

## Custom colors

Give the toasts your own palette, globally or for one toast:

```js
// Global palette — any subset works, the rest keep the defaults.
// A custom background/text wins over the theme's own colors.
Toastlet.init({
  colors: {
    success: '#9333ea',
    error: '#db2777',
    info: '#7c3aed',
    warning: '#c026d3',
    background: '#faf5ff',
    text: '#581c87'
  }
});

// Back to the built-in defaults:
Toastlet.init({ colors: {} });

// One toast, its own accent color:
Toastlet.show('Shipped!', { color: '#7c3aed' });
```

Colors are validated before use — hex (`#rgb`, `#rrggbb`), `rgb()`/`rgba()`, `hsl()`/`hsla()`, and named CSS colors are accepted. An invalid value is ignored silently and the default color is kept.

## Events

CustomEvents on `document`, with `detail: { id, type, message }`:

```js
document.addEventListener('toastlet:shown', e => console.log('shown', e.detail));
document.addEventListener('toastlet:dismissed', e => console.log('gone:', e.detail.reason));
// reason: 'timeout' | 'close' | 'click' | 'api' | 'clear'
```

## Honest notes

- **Messages are plain text.** Anything you pass is rendered with `textContent` — HTML tags show up as text, never run. Safe to pass user input.
- **Colors are validated.** An invalid color value is ignored silently — the default is kept, nothing breaks.
- **One `<style>` tag, no CSS file, no network requests, no telemetry.** The library never talks to the internet.
- **Accessibility:** containers use `aria-live="polite"`, each toast has `role="status"`, the close button has `aria-label="Dismiss"`. Animations respect `prefers-reduced-motion`.
- **RTL:** toasts inherit the page's text direction, so `document.dir="rtl"` just works.
- **Empty messages are ignored** — `show('')` returns `null` instead of an empty toast.
- **Queued toasts that get cleared were never shown**, so no `toastlet:dismissed` event fires for them.
- **Not included (on purpose):** no progress bar, no hover-to-pause timer, no action buttons inside toasts, no promise API. Keep it tiny; add those only if someone actually asks for them.

## Demo

Live demo + docs: <https://d1yak0.github.io/toastlet/> — or open `demo-test.html` in a browser, one section per feature, with a live event log.

## License

MIT — Copyright (c) 2026 D1YAK0

---
name: toastlet
description: Tiny toast notifications with toastlet — small success/error/info/warning messages in a corner of the page. Use when a site needs to tell the user something happened (saved, sent, failed, expiring) without blocking them. Install via CDN or local files; no build step, no dependencies.
---

# toastlet

A 9 KB minified (~3 KB gzip) snippet that shows toast notifications. No dependencies, no framework, no CSS file, no build step.

## What it does — and what it doesn't

**It does:** show small toast messages (success / error / info / warning) in a corner of the page; stack them, queue extras when too many are visible, auto-dismiss after a few seconds (or stay until closed when `duration` is `0`); let you set your own colors globally or per toast; fire `toastlet:shown` / `toastlet:dismissed` events.

**It doesn't:** show progress bars, pause on hover, put action buttons inside toasts, or offer a promise API — deliberately left out to stay tiny. It doesn't run HTML in messages (plain text only) and it never talks to the network.

## Install

One tag, anywhere in the page (before `</body>` is fine):

```html
<script src="https://cdn.jsdelivr.net/gh/D1YAK0/toastlet@main/toastlet.min.js"></script>
```

Or download `toastlet.js` / `toastlet.min.js` from the repo and self-host them. `npm install toastlet` is not published yet — use the CDN until then.

## Usage — three steps

### 1. Include the script

That's it — the defaults are sensible (bottom-right, 4 seconds, auto light/dark theme). To take control yourself:

```html
<script>window.ToastletNoAuto = true;</script>
<script src="toastlet.js"></script>
<script>Toastlet.init({ position: 'top-right' });</script>
```

Or pass options before loading: `window.ToastletConfig = {...}`.

### 2. Show a toast

```js
Toastlet.show('Saved.');
Toastlet.success('Order placed.');
Toastlet.error('Payment failed.');
Toastlet.warning('Session expires soon.');
Toastlet.info('A new version is available.');

const toast = Toastlet.show('Uploading…', { duration: 0 });
toast.dismiss();      // dismiss one toast yourself
Toastlet.clear();     // dismiss everything (same as dismissAll())
```

### 3. Configure when the defaults don't fit

```js
Toastlet.init({
  position: 'top-right',
  duration: 6000,
  theme: 'dark',
  colors: { success: '#9333ea', background: '#faf5ff', text: '#581c87' },
});
```

```js
// One toast, its own accent color:
Toastlet.show('Shipped!', { color: '#7c3aed' });
```

## JS API

| Call | Does what |
| --- | --- |
| `Toastlet.show(msg, opts)` | show a toast, returns a handle `{ id, type, message, element, dismiss() }` |
| `Toastlet.success(msg, opts)` | shortcut, `type: 'success'` |
| `Toastlet.error(msg, opts)` | shortcut, `type: 'error'` |
| `Toastlet.info(msg, opts)` | shortcut, `type: 'info'` |
| `Toastlet.warning(msg, opts)` | shortcut, `type: 'warning'` |
| `Toastlet.dismiss(handle)` | dismiss one toast (handle or element) |
| `Toastlet.dismissAll()` | dismiss every visible toast |
| `Toastlet.clear()` | same as `dismissAll()` |
| `Toastlet.init(options)` | change the global config |
| `Toastlet.version` | `'0.2.0'` |

### Options

| Option | Default | Does what |
| --- | --- | --- |
| `type` | `'info'` | `'success'` \| `'error'` \| `'info'` \| `'warning'` |
| `duration` | `4000` | ms before auto-dismiss; `0` = sticky until closed |
| `position` | `'bottom-right'` | `'bottom-left'` \| `'bottom-center'` \| `'top-right'` \| `'top-left'` \| `'top-center'` |
| `maxVisible` | `5` | toasts shown at once per position; extras queue up |
| `closable` | `true` | show the × button |
| `dismissOnClick` | `false` | dismiss when the toast body is clicked |
| `theme` | `'auto'` | `'light'` \| `'dark'` \| `'auto'` (follows the OS) |
| `colors` | `{}` | your own palette `{ success, error, info, warning, background, text }` (global only); any subset works, `init({ colors: {} })` resets |
| `color` | — | per-toast accent color, e.g. `'#7c3aed'` |

## Events

CustomEvents on `document`, `detail: { id, type, message }` (`dismissed` adds `reason`):

| Event | Fires when | Detail |
| --- | --- | --- |
| `toastlet:shown` | a toast appeared | `{ id, type, message }` |
| `toastlet:dismissed` | a toast went away | `{ id, type, message, reason }` — `'timeout'` \| `'close'` \| `'click'` \| `'api'` \| `'clear'` |

## Safety rules — the honest part

- **Messages are plain text.** Everything is rendered with `textContent` — HTML tags show up as text, never run. Safe to pass user input.
- **Colors are validated.** Hex, `rgb()`/`rgba()`, `hsl()`/`hsla()`, and named CSS colors are accepted; an invalid value is ignored silently and the default is kept.
- **One `<style>` tag, no CSS file, no network requests, no telemetry.**
- **Accessibility:** `aria-live="polite"` containers, `role="status"` toasts, labelled close button, `prefers-reduced-motion` respected, RTL inherited from the page.
- **Empty messages are ignored** — `show('')` returns `null`.
- **Queued toasts that get cleared were never shown**, so no `dismissed` event fires for them.

## Testing

- **Types:** call each shortcut — the right colored dot appears.
- **Auto-dismiss:** a 300 ms toast is gone from the DOM after ~1 s.
- **Queue:** set `maxVisible: 2`, fire 4 sticky toasts — 2 show, dismissing one mounts the next.
- **Colors:** `init({ colors: { success: '#9333ea' } })` then a success toast has a purple dot; `init({ colors: {} })` restores the green.
- **What to check on each deploy:** toasts appear in the configured position, the × button works, and the page has zero console errors.

## Common mistakes

1. **Expecting HTML in a message.** Messages are plain text by design — `<b>bold</b>` shows up as text, it never renders. There is no HTML option.
2. **Expecting a progress bar or action buttons.** Deliberately not included — keep the toasts short and let the app handle actions.
3. **Forgetting `duration: 0` means sticky.** A toast with `duration: 0` stays until the user closes it (or `dismiss()` / `clear()` is called).
4. **Expecting a `dismissed` event for cleared queued toasts.** Queued toasts were never shown, so clearing them fires no event.

## Reference

- Demo + docs: <https://d1yak0.github.io/toastlet/>
- Repo: <https://github.com/D1YAK0/toastlet>
- README (English): <https://github.com/D1YAK0/toastlet/blob/main/README.md>
- README (Persian): <https://github.com/D1YAK0/toastlet/blob/main/README-fa.md>

/*!
 * toastlet.js v0.2.0 — tiny toast notifications.
 * No dependencies. No telemetry. No external requests.
 * Just include it and call Toastlet.show('Hello').
 *
 * WHAT IT DOES
 * ------------
 * Shows small toast messages (success / error / info / warning) in a
 * corner of the page. Toasts stack, queue when too many are visible,
 * and dismiss themselves after a few seconds — or stay until the user
 * closes them when duration is 0.
 *
 * ZERO-CONFIG USAGE
 * -----------------
 *   <script src="toastlet.js"></script>
 *   <script>
 *     Toastlet.show('Saved.');
 *     Toastlet.success('Profile updated.');
 *     Toastlet.error('Could not reach the server.');
 *   </script>
 *
 * CONFIG (optional — set before the script loads, or call init())
 * ---------------------------------------------------------------
 *   window.ToastletConfig = { position: 'bottom-left', duration: 5000 };
 *   // or
 *   Toastlet.init({ position: 'top-right', theme: 'dark' });
 *
 *   Set window.ToastletNoAuto = true to skip the automatic config
 *   read (then you must call Toastlet.init() yourself).
 *
 * CUSTOM COLORS (optional — your own palette)
 * --------------------------------------------
 *   Toastlet.init({
 *     colors: { success: '#9333ea', error: '#db2777', info: '#7c3aed',
 *               warning: '#c026d3', background: '#faf5ff', text: '#581c87' }
 *   });
 *   // Any subset works — missing keys keep the built-in defaults.
 *   // A custom background/text wins over the theme's own colors.
 *
 *   One toast, its own accent color:
 *   Toastlet.show('Shipped!', { color: '#7c3aed' });
 *
 * JAVASCRIPT API
 * --------------
 *   Toastlet.show(message, options)   show a toast, returns a handle
 *   Toastlet.success(msg, opts)       shortcut, type: 'success'
 *   Toastlet.error(msg, opts)         shortcut, type: 'error'
 *   Toastlet.info(msg, opts)          shortcut, type: 'info'
 *   Toastlet.warning(msg, opts)       shortcut, type: 'warning'
 *   Toastlet.dismiss(handle)          dismiss one toast (handle or element)
 *   Toastlet.dismissAll()             dismiss every visible toast
 *   Toastlet.clear()                  same as dismissAll()
 *   Toastlet.init(options)            change the global config
 *   Toastlet.version                  '0.2.0'
 *
 *   The handle returned by show() has .element and .dismiss().
 *
 * OPTIONS (per toast, or global via init)
 * --------------------------------------
 *   type            'success' | 'error' | 'info' (default) | 'warning'
 *   duration        ms before auto-dismiss, default 4000; 0 = sticky
 *   position        'bottom-right' (default) | 'bottom-left' |
 *                   'bottom-center' | 'top-right' | 'top-left' |
 *                   'top-center'
 *   maxVisible      toasts shown at once per position, default 5;
 *                   extras wait in a queue
 *   closable        show the × button, default true
 *   dismissOnClick  dismiss when the toast body is clicked, default false
 *   theme           'light' | 'dark' | 'auto' (default, follows the OS)
 *   colors          { success, error, info, warning, background, text }
 *                   (global only) — your own palette; any subset works
 *   color           per-toast accent color, e.g. '#7c3aed' — overrides
 *                   just that toast's dot and left edge
 *
 * EVENTS (CustomEvents on document, detail: { id, type, message })
 * ----------------------------------------------------------------
 *   toastlet:shown / toastlet:dismissed (detail.reason: 'timeout' |
 *   'close' | 'click' | 'api' | 'clear')
 *
 * SAFETY
 * ------
 * Messages are rendered with textContent — HTML in a message is shown
 * as plain text, never parsed. One injected <style> tag, no network
 * requests. Colors are validated before use — an invalid color value
 * is ignored silently and the default is kept. Toasts inherit the
 * page's text direction, so RTL pages (document.dir="rtl") just work.
 * Animations respect prefers-reduced-motion.
 *
 * MIT License — Copyright (c) 2026 D1YAK0
 */
(function (global) {
  'use strict';

  var VERSION = '0.2.0';

  var POSITIONS = [
    'bottom-right', 'bottom-left', 'bottom-center',
    'top-right', 'top-left', 'top-center'
  ];
  var TYPES = ['success', 'error', 'info', 'warning'];

  var DEFAULTS = {
    position: 'bottom-right',
    duration: 4000,
    maxVisible: 5,
    closable: true,
    dismissOnClick: false,
    theme: 'auto'
  };

  // How long the fade-out animation runs before the element is removed.
  var LEAVE_MS = 220;

  var config = {};
  var configured = false;
  var styleInjected = false;
  var containers = {};   // position -> container element
  var queues = {};       // position -> [record, ...] waiting for a slot
  var byId = {};         // toast id -> record
  var nextId = 1;

  function isBrowser() {
    return typeof document !== 'undefined' && typeof window !== 'undefined';
  }

  function copy(obj) {
    var out = {};
    for (var k in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, k)) out[k] = obj[k];
    }
    return out;
  }

  function pick(value, fallback) {
    return value === undefined || value === null ? fallback : value;
  }

  function validPosition(value, fallback) {
    return POSITIONS.indexOf(value) !== -1 ? value : fallback;
  }

  function validType(value) {
    return TYPES.indexOf(value) !== -1 ? value : 'info';
  }

  function validDuration(value, fallback) {
    var n = Number(value);
    if (isNaN(n) || n < 0) return fallback;
    return n;
  }

  function validMaxVisible(value, fallback) {
    var n = Math.floor(Number(value));
    if (isNaN(n) || n < 1) return fallback;
    return n;
  }

  // Color keys the `colors` config accepts.
  var COLOR_KEYS = ['success', 'error', 'info', 'warning', 'background', 'text'];

  // Validate one color string. Returns the trimmed value, or null when it
  // does not look like a color. Accepts hex (#rgb / #rrggbb / #rrggbbaa),
  // rgb()/rgba()/hsl()/hsla() functional notation, and named CSS colors
  // (checked against the browser's own parser when a DOM is available).
  // Invalid values are ignored silently — the default color is kept.
  function validColor(value) {
    if (typeof value !== 'string') return null;
    var v = value.replace(/^\s+|\s+$/g, '');
    if (!v) return null;
    if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(v)) {
      return v;
    }
    if (/^(rgba?\(\s*\d{1,3}\s*(,\s*\d{1,3}\s*){2}(,\s*(0|1|0?\.\d+)\s*)?\)|hsla?\(\s*\d{1,3}\s*,\s*\d{1,3}%\s*,\s*\d{1,3}%\s*(,\s*(0|1|0?\.\d+)\s*)?\))$/.test(v)) {
      return v;
    }
    // Named colors (red, rebeccapurple, transparent, currentColor, ...):
    // ask the browser — if it accepts the value, it is a real color.
    if (isBrowser()) {
      var probe = document.createElement('div');
      probe.style.color = v;
      return probe.style.color ? v : null;
    }
    return null;
  }

  // Validate a `colors` object ({ success, error, info, warning,
  // background, text }). Unknown keys are dropped; invalid values are
  // dropped silently. Pass null (or anything non-object) to reset to {}.
  function validColors(value) {
    var out = {};
    if (!value || typeof value !== 'object') return out;
    for (var i = 0; i < COLOR_KEYS.length; i++) {
      var key = COLOR_KEYS[i];
      if (value[key] !== undefined) {
        var c = validColor(value[key]);
        if (c !== null) out[key] = c;
      }
    }
    return out;
  }

  function reducedMotion() {
    return isBrowser() && typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  /* ----- config ----- */

  function ensureInit() {
    if (configured) return;
    configured = true;
    config = copy(DEFAULTS);
    config.colors = {};
    // Read the pre-load config unless the user opted out of auto-init.
    if (!global.ToastletNoAuto && global.ToastletConfig) {
      applyConfig(global.ToastletConfig);
    }
  }

  function applyConfig(opts) {
    if (!opts || typeof opts !== 'object') return;
    if (opts.position !== undefined) {
      config.position = validPosition(opts.position, config.position);
    }
    if (opts.duration !== undefined) {
      config.duration = validDuration(opts.duration, config.duration);
    }
    if (opts.maxVisible !== undefined) {
      config.maxVisible = validMaxVisible(opts.maxVisible, config.maxVisible);
    }
    if (opts.closable !== undefined) config.closable = !!opts.closable;
    if (opts.dismissOnClick !== undefined) {
      config.dismissOnClick = !!opts.dismissOnClick;
    }
    if (opts.theme !== undefined &&
        (opts.theme === 'light' || opts.theme === 'dark' ||
         opts.theme === 'auto')) {
      config.theme = opts.theme;
    }
    if (opts.colors !== undefined) {
      // An object replaces the palette (empty object = back to defaults);
      // anything else is ignored, keeping the current palette.
      if (opts.colors !== null && typeof opts.colors === 'object') {
        config.colors = validColors(opts.colors);
      } else if (opts.colors === null) {
        config.colors = {};
      }
    }
    // Re-theme and re-color containers that already exist.
    for (var pos in containers) {
      if (Object.prototype.hasOwnProperty.call(containers, pos)) {
        containers[pos].setAttribute('data-toastlet-theme', config.theme);
        applyColorsToContainer(containers[pos]);
      }
    }
  }

  // Push the configured palette onto a container as CSS custom
  // properties. The injected stylesheet reads them with var() — the
  // stylesheet itself is never rebuilt. Keys that are not customized
  // are removed, so the stylesheet's built-in defaults apply.
  function applyColorsToContainer(el) {
    var colors = config.colors || {};
    var map = {
      '--toastlet-success': colors.success,
      '--toastlet-error': colors.error,
      '--toastlet-info': colors.info,
      '--toastlet-warning': colors.warning,
      '--toastlet-bg': colors.background,
      '--toastlet-text': colors.text
    };
    for (var name in map) {
      if (Object.prototype.hasOwnProperty.call(map, name)) {
        if (map[name]) el.style.setProperty(name, map[name]);
        else el.style.removeProperty(name);
      }
    }
  }

  /* ----- styles (injected once) ----- */

  var CSS = [
    '.toastlet-container{position:fixed;z-index:9999;display:flex;flex-direction:column;gap:10px;pointer-events:none;max-width:min(360px,calc(100vw - 32px));}',
    '.toastlet-container.toastlet-bottom-right{right:16px;bottom:16px;align-items:flex-end;}',
    '.toastlet-container.toastlet-bottom-left{left:16px;bottom:16px;align-items:flex-start;}',
    '.toastlet-container.toastlet-bottom-center{left:50%;bottom:16px;transform:translateX(-50%);align-items:center;}',
    '.toastlet-container.toastlet-top-right{right:16px;top:16px;align-items:flex-end;}',
    '.toastlet-container.toastlet-top-left{left:16px;top:16px;align-items:flex-start;}',
    '.toastlet-container.toastlet-top-center{left:50%;top:16px;transform:translateX(-50%);align-items:center;}',
    '.toastlet-toast{pointer-events:auto;display:flex;align-items:flex-start;gap:10px;width:100%;box-sizing:border-box;background:var(--toastlet-bg,#ffffff);color:var(--toastlet-text,#1f2937);border:1px solid rgba(0,0,0,.08);border-radius:10px;padding:12px 14px;box-shadow:0 8px 24px rgba(0,0,0,.14),inset 3px 0 0 var(--toastlet-accent,transparent);font:14px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;text-align:start;animation:toastlet-in .22s ease-out;transition:opacity .2s ease,transform .2s ease;}',
    '.toastlet-toast.toastlet-leaving{opacity:0;transform:translateY(6px);}',
    '.toastlet-dot{flex:none;width:9px;height:9px;border-radius:50%;margin-top:5px;background:var(--toastlet-dot,#6b7280);}',
    '.toastlet-toast.toastlet-success .toastlet-dot{background:var(--toastlet-accent,var(--toastlet-success,#22c55e));}',
    '.toastlet-toast.toastlet-error .toastlet-dot{background:var(--toastlet-accent,var(--toastlet-error,#ef4444));}',
    '.toastlet-toast.toastlet-info .toastlet-dot{background:var(--toastlet-accent,var(--toastlet-info,#3b82f6));}',
    '.toastlet-toast.toastlet-warning .toastlet-dot{background:var(--toastlet-accent,var(--toastlet-warning,#f59e0b));}',
    '.toastlet-message{flex:1;min-width:0;overflow-wrap:anywhere;word-break:break-word;}',
    '.toastlet-close{flex:none;background:none;border:0;padding:2px 4px;margin:-2px -4px 0 0;color:inherit;font:inherit;font-size:16px;line-height:1;cursor:pointer;opacity:.55;}',
    '.toastlet-close:hover,.toastlet-close:focus-visible{opacity:1;}',
    '.toastlet-close:focus-visible{outline:2px solid currentColor;outline-offset:2px;}',
    '.toastlet-container[data-toastlet-theme="dark"] .toastlet-toast{background:var(--toastlet-bg,#1f2937);color:var(--toastlet-text,#f9fafb);border-color:rgba(255,255,255,.12);box-shadow:0 8px 24px rgba(0,0,0,.45),inset 3px 0 0 var(--toastlet-accent,transparent);}',
    '@media (prefers-color-scheme:dark){.toastlet-container[data-toastlet-theme="auto"] .toastlet-toast{background:var(--toastlet-bg,#1f2937);color:var(--toastlet-text,#f9fafb);border-color:rgba(255,255,255,.12);box-shadow:0 8px 24px rgba(0,0,0,.45),inset 3px 0 0 var(--toastlet-accent,transparent);}}',
    '@keyframes toastlet-in{from{opacity:0;transform:translateY(8px);}to{opacity:1;transform:translateY(0);}}',
    '@media (prefers-reduced-motion:reduce){.toastlet-toast{animation:none;transition:none;}}'
  ].join('\n');

  function injectStyles() {
    if (styleInjected || !isBrowser()) return;
    styleInjected = true;
    var style = document.createElement('style');
    style.setAttribute('data-toastlet', '');
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  /* ----- containers & queue ----- */

  function getContainer(position) {
    if (containers[position]) return containers[position];
    injectStyles();
    var el = document.createElement('div');
    el.className = 'toastlet-container toastlet-' + position;
    el.setAttribute('aria-live', 'polite');
    el.setAttribute('data-toastlet-theme', config.theme);
    applyColorsToContainer(el);
    document.body.appendChild(el);
    containers[position] = el;
    queues[position] = [];
    return el;
  }

  function visibleCount(position) {
    var container = containers[position];
    return container ? container.childNodes.length : 0;
  }

  function pumpQueue(position) {
    var queue = queues[position];
    if (!queue) return;
    while (queue.length > 0 && visibleCount(position) < config.maxVisible) {
      mount(queue.shift());
    }
  }

  /* ----- events ----- */

  function emit(name, record, reason) {
    if (!isBrowser() || typeof document.dispatchEvent !== 'function') return;
    var detail = {
      id: record.id,
      type: record.type,
      message: record.message,
      element: record.element
    };
    if (reason) detail.reason = reason;
    var event;
    try {
      event = new CustomEvent(name, { detail: detail, bubbles: false });
    } catch (e) {
      // Very old browsers without the CustomEvent constructor.
      event = document.createEvent('CustomEvent');
      event.initCustomEvent(name, false, false, detail);
    }
    document.dispatchEvent(event);
  }

  /* ----- core ----- */

  function mount(record) {
    var container = getContainer(record.position);
    container.appendChild(record.element);
    record.mounted = true;
    if (record.duration > 0) {
      record.timer = setTimeout(function () {
        dismissRecord(record, 'timeout');
      }, record.duration);
    }
    emit('toastlet:shown', record);
  }

  function removeElement(record) {
    var el = record.element;
    if (el && el.parentNode) el.parentNode.removeChild(el);
  }

  function dismissRecord(record, reason) {
    if (!record || record.dismissed) return;
    record.dismissed = true;
    if (record.timer) {
      clearTimeout(record.timer);
      record.timer = null;
    }
    delete byId[record.id];
    if (!record.mounted) {
      // Still waiting in a queue — drop it silently (never shown).
      var queue = queues[record.position] || [];
      var i = queue.indexOf(record);
      if (i !== -1) queue.splice(i, 1);
      return;
    }
    var finish = function () {
      removeElement(record);
      pumpQueue(record.position);
    };
    if (reducedMotion()) {
      finish();
    } else {
      record.element.classList.add('toastlet-leaving');
      setTimeout(finish, LEAVE_MS);
    }
    emit('toastlet:dismissed', record, reason);
  }

  function resolveOptions(options) {
    var o = options || {};
    return {
      type: validType(pick(o.type, config.type || 'info')),
      duration: validDuration(pick(o.duration, config.duration), config.duration),
      position: validPosition(pick(o.position, config.position), config.position),
      closable: pick(o.closable, config.closable) !== false,
      dismissOnClick: !!pick(o.dismissOnClick, config.dismissOnClick),
      // Per-toast accent color (dot + left edge). Invalid values are
      // ignored silently and the type color is used instead.
      color: validColor(pick(o.color, null))
    };
  }

  function show(message, options) {
    if (!isBrowser()) return null;
    ensureInit();
    var text = message === undefined || message === null ? '' : String(message);
    if (!text.trim()) return null;

    var opts = resolveOptions(options);
    var id = nextId++;

    var el = document.createElement('div');
    el.className = 'toastlet-toast toastlet-' + opts.type;
    el.setAttribute('role', 'status');
    el.setAttribute('data-toastlet-id', String(id));
    if (opts.color) {
      // Per-toast accent: the dot and the left edge take this color.
      el.style.setProperty('--toastlet-accent', opts.color);
    }

    var dot = document.createElement('span');
    dot.className = 'toastlet-dot';
    dot.setAttribute('aria-hidden', 'true');
    el.appendChild(dot);

    var msg = document.createElement('span');
    msg.className = 'toastlet-message';
    msg.textContent = text; // plain text only — never innerHTML
    el.appendChild(msg);

    var record = {
      id: id,
      type: opts.type,
      message: text,
      position: opts.position,
      duration: opts.duration,
      element: el,
      timer: null,
      mounted: false,
      dismissed: false
    };

    if (opts.closable) {
      var close = document.createElement('button');
      close.type = 'button';
      close.className = 'toastlet-close';
      close.setAttribute('aria-label', 'Dismiss');
      close.textContent = '\u00d7';
      close.addEventListener('click', function (e) {
        e.stopPropagation();
        dismissRecord(record, 'close');
      });
      el.appendChild(close);
    }

    if (opts.dismissOnClick) {
      el.addEventListener('click', function () {
        dismissRecord(record, 'click');
      });
      el.style.cursor = 'pointer';
    }

    byId[id] = record;

    if (visibleCount(opts.position) < config.maxVisible) {
      mount(record);
    } else {
      getContainer(opts.position); // make sure the queue exists
      queues[opts.position].push(record);
    }

    return {
      id: id,
      type: opts.type,
      message: text,
      element: el,
      dismiss: function () { dismissRecord(record, 'api'); }
    };
  }

  function dismiss(target) {
    if (!target) return;
    var record = null;
    if (typeof target === 'object' && target.id !== undefined && byId[target.id]) {
      record = byId[target.id];
    } else if (target instanceof Element && target.getAttribute) {
      var id = target.getAttribute('data-toastlet-id');
      if (id) record = byId[Number(id)];
    }
    if (record) dismissRecord(record, 'api');
  }

  function dismissAll() {
    // Dismiss visible toasts (each fires toastlet:dismissed).
    var ids = Object.keys(byId);
    for (var i = 0; i < ids.length; i++) {
      var record = byId[ids[i]];
      if (record && record.mounted) dismissRecord(record, 'clear');
    }
    // Drop anything still queued (never shown, so no event).
    for (var pos in queues) {
      if (Object.prototype.hasOwnProperty.call(queues, pos)) {
        var queue = queues[pos];
        for (var j = 0; j < queue.length; j++) {
          queue[j].dismissed = true;
          delete byId[queue[j].id];
        }
        queues[pos] = [];
      }
    }
  }

  function init(options) {
    ensureInit();
    applyConfig(options);
    return api;
  }

  /* ----- public API ----- */

  var api = {
    version: VERSION,
    show: show,
    success: function (message, options) {
      return show(message, mergeType(options, 'success'));
    },
    error: function (message, options) {
      return show(message, mergeType(options, 'error'));
    },
    info: function (message, options) {
      return show(message, mergeType(options, 'info'));
    },
    warning: function (message, options) {
      return show(message, mergeType(options, 'warning'));
    },
    dismiss: dismiss,
    dismissAll: dismissAll,
    clear: dismissAll,
    init: init
  };

  function mergeType(options, type) {
    var o = options ? copy(options) : {};
    o.type = type;
    return o;
  }

  // Auto-init on DOMContentLoaded unless the user opted out.
  // (Reading window.ToastletConfig happens lazily on first show() too,
  // so toasts also work when the script loads after DOMContentLoaded.)
  if (isBrowser()) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', ensureInit);
    } else {
      ensureInit();
    }
  }

  global.Toastlet = api;
})(typeof window !== 'undefined' ? window : this);

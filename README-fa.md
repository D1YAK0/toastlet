<p align="center"><a href="README.md">📖 English version</a></p>

<p align="center">
  <img src="logo.svg" alt="لوگوی toastlet" width="200" height="200">
</p>

<h1 align="center">toastlet</h1>

<p align="center">اعلان‌های کوچک (توست) برای صفحه وب. بدون وابستگی، بدون تنظیمات — فایل را اضافه کنید و <code>Toastlet.show()</code> را صدا بزنید.</p>

<p align="center">
  <a href="https://d1yak0.github.io/toastlet/"><strong>دموی زنده را ببینید »</strong></a>
</p>

<p align="center">
  <a href="https://github.com/D1YAK0/toastlet/releases"><img src="https://img.shields.io/badge/version-0.2.0-blue" alt="version 0.2.0"></a>
  <a href="https://d1yak0.github.io/toastlet/"><img src="https://img.shields.io/badge/demo-live-brightgreen" alt="live demo"></a>
  <img src="https://img.shields.io/badge/size-9%20KB%20min-blueviolet" alt="9 KB minified">
  <img src="https://img.shields.io/badge/gzip-3%20KB-blueviolet" alt="3 KB gzipped">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-green" alt="MIT license"></a>
</p>

<p align="center">
  <img src="banner.jpg" alt="بنر toastlet" width="100%">
</p>

```html
<script src="toastlet.js"></script>
<script>
  Toastlet.show('ذخیره شد.');
  Toastlet.success('پروفایل به‌روز شد.');
  Toastlet.error('ارتباط با سرور برقرار نشد.');
</script>
```

## چه کاری می‌کند؟

پیام‌های کوچک در گوشه صفحه نشان می‌دهد. چهار نوع دارد (`success` ،`error` ،`info` ،`warning`) که هر کدام نقطه رنگی خودشان را دارند. توست‌ها روی هم قرار می‌گیرند، وقتی تعدادشان زیاد شد در صف می‌مانند و بعد از چند ثانیه خودشان بسته می‌شوند — یا اگر `duration` برابر `0` باشد تا وقتی کاربر ببندد می‌مانند.

## قابلیت‌ها

- **بدون تنظیمات** — اسکریپت را اضافه کنید و `show()` را صدا بزنید. پیش‌فرض‌ها منطقی‌اند: پایین-راست، ۴ ثانیه، تم روشن/تیره خودکار.
- **چهار نوع** — `success` ،`error` ،`info` ،`warning` با رنگ مخصوص هر کدام.
- **شش جای صفحه** — هر چهار گوشه، به‌علاوه وسط بالا و وسط پایین.
- **صف‌بندی** — تا ۵ توست در هر جا هم‌زمان؛ بقیه در صف می‌مانند و با خالی شدن جا سر می‌خورند داخل. هیچ‌چیز بی‌صدا حذف نمی‌شود.
- **رنگ‌های خودتان** — پالت کلی با `Toastlet.init({ colors: {...} })` یا رنگ مخصوص یک توست با `{ color: '#7c3aed' }`. رنگ نامعتبر نادیده گرفته می‌شود و پیش‌فرض می‌ماند.
- **توست ماندگار** — با `duration: 0` توست تا وقتی کاربر ببندد می‌ماند.
- **دستگیره (handle)** — خروجی `show()` یک دستگیره با `.dismiss()` دارد؛ `Toastlet.clear()` همه را می‌بندد.
- **رویدادها** — رویدادهای سفارشی `toastlet:shown` و `toastlet:dismissed` روی `document`.
- **دسترسی‌پذیری** — ظرف‌ها `aria-live="polite"` دارند، هر توست `role="status"` دارد، دکمه بستن برچسب دارد، انیمیشن به `prefers-reduced-motion` احترام می‌گذارد و راست‌به‌چپ خودبه‌خود درست کار می‌کند.
- **کوچک** — یک فایل، ۹ کیلوبایت مینیفای (حدود ۳ کیلوبایت gzip). بدون وابستگی، بدون مرحله ساخت، بدون درخواست شبکه، بدون آمارگیری.

## نصب

```html
<!-- CDN (jsDelivr، فایل را مستقیم از گیت‌هاب می‌دهد) -->
<script src="https://cdn.jsdelivr.net/gh/D1YAK0/toastlet@main/toastlet.min.js"></script>

<!-- npm -->
<!-- npm install toastlet -->
```

یا `toastlet.js` / `toastlet.min.js` را از مخزن دانلود کنید و خودتان میزبانی کنید. `npm install toastlet` هنوز منتشر نشده — تا آن موقع از CDN استفاده کنید.

## استفاده

```js
// ساده
Toastlet.show('سلام.');                        // info، ۴ ثانیه، پایین-راست
Toastlet.success('سفارش ثبت شد.');             // نقطه سبز
Toastlet.error('پرداخت ناموفق بود.');          // نقطه قرمز
Toastlet.warning('نشست شما به‌زودی تمام می‌شود.'); // نقطه کهربایی
Toastlet.info('نسخه جدیدی موجود است.');        // نقطه آبی

// دستگیره، برای اینکه خودتان یک توست را ببندید
const toast = Toastlet.show('در حال بارگذاری…', { duration: 0 });
toast.dismiss();

// بستن همه
Toastlet.clear(); // مثل Toastlet.dismissAll()
```

## گزینه‌ها

برای هر توست (`show(message, options)`) یا کلی (`Toastlet.init({...})` یا `window.ToastletConfig` پیش از بارگذاری اسکریپت):

| گزینه | پیش‌فرض | چه می‌کند |
| --- | --- | --- |
| `type` | `'info'` | `'success'` ،`'error'` ،`'info'` ،`'warning'` |
| `duration` | `4000` | میلی‌ثانیه تا بسته شدن خودکار؛ `0` یعنی ماندگار تا بسته شدن |
| `position` | `'bottom-right'` | `'bottom-left'` ،`'bottom-center'` ،`'top-right'` ،`'top-left'` ،`'top-center'` |
| `maxVisible` | `5` | تعداد توست هم‌زمان در هر جا؛ بقیه در صف می‌مانند |
| `closable` | `true` | نشان دادن دکمه × |
| `dismissOnClick` | `false` | بسته شدن با کلیک روی بدنه توست |
| `theme` | `'auto'` | `'light'` ،`'dark'` یا `'auto'` (هماهنگ با سیستم‌عامل) |
| `colors` | `{}` | پالت خودتان — بخش [رنگ‌های سفارشی](#رنگهای-سفارشی) را ببینید |
| `color` | — | رنگ مخصوص یک توست، مثلاً `'#7c3aed'` — فقط نقطه و لبه آن توست را عوض می‌کند |

اگر پیش از بارگذاری `window.ToastletNoAuto = true` را بگذارید، خواندن خودکار تنظیمات انجام نمی‌شود — آن وقت خودتان باید `Toastlet.init()` را صدا بزنید.

```js
Toastlet.init({ position: 'top-right', duration: 6000, theme: 'dark' });
```

## رنگ‌های سفارشی

پالت خودتان را کلی یا برای یک توست بدهید:

```js
// پالت کلی — هر زیرمجموعه‌ای کار می‌کند، بقیه پیش‌فرض می‌مانند.
// رنگ پس‌زمینه/متن سفارشی بر رنگ‌های تم غلبه می‌کند.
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

// بازگشت به پیش‌فرض‌های داخلی:
Toastlet.init({ colors: {} });

// یک توست با رنگ مخصوص خودش:
Toastlet.show('ارسال شد!', { color: '#7c3aed' });
```

رنگ‌ها پیش از استفاده بررسی می‌شوند — هگز (`#rgb` ،`#rrggbb`)، `rgb()`/`rgba()`، `hsl()`/`hsla()` و نام رنگ‌های CSS پذیرفته می‌شوند. مقدار نامعتبر بی‌صدا نادیده گرفته می‌شود و رنگ پیش‌فرض می‌ماند.

## رویدادها

رویدادهای سفارشی روی `document` با `detail: { id, type, message }`:

```js
document.addEventListener('toastlet:shown', e => console.log('shown', e.detail));
document.addEventListener('toastlet:dismissed', e => console.log('gone:', e.detail.reason));
// reason: 'timeout' | 'close' | 'click' | 'api' | 'clear'
```

## نکته‌های صادقانه

- **پیام‌ها متن ساده‌اند.** هر چیزی که بدهید با `textContent` نشان داده می‌شود — تگ‌های HTML به‌صورت متن دیده می‌شوند و هرگز اجرا نمی‌شوند. دادن ورودی کاربر به آن امن است.
- **رنگ‌ها بررسی می‌شوند.** مقدار نامعتبر بی‌صدا نادیده گرفته می‌شود — پیش‌فرض می‌ماند و چیزی خراب نمی‌شود.
- **یک تگ `<style>`، بدون فایل CSS، بدون درخواست شبکه، بدون آمارگیری.** کتابخانه هرگز با اینترنت صحبت نمی‌کند.
- **دسترسی‌پذیری:** ظرف‌ها `aria-live="polite"` دارند، هر توست `role="status"` دارد و دکمه بستن `aria-label="Dismiss"` دارد. انیمیشن به `prefers-reduced-motion` احترام می‌گذارد.
- **راست‌به‌چپ:** توست‌ها جهت متن صفحه را می‌گیرند، پس `document.dir="rtl"` خودبه‌خود درست کار می‌کند.
- **پیام خالی نادیده گرفته می‌شود** — به‌جای توست خالی، `show('')` مقدار `null` برمی‌گرداند.
- **توست‌های در صفی که پاک شوند هرگز نشان داده نشده‌اند**، پس برایشان رویداد `toastlet:dismissed` صادر نمی‌شود.
- **عمداً ندارد:** نوار پیشرفت، توقف تایمر با هاور، دکمه عمل داخل توست و API مبتنی بر Promise. کوچک بماند؛ اگر کسی واقعاً خواست، اضافه می‌شود.

## دمو

دموی زنده و مستندات: <https://d1yak0.github.io/toastlet/> — یا `demo-test.html` را در مرورگر باز کنید؛ برای هر قابلیت یک بخش دارد و رویدادها را زنده نشان می‌دهد.

## مجوز

MIT — Copyright (c) 2026 D1YAK0

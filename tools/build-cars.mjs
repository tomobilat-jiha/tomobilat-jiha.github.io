/* builds static per-car pages /car/<id>/index.html, a static /cars/ index, and sitemap.xml
   run: node tools/build-cars.mjs   (from the site root) */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const ORIGIN = 'https://tomobilat-jiha.github.io';
const TODAY = new Date().toISOString().slice(0, 10);

const src = fs.readFileSync(path.join(ROOT, 'assets/data.js'), 'utf8');
const D = new Function('window', src + '; return window.DATA;')({});
const L = D.listings;

const has = v => v !== null && v !== undefined && v !== '';
const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const nm = l => (l.brand + ' ' + l.model + (l.year ? ' ' + l.year : '')).trim();
const bodyLabel = k => (D.bodies.find(b => b.key === k) || {}).label || '';
const priceTxt = l => has(l.price) ? fmt(l.price) + ' درهم' : (l.priceText || 'الثمن بالتفاوض');
const priceHTML = l => has(l.price)
  ? '<span class="num">' + fmt(l.price) + '</span> <small>درهم</small>'
  : '<span class="neg">' + esc(l.priceText || 'الثمن بالتفاوض') + '</span>';
const wa = l => 'https://wa.me/' + D.phone + '?text=' + encodeURIComponent(
  'السلام عليكم، شفت إعلان ' + l.brand + ' ' + l.model + ' ' + l.year + ' فـ موقع طوموبيلات الجهة، بغيت نعرف التفاصيل.');
const waSold = l => 'https://wa.me/' + D.phone + '?text=' + encodeURIComponent(
  'السلام عليكم، بخصوص الطوموبيلة ' + l.brand + ' ' + l.model + ' ' + l.year + ' (رقم ' + l.id + ') فالموقع: تباعت. عافاك حيّد الإعلان.');
const urlOf = l => ORIGIN + '/car/' + l.id + '/';
const imgOf = l => ORIGIN + '/' + String(l.photo || 'assets/photos/hero-user.jpg').replace(/^\.?\//, '');
const specRow = l => '<div class="spec-row">' +
  '<span class="spec' + (l.year ? '' : ' na') + '">' + (l.year ? esc(l.year) : 'غير مذكور') + '</span>' +
  '<span class="spec' + (has(l.km) ? '' : ' na') + '">' + (has(l.km) ? fmt(l.km) + ' كم' : 'غير مذكور') + '</span>' +
  '<span class="spec' + (has(l.fuel) ? '' : ' na') + '">' + (has(l.fuel) ? esc(l.fuel) : 'غير مذكور') + '</span>' +
  '<span class="spec alt' + (has(l.gear) ? '' : ' na') + '">' + (has(l.gear) ? esc(l.gear) : 'غير مذكور') + '</span>' +
  '</div>';

const head = (title, desc, canon, extra = '') => `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${canon}">
<meta property="og:type" content="website">
<meta property="og:url" content="${canon}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:site_name" content="طوموبيلات الجهة">
<meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=El+Messiri:wght@400;600;700&family=Tajawal:wght@400;500;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../../assets/styles.css">
<!-- SEO: Search Console verification meta tag goes on this line, e.g. <meta name="google-site-verification" content="..."> -->
${extra}</head>
<body>

<div class="topbar"><div class="wrap">
  <span>جهة <b>بني ملال خنيفرة</b></span>
  <a class="tb-phone" href="tel:${D.phone}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 3h3l2 5-2 1a12 12 0 0 0 6 6l1-2 5 2v3a2 2 0 0 1-2 2A17 17 0 0 1 4 5a2 2 0 0 1 2-2z"/></svg>${D.phonePretty}</a>
</div></div>

<header class="head"><div class="wrap">
  <a class="brand" href="../../index.html">
    <span class="brand-mark"><svg viewBox="0 0 24 24" fill="none" stroke="#E3A93C" stroke-width="1.7"><path d="M4 16v-3l2-5h12l2 5v3"/><path d="M3 16h18v3h-3v-1H6v1H3z"/><circle cx="7.5" cy="16" r="1.4"/><circle cx="16.5" cy="16" r="1.4"/></svg></span>
    <span><span class="brand-name">طوموبيلات الجهة</span><br><span class="brand-sub">بني ملال · خنيفرة</span></span>
  </a>
  <div class="head-actions"><a class="btn btn-primary" href="../../index.html#sell">بيع طوموبيلتك</a></div>
</div></header>

<main class="wrap" style="padding-top:12px">`;

const foot = `
<footer class="foot">
  <div class="foot-orn"></div>
  <div class="wrap foot-in">
    <div class="foot-nav"><a href="../../index.html">الرئيسية</a> · <a href="../../cars/">كل الطوموبيلات</a> · <a href="../../results.html">قلب</a> · <a href="../../guide.html">دليل المشتري</a> · <a href="../../faq.html">أسئلة شائعة</a> · <a href="../../wanted.html">مطلوب للشراء</a></div>
    <div class="foot-bottom" style="border-top:0;margin-top:0;padding-top:0">
      طوموبيلات الجهة — التصاور والتفاصيل من البايعين. تأكد من الثمن والكيلومتراج قبل الشرا.
    </div>
  </div>
</footer>

<script src="../../assets/data.js"></script>
<script src="../../assets/app.js"></script>
</body>
</html>
`;

function card(l) {
  return '<article class="car-card' + (l.sold ? ' is-sold' : '') + '">' +
    '<div class="car-media">' +
      '<a class="car-media-link" href="/car/' + l.id + '/" tabindex="-1" aria-hidden="true"><img src="/' + esc(String(l.photo).replace(/^\.?\//, '')) + '" alt="' + esc(nm(l)) + '" loading="lazy"></a>' +
      (has(l.city) ? '<span class="car-city">' + esc(l.city) + '</span>' : '') +
      (l.sold ? '<span class="sold-badge">مباع</span>' : '') +
    '</div>' +
    '<div class="car-body">' +
      '<div class="car-top"><h3 class="car-title"><a href="../../car/' + l.id + '/">' + esc(l.brand + ' ' + l.model + ' ' + l.year) + '</a></h3>' +
      '<span class="car-price">' + priceHTML(l) + '</span></div>' +
      specRow(l) +
      '<div class="car-actions">' + (l.sold ? '<span class="car-sold">تباعت</span>'
        : '<a class="wa-btn" href="' + wa(l) + '" target="_blank" rel="noopener">واتساب طوموبيلات الجهة</a>') +
        '<a class="car-more" href="/car/' + l.id + '/">التفاصيل</a></div>' +
    '</div></article>';
}

function carPage(l, others) {
  const title = nm(l) + ' ف' + l.city + ' — طوموبيلات الجهة';
  const bits = [nm(l), 'ف' + l.city, priceTxt(l)];
  if (has(l.km)) bits.push(fmt(l.km) + ' كم');
  if (has(l.fuel)) bits.push(l.fuel);
  if (has(l.gear)) bits.push(l.gear);
  const desc = bits.join(' · ') + '. شوف التصويرة والتفاصيل وتواصل مباشرة مع طوموبيلات الجهة.';
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Vehicle',
    name: nm(l),
    brand: { '@type': 'Brand', name: l.brand },
    model: l.model,
    vehicleModelDate: l.year ? String(l.year) : undefined,
    image: imgOf(l),
    description: desc,
    url: urlOf(l),
    itemCondition: 'https://schema.org/UsedCondition',
    offers: {
      '@type': 'Offer',
      priceCurrency: 'MAD',
      availability: l.sold ? 'https://schema.org/SoldOut' : 'https://schema.org/InStock',
      url: urlOf(l),
      areaServed: l.city,
      seller: { '@type': 'Organization', name: 'طوموبيلات الجهة' }
    }
  };
  if (has(l.price)) ld.offers.price = l.price;
  if (has(l.km)) ld.mileageFromOdometer = { '@type': 'QuantitativeValue', value: l.km, unitCode: 'KMT' };
  if (has(l.fuel)) ld.fuelType = l.fuel;
  if (has(l.gear)) ld.vehicleTransmission = l.gear;
  if (has(l.body)) ld.bodyType = bodyLabel(l.body);

  const body = head(title, desc, urlOf(l), '<script type="application/ld+json">' + JSON.stringify(ld, (k, v) => v === undefined ? undefined : v) + '</script>\n') + `
  <nav class="crumbs" style="font-size:12.5px;color:#A79E8A;margin:0 0 10px"><a href="../../index.html">الرئيسية</a> · <a href="../../cars/">كل الطوموبيلات</a> · <span>${esc(l.brand + ' ' + l.model)}</span></nav>
  <div class="det-media"><img src="../../${esc(String(l.photo).replace(/^\.?\//, ''))}" alt="${esc(nm(l) + ' ف' + l.city)}" width="800" height="520"></div>
  <div class="det-card" style="margin-top:12px">
    <div style="font-size:12.5px;color:#A79E8A">${esc(l.brand)}${bodyLabel(l.body) ? ' · ' + esc(bodyLabel(l.body)) : ''}</div>
    <h1 style="font-size:23px;margin:2px 0 0">${esc(nm(l))}</h1>
    <div class="det-price-row"><div class="det-price">${priceHTML(l)}</div><button class="fav-btn fav-inline" type="button" data-fav="${l.id}" aria-pressed="false" aria-label="حفظ الطوموبيلة">&#9825;</button></div>
    ${l.sold ? '<div class="det-sold">مباع · هاد الطوموبيلة تباعت</div>' : ''}
    <div class="det-grid">
      <div><b>العام</b>${l.year ? esc(l.year) : 'غير مذكور'}</div>
      <div><b>الكيلومتراج</b>${has(l.km) ? fmt(l.km) + ' كم' : 'غير مذكور'}</div>
      <div><b>الوقود</b>${has(l.fuel) ? esc(l.fuel) : 'غير مذكور'}</div>
      <div><b>البواط</b>${has(l.gear) ? esc(l.gear) : 'غير مذكور'}</div>
      <div><b>المدينة</b>${esc(l.city)}</div>
      <div><b>المصدر</b>${esc(l.source || 'Facebook Marketplace')}${l.adUrl ? '<br><a class="src-link" href="' + esc(l.adUrl) + '" target="_blank" rel="noopener noreferrer">رابط الإعلان</a>' : ''}</div>
    </div>
  </div>
  <p class="warn-line">لا تخلص عربون قبل ما تشوف الطوموبيل وتدير الفحص عند ميكانيسيان</p>
  <div class="det-card" style="margin-top:12px"><h3 style="font-size:16px;margin-bottom:6px">الوصف</h3>
    <p style="margin:0;font-size:14px;color:#C4BAA4">${esc(l.desc)}</p>
    <div class="spec-row" style="margin-top:10px"><span class="spec">${esc(l.city)}</span>${has(l.posted) ? '<span class="spec alt">' + esc(l.posted) + '</span>' : ''}</div></div>
  <div class="det-card" style="margin-top:12px"><div class="seller"><div class="seller-av">${esc(l.brand.charAt(0))}</div>
    <div><b style="font-size:14.5px">بايع خاص</b><div style="font-size:12.5px;color:#A79E8A">${esc(l.city)}</div></div></div>
    <p style="font-size:12.5px;color:#A79E8A;margin:10px 0 0">صيفط لينا واتساب على «طوموبيلات الجهة» ونتا عارف الثمن والتفاصيل، وحنا كنوصلوك مع مول الطوموبيلة. تأكد من الثمن والكيلومتراج قبل الشرا.</p></div>
  <div class="tips" style="margin-top:12px"><h3>نصائح قبل ما تشري</h3><ul style="margin:6px 0 0;padding-inline-start:18px">
    <li>شوف الكارت غريز والكيلومتراج بعينيك.</li><li>دير الفحص فميكانيسيان اللي كتختار.</li><li>ما تخلصش شي درهم قبل العقد والتوقيع.</li></ul></div>
  <div class="car-tools">
    <a class="tool-btn" href="../../cars/">شوف طوموبيلات أخرى</a>
    <a class="tool-btn sold" target="_blank" rel="noopener" href="${waSold(l)}">تباع / حيّد الإعلان</a>
  </div>
  <div class="sec" style="padding-bottom:0"><div class="sec-head"><h2 style="font-size:18px">إعلانات مشابهة</h2><a class="more" href="../../cars/">شوف كاملين</a></div>
    <div class="list">${others.map(card).join('')}</div></div>
</main>

<div class="sticky-cta"><div class="wrap">
  ${l.sold ? '<span class="btn btn-primary is-sold" style="display:block;text-align:center">هاد الطوموبيلة تباعت</span>'
           : '<a class="btn btn-primary" href="' + wa(l) + '" target="_blank" rel="noopener">واتساب طوموبيلات الجهة</a>'}
</div></div>
` + foot;
  return body;
}

/* ---- legacy ids: old /car/101..112 links redirect to the renumbered pages ---- */
const LEGACY = { 101: 1, 103: 3, 104: 4, 105: 5, 106: 6, 107: 7, 108: 8, 109: 9, 110: 10, 111: 11, 112: 12 };

/* ---- write car pages ---- */
let n = 0;
for (const l of L) {
  const dir = path.join(ROOT, 'car', String(l.id));
  fs.mkdirSync(dir, { recursive: true });
  const pool = L.filter(x => x.id !== l.id)
    .sort((a, b) => ((b.brand === l.brand) - (a.brand === l.brand)) || ((b.body === l.body) - (a.body === l.body)) || (b.id - a.id));
  const seen = new Set([nm(l)]);
  const others = pool.filter(x => {
    const k = nm(x);
    if (seen.has(k)) return false;
    seen.add(k); return true;
  }).slice(0, 4);
  fs.writeFileSync(path.join(dir, 'index.html'), carPage(l, others), 'utf8');
  n++;
}

/* ---- legacy redirect stubs ---- */
for (const [oldId, newId] of Object.entries(LEGACY)) {
  const dir = path.join(ROOT, 'car', String(oldId));
  fs.mkdirSync(dir, { recursive: true });
  const to = ORIGIN + '/car/' + newId + '/';
  fs.writeFileSync(path.join(dir, 'index.html'), `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="robots" content="noindex, follow">
<link rel="canonical" href="${to}">
<meta http-equiv="refresh" content="0; url=/car/${newId}/">
<title>هاد الإعلان تحول — طوموبيلات الجهة</title>
</head>
<body style="font-family:Tajawal,sans-serif;background:#0d1a13;color:#F3EADA;text-align:center;padding:40px 20px">
<p>هاد الإعلان تحول لبلاصة أخرى.</p>
<p><a style="color:#E3A93C;font-weight:700" href="/car/${newId}/">شوف الطوموبيلة</a></p>
<script>location.replace('/car/${newId}/');</script>
</body>
</html>
`, 'utf8');
}

/* ---- static all-cars index ---- */
const carsDir = path.join(ROOT, 'cars');
fs.mkdirSync(carsDir, { recursive: true });
const sorted = L.slice().sort((a, b) => (a.sold ? 1 : 0) - (b.sold ? 1 : 0) || b.id - a.id);
const carsTitle = 'كل الطوموبيلات فجهة بني ملال خنيفرة — طوموبيلات الجهة';
const carsDesc = sorted.length + ' إعلان طوموبيلة مستعملة فجهة بني ملال خنيفرة: بالثمن والكيلومتراج والمدينة، وتواصل مباشر مع البايع.';
fs.writeFileSync(path.join(carsDir, 'index.html'),
  head(carsTitle, carsDesc, ORIGIN + '/cars/') + `
  <h1 style="font-size:24px;margin:6px 0 4px">كل الطوموبيلات</h1>
  <p style="font-size:13.5px;color:#A79E8A;margin:0 0 14px">${sorted.length} إعلان · محدّث ${TODAY}</p>
  <div class="list">${sorted.map(card).join('')}</div>
</main>
` + foot, 'utf8');

/* ---- sitemap ---- */
const pages = [['', '1.0', 'daily'], ['cars/', '0.9', 'daily'], ['results.html', '0.8', 'daily'],
  ['guide.html', '0.7', 'monthly'], ['faq.html', '0.6', 'monthly'], ['wanted.html', '0.6', 'weekly'], ['how.html', '0.5', 'monthly']];
let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n';
for (const [p, pr, fr] of pages) xml += `  <url>\n    <loc>${ORIGIN}/${p}</loc>\n    <lastmod>${TODAY}</lastmod>\n    <changefreq>${fr}</changefreq>\n    <priority>${pr}</priority>\n  </url>\n`;
for (const l of L) xml += `  <url>\n    <loc>${urlOf(l)}</loc>\n    <lastmod>${TODAY}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.8</priority>\n  </url>\n`;
xml += '</urlset>\n';
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), xml, 'utf8');

console.log('car pages:', n, '| cars index: 1 | sitemap urls:', pages.length + L.length);

(function(){

  /* ---------- favourites (localStorage, no account) ---------- */
  var FAV_KEY = 'tomobilat_jiha_favs';
  var OLD_FAV_KEY = 'tj_favs';
  var savedFavs = new Set((function(){
    try{
      var raw = localStorage.getItem(FAV_KEY);
      if (raw === null){
        var old = localStorage.getItem(OLD_FAV_KEY);
        if (old !== null){ localStorage.setItem(FAV_KEY, old); raw = old; }
      }
      var a = JSON.parse(raw || '[]');
      return Array.isArray(a) ? a.map(String) : [];
    }catch(e){ return []; }
  })());
  function saveFavs(){
    try{ localStorage.setItem(FAV_KEY, JSON.stringify(Array.from(savedFavs))); }catch(e){}
    updateFavCount();
  }
  function isFav(id){ return savedFavs.has(String(id)); }
  function setFav(id, on){
    id = String(id);
    if (on) savedFavs.add(id); else savedFavs.delete(id);
    saveFavs(); syncFavButtons(id, on);
  }
  function updateFavCount(){
    var n = savedFavs.size, el = document.getElementById('favCount');
    if (el){ el.textContent = n; el.hidden = n === 0; }
  }
  function favBtn(id, inline){
    var on = isFav(id);
    return '<button class="fav-btn' + (inline ? ' fav-inline' : '') + (on ? ' on' : '') + '" type="button" data-fav="' + id +
      '" aria-pressed="' + (on ? 'true' : 'false') + '" aria-label="حفظ الطوموبيلة">' + (on ? '\u2665' : '\u2661') + '</button>';
  }
  function syncFavButtons(id, on){
    var all = document.querySelectorAll('.fav-btn[data-fav="' + id + '"]');
    for (var i = 0; i < all.length; i++){
      all[i].classList.toggle('on', on);
      all[i].setAttribute('aria-pressed', on ? 'true' : 'false');
      all[i].textContent = on ? '\u2665' : '\u2661';
    }
  }
  function injectFavLink(){
    var act = document.querySelector('.head-actions');
    if (!act || document.getElementById('favLink')) return;
    var a = document.createElement('a');
    a.id = 'favLink'; a.className = 'fav-link'; a.href = 'favorites.html';
    a.setAttribute('aria-label', 'المحفوظات');
    a.innerHTML = '\u2661<span class="fav-count" id="favCount" hidden>0</span>';
    act.insertBefore(a, act.firstChild);
    updateFavCount();
  }
  document.addEventListener('click', function(e){
    var t = e.target, b = t && t.closest ? t.closest('.fav-btn') : null;
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    var id = b.getAttribute('data-fav');
    setFav(id, !isFav(id));
    if (document.getElementById('favList')) renderFavs();
  });
  injectFavLink();

  var D = window.DATA;
  var NA = 'غير مذكور';
  var BRAND_LOGOS = {"داسيا": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M0 8.646v2.23h8.252v2.248H0v2.23h9.112a.62.62 0 00.489-.201L12 12.819l2.399 2.334a.62.62 0 00.49.201H24v-2.23h-8.252v-2.248H24v-2.23h-9.112a.62.62 0 00-.489.201L12 11.181 9.601 8.847a.62.62 0 00-.49-.201Z\"/></svg>", "رونو": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M17.463 11.99l-4.097-7.692-.924 1.707 3.213 5.985-5.483 10.283L4.69 11.99 11.096 0H9.27L2.882 11.99 9.269 24h1.807zm3.655 0L14.711 0h-1.807L6.517 11.99l4.117 7.712.904-1.707-3.193-6.005 5.463-10.263L19.29 11.99 12.904 24h1.807Z\"/></svg>", "فولكسفاغن": "<svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M12 0C5.36 0 0 5.36 0 12S5.36 24 12 24 24 18.64 24 12 18.64 0 12 0M12 1.41C13.2 1.41 14.36 1.63 15.43 2L12.13 9.13C12.09 9.17 12.09 9.26 12 9.26S11.91 9.17 11.87 9.13L8.57 2C9.64 1.63 10.8 1.42 12 1.42M6.9 2.74L10.72 10.97C10.8 11.14 10.89 11.19 11 11.19H13C13.12 11.19 13.2 11.14 13.29 10.97L17.06 2.74C18.64 3.64 20 4.93 20.96 6.47L15.6 16.84C15.56 16.93 15.5 16.97 15.47 16.97C15.39 16.97 15.39 16.89 15.34 16.84L13.29 12.3C13.2 12.13 13.12 12.09 13 12.09H11C10.89 12.09 10.8 12.13 10.71 12.3L8.66 16.84C8.61 16.89 8.62 16.97 8.53 16.97C8.44 16.97 8.44 16.89 8.4 16.84L3 6.47C3.94 4.93 5.32 3.64 6.9 2.74M2.06 8.53L8.23 20.53C8.31 20.7 8.4 20.83 8.62 20.83C8.83 20.83 8.91 20.7 9 20.53L11.87 14.14C11.91 14.06 11.96 14 12 14C12.09 14 12.09 14.1 12.13 14.14L15.04 20.53C15.13 20.7 15.21 20.83 15.43 20.83C15.64 20.83 15.73 20.7 15.81 20.53L22 8.53C22.37 9.6 22.59 10.76 22.59 12C22.54 17.79 17.79 22.59 12 22.59C6.21 22.59 1.46 17.79 1.46 12C1.46 10.8 1.67 9.65 2.06 8.53Z\"/></svg>"};
  var fmt = function(n){ return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, "."); };
  var has = function(v){ return v !== null && v !== undefined && v !== ''; };
  var uniq = function(a){ return a.filter(function(v,i){ return a.indexOf(v) === i; }); };
  var soldLast = function(a){ return a.slice().sort(function(x,y){ return (x.sold?1:0)-(y.sold?1:0); }); };
  var specCount = function(l){ return [l.year,l.km,l.fuel,l.gear].filter(has).length; };
  var bodyLabel = function(k){ var b = D.bodies.filter(function(x){return x.key===k;})[0]; return b?b.label:''; };
  var citySvg = '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8"><path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11z"/><circle cx="12" cy="10" r="2.4"/></svg>';
  var plural = function(n){ return n === 1 ? '1 إعلان' : (n === 2 ? 'إعلانين' : n + ' إعلانات'); };
  var countBy = function(key){
    var m = {};
    D.listings.forEach(function(l){ if (has(l[key])) m[l[key]] = (m[l[key]] || 0) + 1; });
    return m;
  };
  var sortedKeys = function(m){ return Object.keys(m).sort(function(a,b){ return m[b] - m[a]; }); };

  function priceHTML(l){
    if (has(l.price)) return '<span class="num">' + fmt(l.price) + '</span> <small>درهم</small>';
    return '<span class="neg">' + (l.priceText || 'الثمن بالتفاوض') + '</span>';
  }
  function spec(v, alt){
    return '<span class="spec' + (alt ? ' alt' : '') + (has(v) ? '' : ' na') + '">' + (has(v) ? v : NA) + '</span>';
  }
  function specs(l, alt){
    return '<div class="spec-row">' +
      spec(l.year) +
      spec(has(l.km) ? fmt(l.km) + ' كم' : null, alt) +
      spec(l.fuel) +
      spec(l.gear, alt) +
    '</div>';
  }
  function metaLine(l){
    return [bodyLabel(l.body), l.city, l.posted].filter(has).join(' · ');
  }
  function waLink(l){
    return 'https://wa.me/' + D.phone + '?text=' + encodeURIComponent('السلام عليكم، شفت إعلان ' + l.brand + ' ' + l.model + ' ' + l.year + ' فـ موقع طوموبيلات الجهة، بغيت نعرف التفاصيل.');
  }
  function waBtn(l, cls){
    return '<a class="wa-btn' + (cls ? ' ' + cls : '') + '" href="' + waLink(l) + '" target="_blank" rel="noopener">واتساب طوموبيلات الجهة</a>';
  }
  function specList(l){
    var items = [];
    if (l.year) items.push(String(l.year));
    if (has(l.km)) items.push(fmt(l.km) + ' كم');
    if (l.fuel) items.push(l.fuel);
    if (l.gear) items.push(l.gear);
    if (!items.length) items.push('غير مذكور');
    return '<ul class="car-specs">' + items.map(function(t){ return '<li class="spec">' + t + '</li>'; }).join('') + '</ul>';
  }
  function rowHTML(l){
    var href = 'car.html?id=' + l.id;
    return '<article class="car-card' + (l.sold ? ' is-sold' : '') + '" data-id="' + l.id + '">' +
      '<div class="car-media">' +
        '<a class="car-media-link" href="' + href + '" tabindex="-1" aria-hidden="true"><img src="' + l.photo + '" alt="' + l.brand + ' ' + l.model + '" loading="lazy"></a>' +
        (has(l.city) ? '<span class="car-city">' + citySvg + l.city + '</span>' : '') +
        (l.sold ? '<span class="sold-badge">مباع</span>' : '') +
        favBtn(l.id) +
      '</div>' +
      '<div class="car-body">' +
        '<div class="car-top">' +
          '<h3 class="car-title"><a href="' + href + '">' + l.brand + ' ' + l.model + ' ' + l.year + '</a></h3>' +
          '<span class="car-price">' + priceHTML(l) + '</span>' +
        '</div>' +
        specList(l) +
        '<div class="car-actions">' + (l.sold ? '<span class="car-sold">تباعت</span>' : waBtn(l)) +
          '<a class="car-more" href="' + href + '">التفاصيل</a></div>' +
      '</div></article>';
  }
  function featHTML(l){
    return '<div class="feat">' +
      '<div class="feat-media"><img src="' + l.photo + '" alt="' + l.brand + ' ' + l.model + '">' +
        '<span class="ribbon">★ مختارة هاد الأسبوع</span></div>' +
      '<div class="feat-body">' +
        '<h3><a class="row-hit" href="car.html?id=' + l.id + '">' + l.brand + ' ' + l.model + ' ' + l.year + '</a></h3>' +
        '<div class="feat-price">' + priceHTML(l) + '</div>' +
        specs(l) +
        '<p style="font-size:13px;color:#C4BAA4;margin:10px 0 0">' + l.desc.slice(0, 96) + '…</p>' +
        '<div class="feat-foot"><span class="city-line">' + citySvg + l.city + (has(l.posted) ? ' · ' + l.posted : '') + '</span>' +
          '<a class="btn btn-gold wa-btn-main" href="' + waLink(l) + '" target="_blank" rel="noopener">واتساب طوموبيلات الجهة</a></div>' +
      '</div></div>';
  }

  /* ---------- home ---------- */
  var feat = document.getElementById('featured');
  if (feat){
    var f = D.listings.filter(function(l){return l.featured;})[0] || D.listings[0];
    feat.innerHTML = featHTML(f);
    document.getElementById('homeList').innerHTML = soldLast(D.listings.filter(function(l){return l.id!==f.id;})).slice(0,6).map(rowHTML).join('');

    var wp = document.getElementById('weeklyPicks');
    if (wp){
      var hand = (D.weeklyPicks || []).map(function(id){ return D.listings.filter(function(x){ return x.id === id; })[0]; }).filter(Boolean).filter(function(x){ return !x.sold; });
      var picks = hand.length ? hand.slice(0,5) : D.listings.filter(function(l){
        return !l.sold && l.photo && has(l.price) && l.price <= 90000 && specCount(l) >= 3;
      }).sort(function(a,b){ return specCount(b) - specCount(a) || b.price - a.price; }).slice(0,5);
      var sec = wp.closest('.sec');
      if (picks.length >= 3){
        wp.innerHTML = picks.map(rowHTML).join('');
      } else if (sec){
        sec.hidden = true;
      }
    }

    var ccount = countBy('city');
    var cities = sortedKeys(ccount);

    var bs = document.getElementById('brandStrip');
    if (bs){
      var bcount = countBy('brand');
      bs.innerHTML = sortedKeys(bcount).map(function(b){
        var logo = BRAND_LOGOS[b] || '<b class="ini">' + b.charAt(0) + '</b>';
        return '<a class="story" href="results.html?q=' + encodeURIComponent(b) + '">' +
          '<span class="story-ring"><span class="story-in">' + logo + '</span></span>' +
          '<b>' + b + '</b></a>';
      }).join('');
    }
    var ss = document.getElementById('stylesStrip');
    if (ss) ss.innerHTML = D.bodies.map(function(b){
      return '<a class="style-pill" href="results.html?body=' + b.key + '"><div class="ring"><img src="' + b.img + '" alt="' + b.label + '"></div>' + b.label + '</a>';
    }).join('');
    var bp = document.getElementById('brandsStrip');
    if (bp){
      var bc = countBy('brand');
      bp.innerHTML = sortedKeys(bc).map(function(b){
        return '<a class="brand-pill" href="results.html?q=' + encodeURIComponent(b) + '"><b>' + b + '</b></a>';
      }).join('');
    }
    var cs = document.getElementById('citiesStrip');
    if (cs) cs.innerHTML = cities.map(function(c){
      return '<a href="results.html?city=' + encodeURIComponent(c) + '">' + c + '</a>';
    }).join('');
    var fc = document.getElementById('footCities');
    if (fc) fc.innerHTML = cities.map(function(c){
      return '<a href="results.html?city=' + encodeURIComponent(c) + '">' + c + '</a>';
    }).join('');
  }

  /* ---------- results ---------- */
  var resList = document.getElementById('resultsList');
  if (resList){
    var qs = new URLSearchParams(location.search);
    var state = {
      q: qs.get('q') || '', brand: qs.get('brand') || '', fuel: qs.get('fuel') || '',
      gear: qs.get('gear') || '', city: qs.get('city') || '', body: qs.get('body') || '',
      max: qs.get('max') || '', min: qs.get('min') || '', year: qs.get('year') || '',
      sort: qs.get('sort') || 'new'
    };
    var el = function(id){ return document.getElementById(id); };
    if (el('qInput')) el('qInput').value = state.q;

    function match(l){
      var q = state.q.trim();
      if (q && (l.brand + ' ' + l.model + ' ' + l.year + ' ' + l.city + ' ' + bodyLabel(l.body) + ' ' + [l.fuel, l.gear].filter(has).join(' ')).indexOf(q) === -1) return false;
      if (state.brand && l.brand !== state.brand) return false;
      if (state.fuel && l.fuel !== state.fuel) return false;
      if (state.gear && l.gear !== state.gear) return false;
      if (state.city && l.city !== state.city) return false;
      if (state.body && l.body !== state.body) return false;
      if (state.year && !(l.year >= +state.year)) return false;
      if (state.min || state.max){
        if (!has(l.price)) return false;
        if (state.min && l.price < +state.min) return false;
        if (state.max && l.price > +state.max) return false;
      }
      return true;
    }
    function sortList(a){
      var byNum = function(x, y, dir){
        if (!has(x) && !has(y)) return 0;
        if (!has(x)) return 1;
        if (!has(y)) return -1;
        return dir * (x - y);
      };
      if (state.sort === 'price-asc') return a.sort(function(x,y){ return byNum(x.price, y.price, 1); });
      if (state.sort === 'price-desc') return a.sort(function(x,y){ return byNum(x.price, y.price, -1); });
      if (state.sort === 'km') return a.sort(function(x,y){ return byNum(x.km, y.km, 1); });
      return a.sort(function(x,y){ return x.id - y.id; });
    }
    function draw(){
      var out = sortList(D.listings.filter(match));
      el('resultCount').innerHTML = '<b>الطوموبيلات المعروضة</b> <span>فجهة بني ملال خنيفرة</span>';
      resList.innerHTML = out.length ? soldLast(out).map(rowHTML).join('') : '<div class="empty">ما لقيناش طوموبيلة بهاد المواصفات. بدل شي فلتر ولا مسحهم كاملين.</div>';
    }
    function chipRow(container, values, key, prefix){
      var c = el(container);
      if (!c) return;
      c.innerHTML = values.map(function(v){
        return '<button class="chip" data-k="' + key + '" data-v="' + v + '" aria-pressed="' + (state[key] === v) + '">' + (prefix || '') + v + '</button>';
      }).join('');
    }
    var bcount = countBy('brand');
    chipRow('fBrands', sortedKeys(bcount), 'brand');
    chipRow('fFuels', uniq(D.listings.map(function(l){return l.fuel;}).filter(has)), 'fuel');
    chipRow('fGears', uniq(D.listings.map(function(l){return l.gear;}).filter(has)), 'gear');
    chipRow('fYears', uniq(D.listings.map(function(l){return String(l.year);})).sort(function(a,b){ return b - a; }), 'year', 'من ');
    var ccount = countBy('city');
    if (el('fCity')) el('fCity').innerHTML = '<option value="">كل المدن</option>' + sortedKeys(ccount).map(function(c){
      return '<option value="' + c + '"' + (state.city === c ? ' selected' : '') + '>' + c + '</option>';
    }).join('');
    if (el('fMin')) el('fMin').value = state.min;
    if (el('fMax')) el('fMax').value = state.max;
    document.querySelectorAll('.sort-chip').forEach(function(x){
      x.setAttribute('aria-pressed', String(x.dataset.sort === state.sort));
    });

    document.addEventListener('click', function(e){
      var c = e.target.closest('.chip');
      if (c){
        var k = c.dataset.k, v = c.dataset.v;
        state[k] = (state[k] === v) ? '' : v;
        document.querySelectorAll('.chip[data-k="' + k + '"]').forEach(function(x){
          x.setAttribute('aria-pressed', String(state[k] === x.dataset.v));
        });
        draw(); return;
      }
      var s = e.target.closest('.sort-chip');
      if (s){
        state.sort = s.dataset.sort;
        document.querySelectorAll('.sort-chip').forEach(function(x){ x.setAttribute('aria-pressed', String(x === s)); });
        draw(); return;
      }
      if (e.target.closest('#openFilters')){ el('sheet').classList.add('open'); el('sheetBack').classList.add('open'); }
      if (e.target.closest('#closeSheet') || e.target.closest('#sheetBack')){ el('sheet').classList.remove('open'); el('sheetBack').classList.remove('open'); }
      if (e.target.closest('#clearAll')){
        ['q','brand','fuel','gear','city','body','max','min','year'].forEach(function(k){ state[k] = ''; });
        if (el('qInput')) el('qInput').value = '';
        document.querySelectorAll('.chip').forEach(function(x){ x.setAttribute('aria-pressed','false'); });
        el('fCity').value = ''; el('fMin').value = ''; el('fMax').value = '';
        draw();
      }
    });
    if (el('qInput')) el('qInput').addEventListener('input', function(){ state.q = this.value; draw(); });
    if (el('fCity')) el('fCity').addEventListener('change', function(){ state.city = this.value; draw(); });
    ['fMin','fMax'].forEach(function(id){ if (el(id)) el(id).addEventListener('input', function(){ state[id === 'fMin' ? 'min' : 'max'] = this.value; draw(); }); });
    draw();
  }

  /* ---------- similar listings ---------- */
  function similarListings(cur, all){
    var pool = all.filter(function(x){ return x.id !== cur.id; });
    function score(x){
      var s = 0;
      if (cur.brand && x.brand === cur.brand) s += 1000;
      if (cur.price && x.price) s += Math.max(0, 500 - Math.abs(x.price - cur.price) / cur.price * 1000);
      if (cur.body && x.body === cur.body) s += 200;
      return s;
    }
    pool.sort(function(a,b){ return (score(b) - score(a)) || (b.id - a.id); });
    var seen = {}, out = [];
    seen[cur.brand + '|' + cur.model + '|' + cur.year] = 1;
    pool.forEach(function(x){
      var k = x.brand + '|' + x.model + '|' + x.year;
      if (seen[k]) return;
      seen[k] = 1;
      out.push(x);
    });
    return out.slice(0, 4);
  }

  function siteWa(text){ return 'https://wa.me/' + D.phone + '?text=' + encodeURIComponent(text); }

  /* ---------- detail ---------- */
  var det = document.getElementById('detail');
  if (det){
    var id = +(new URLSearchParams(location.search).get('id') || D.listings[0].id);
    var l = D.listings.filter(function(x){return x.id === id;})[0] || D.listings[0];
    var others = similarListings(l, D.listings);
    det.innerHTML =
      '<div class="det-media"><img id="mainPhoto" src="' + l.photo + '" alt="' + l.brand + ' ' + l.model + '"></div>' +
      '<div class="det-card" style="margin-top:12px">' +
        '<div style="font-size:12.5px;color:#A79E8A">' + l.brand + ' · ' + bodyLabel(l.body) + '</div>' +
        '<h1 style="font-size:23px;margin:2px 0 0">' + l.brand + ' ' + l.model + ' ' + l.year + '</h1>' +
        '<div class="det-price-row"><div class="det-price">' + priceHTML(l) + '</div>' + favBtn(l.id, true) + '</div>' +
        (l.sold ? '<div class="det-sold">مباع · هاد الطوموبيلة تباعت</div>' : '') +
        '<div class="det-grid">' +
          '<div><b>العام</b>' + l.year + '</div>' +
          '<div><b>الكيلومتراج</b>' + (has(l.km) ? fmt(l.km) + ' كم' : NA) + '</div>' +
          '<div><b>الوقود</b>' + (has(l.fuel) ? l.fuel : NA) + '</div>' +
          '<div><b>البواط</b>' + (has(l.gear) ? l.gear : NA) + '</div>' +
          '<div><b>المدينة</b>' + l.city + '</div>' +
          '<div><b>المصدر</b>Facebook Marketplace' + (l.adUrl ? '<br><a class="src-link" href="' + l.adUrl + '" target="_blank" rel="noopener noreferrer">رابط الإعلان</a>' : '') + '</div>' +
        '</div>' +
      '</div>' +
      '<p class="warn-line">لا تخلص عربون قبل ما تشوف الطوموبيل وتدير الفحص عند ميكانيسيان</p>' +
      '<div class="det-card" style="margin-top:12px"><h3 style="font-size:16px;margin-bottom:6px">الوصف</h3>' +
        '<p style="margin:0;font-size:14px;color:#C4BAA4">' + l.desc + '</p>' +
        '<div class="spec-row" style="margin-top:10px">' + spec(l.city) + (has(l.posted) ? spec(l.posted, true) : '') + '</div></div>' +
      '<div class="det-card" style="margin-top:12px"><div class="seller"><div class="seller-av">' + l.brand.charAt(0) + '</div>' +
        '<div><b style="font-size:14.5px">بايع خاص</b><div style="font-size:12.5px;color:#A79E8A">' + l.city + '</div></div></div>' +
        '<p style="font-size:12.5px;color:#A79E8A;margin:10px 0 0">صيفط لينا واتساب على «طوموبيلات الجهة» ونتا عارف الثمن والتفاصيل، وحنا كنوصلوك مع مول الطوموبيلة. تأكد من الثمن والكيلومتراج قبل الشرا.</p></div>' +
      '<div class="tips" style="margin-top:12px"><h3>نصائح قبل ما تشري</h3><ul style="margin:6px 0 0;padding-inline-start:18px">' +
        '<li>شوف الكارت غريز والكيلومتراج بعينيك.</li><li>دير الفحص فميكانيسيان اللي كتختار.</li><li>ما تخلصش شي درهم قبل العقد والتوقيع.</li></ul></div>' +
      '<div class="car-tools">' +
        '<button class="tool-btn" type="button" id="shareBtn">مشاركة الإعلان</button>' +
        '<a class="tool-btn sold" id="soldBtn" target="_blank" rel="noopener" href="' +
          siteWa('السلام عليكم، بخصوص الطوموبيلة ' + l.brand + ' ' + l.model + ' ' + l.year + ' (رقم ' + l.id + ') فالموقع: تباعت. عافاك حيّد الإعلان.') + '">تباع / حيّد الإعلان</a>' +
      '</div>' +
      '<div class="share-fb" id="shareFallback" hidden>' +
        '<input id="shareUrl" readonly value="' + (location.origin + location.pathname + '?id=' + l.id) + '">' +
        '<div class="share-fb-row"><button class="tool-btn" type="button" id="copyBtn">نسخ الرابط</button>' +
        '<a class="tool-btn" id="shareWaLink" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(l.brand + ' ' + l.model + ' ' + l.year + ' — ' + (location.origin + location.pathname + '?id=' + l.id)) + '">صيفط فواتساب</a></div>' +
      '</div>' +
      '<div class="faq-mini">' +
        '<div class="faq-head"><h3>أسئلة كيتسولها المشترين</h3><a href="faq.html">كامل الأسئلة</a></div>' +
        '<div class="fq"><b>واش الموطور مبدل؟</b><span>قارن رقم الموطور مع البطاقة الرمادية، وطلب من البايع الوثائق. الفحص عند ميكانيسيان كيبان فيه.</span></div>' +
        '<div class="fq"><b>واش كاينة صباغة؟</b><span>شوف الفرق فاللون بين الأبواب والرفراف تحت الضو، وحس بالمغناطيس على الجسم.</span></div>' +
        '<div class="fq"><b>شحال الضريبة؟</b><span>الضريبة كتحسب على القوة الجبائية فالبطاقة الرمادية. رسوم نقل الملكية والخطوات فدليل المشتري.</span></div>' +
      '</div>' +
      '<div class="sec" style="padding-bottom:0"><div class="sec-head"><h2 style="font-size:18px">إعلانات مشابهة</h2><a class="more" href="results.html">شوف كاملين</a></div>' +
        '<div class="list">' + others.map(rowHTML).join('') + '</div></div>';
    var wa = document.getElementById('ctaWa');
    if (wa){
      if (l.sold){ wa.removeAttribute('href'); wa.classList.add('is-sold'); wa.textContent = 'هاد الطوموبيلة تباعت'; }
      else wa.href = waLink(l);
    }
    document.title = l.brand + ' ' + l.model + ' ' + l.year + ' — طوموبيلات الجهة';

    var sb = document.getElementById('shareBtn');
    if (sb) sb.addEventListener('click', function(){
      var url = location.origin + location.pathname + '?id=' + l.id;
      var title = l.brand + ' ' + l.model + ' ' + l.year + ' — طوموبيلات الجهة';
      if (navigator.share){
        navigator.share({title: title, text: title, url: url}).catch(function(){});
        return;
      }
      var fb = document.getElementById('shareFallback');
      if (fb) fb.hidden = false;
      if (navigator.clipboard && navigator.clipboard.writeText){
        navigator.clipboard.writeText(url).then(function(){
          var cb = document.getElementById('copyBtn');
          if (cb) cb.textContent = 'تنسخ الرابط';
        }).catch(function(){});
      }
    });
    var cb2 = document.getElementById('copyBtn');
    if (cb2) cb2.addEventListener('click', function(){
      var inp = document.getElementById('shareUrl');
      if (!inp) return;
      inp.select(); inp.setSelectionRange(0, 99999);
      try{ document.execCommand('copy'); }catch(e){}
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(inp.value).catch(function(){});
      cb2.textContent = 'تنسخ الرابط';
    });
  }

  /* ---------- favourites page ---------- */
  function favShareBlock(ids){
    var url = location.origin + location.pathname + '?ids=' + ids.join(',');
    var msg = 'شوف هاد الطوموبيلات من «طوموبيلات الجهة»: ' + url;
    return '<div class="fav-share">' +
      '<b>شارك اللائحة مع شي واحد</b>' +
      '<span>هاد الرابط كيوّرِي غير الطوموبيلات اللي محفظين، وما كيبدلش المحفوظات ديال اللي كيحلو.</span>' +
      '<input id="favShareUrl" readonly value="' + url + '">' +
      '<div class="fav-share-row">' +
        '<button class="tool-btn" type="button" id="favCopy">نسخ الرابط</button>' +
        '<a class="tool-btn" id="favWaShare" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(msg) + '">صيفط فواتساب</a>' +
      '</div></div>';
  }
  function renderFavs(){
    var box = document.getElementById('favList');
    if (!box) return;
    var shared = new URLSearchParams(location.search).get('ids');
    var sharedIds = shared ? shared.split(',').map(function(x){ return x.trim(); }).filter(Boolean) : null;
    var ids = sharedIds || Array.from(savedFavs).map(String);
    var cars = ids.map(function(id){
      return D.listings.filter(function(x){ return String(x.id) === id; })[0];
    }).filter(Boolean);
    if (!sharedIds) cars = cars.reverse();
    var head = sharedIds
      ? '<div class="want-note shared-note"><b>لائحة مشتركة</b><span>هاد اللائحة صيفطها ليك شي واحد، ماشي المحفوظات ديالك. إلا حفظت شي طوموبيلة من هنا، كتزيد غير عندك.</span><a class="btn btn-gold" href="favorites.html">شوف المحفوظات ديالي</a></div>'
      : (cars.length ? favShareBlock(cars.map(function(c){ return c.id; })) : '');
    box.innerHTML = head + (cars.length
      ? cars.map(rowHTML).join('')
      : '<div class="fav-empty"><b>' + (sharedIds ? 'هاد اللائحة خاوية ولا فيها إعلانات تحيدو.' : 'ما عندك حتى طوموبيلة محفوظة.') + '</b>' +
        '<span>دوس على القلب اللي فوق التصويرة ف أي إعلان، وغادي تلقاها هنا حتى من بعد ما تسد السيت.</span>' +
        '<a class="btn btn-gold" href="results.html">شوف الإعلانات</a></div>');
    var cp = document.getElementById('favCopy');
    if (cp) cp.addEventListener('click', function(){
      var inp = document.getElementById('favShareUrl');
      if (!inp) return;
      inp.select(); inp.setSelectionRange(0, 99999);
      try{ document.execCommand('copy'); }catch(e){}
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(inp.value).catch(function(){});
      cp.textContent = 'تنسخ الرابط';
    });
  }
  renderFavs();

  /* ---------- phone: tap opens a call / WhatsApp chooser ---------- */
  var phoneSheetEl = null, phoneTrigger = null;
  function buildPhoneSheet(){
    if (phoneSheetEl) return phoneSheetEl;
    var num = (window.D && D.phone) ? D.phone : '212663002764';
    var pretty = (window.D && D.phonePretty) ? D.phonePretty : '0663 002 764';
    var waText = 'سلام، بغيت نسول على طوموبيلة ف«طوموبيلات الجهة».';
    var el = document.createElement('div');
    el.id = 'phoneSheet';
    el.className = 'psheet';
    el.setAttribute('hidden', '');
    el.innerHTML =
      '<div class="psheet-back" data-psheet-close></div>' +
      '<div class="psheet-card" role="dialog" aria-modal="true" aria-labelledby="psheetTitle">' +
        '<div class="psheet-grip"></div>' +
        '<div class="psheet-head"><b id="psheetTitle">كيفاش تحب تتواصل؟</b><span dir="ltr">' + pretty + '</span></div>' +
        '<a class="psheet-opt" href="tel:' + num + '">' +
          '<span class="psheet-ico ico-call"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M6 3h3l2 5-2 1a12 12 0 0 0 6 6l1-2 5 2v3a2 2 0 0 1-2 2A17 17 0 0 1 4 5a2 2 0 0 1 2-2z"/></svg></span>' +
          '<span class="psheet-txt"><b>اتصال</b><em>عيّط مباشرة على طوموبيلات الجهة</em></span>' +
        '</a>' +
        '<a class="psheet-opt" href="https://wa.me/' + num + '?text=' + encodeURIComponent(waText) + '" target="_blank" rel="noopener">' +
          '<span class="psheet-ico ico-wa"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.04 2A9.9 9.9 0 0 0 3.6 17.1L2 22l5.05-1.55A9.9 9.9 0 1 0 12.04 2zm0 1.8a8.1 8.1 0 0 1 0 16.2 8 8 0 0 1-4.1-1.12l-.3-.18-3 .92.93-2.92-.19-.31A8.1 8.1 0 0 1 12.04 3.8zm-3.2 4c-.17 0-.44.06-.67.31-.23.25-.88.86-.88 2.1 0 1.23.9 2.42 1.02 2.58.13.17 1.73 2.78 4.2 3.8 2.06.85 2.48.68 2.93.64.45-.04 1.45-.6 1.65-1.17.2-.58.2-1.07.14-1.17-.06-.1-.23-.16-.48-.29-.25-.12-1.45-.72-1.68-.8-.23-.08-.4-.12-.56.13-.17.25-.65.82-.8.99-.14.17-.29.19-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.01-.39.11-.51.11-.11.25-.29.37-.44.13-.14.17-.25.25-.41.08-.17.04-.31-.02-.44-.06-.12-.56-1.35-.77-1.85-.2-.48-.4-.42-.56-.42h-.5z"/></svg></span>' +
          '<span class="psheet-txt"><b>واتساب</b><em>صيفط رسالة على واتساب</em></span>' +
        '</a>' +
        '<button class="psheet-cancel" type="button" data-psheet-close>إلغاء</button>' +
      '</div>';
    document.body.appendChild(el);
    phoneSheetEl = el;
    el.addEventListener('click', function(ev){
      if (ev.target.closest('[data-psheet-close]')) closePhoneSheet();
    });
    return el;
  }
  function openPhoneSheet(trigger){
    var el = buildPhoneSheet();
    phoneTrigger = trigger || null;
    el.removeAttribute('hidden');
    document.documentElement.classList.add('psheet-open');
    var first = el.querySelector('.psheet-opt');
    if (first) first.focus();
  }
  function closePhoneSheet(){
    if (!phoneSheetEl) return;
    phoneSheetEl.setAttribute('hidden', '');
    document.documentElement.classList.remove('psheet-open');
    if (phoneTrigger && phoneTrigger.focus) phoneTrigger.focus();
    phoneTrigger = null;
  }
  document.addEventListener('keydown', function(ev){
    if (ev.key === 'Escape' && phoneSheetEl && !phoneSheetEl.hasAttribute('hidden')) closePhoneSheet();
  });
  document.addEventListener('click', function(ev){
    var t = ev.target.closest ? ev.target.closest('a.tb-phone, a.foot-phone') : null;
    if (!t) return;
    if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button === 1) return;
    ev.preventDefault();
    openPhoneSheet(t);
  });
})();

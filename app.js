// Магазин парфюмерии. Все тексты, товары, цены и фото берутся из content.json.
// content.json меняется через админку (admin.html) прямо с телефона.
(async () => {
  const $ = s => document.querySelector(s), app = $("#app");
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem("shop_" + k)) ?? d } catch { return d } },
    set(k, v) { try { localStorage.setItem("shop_" + k, JSON.stringify(v)) } catch {} }
  };

  // ?preview — показать черновик из админки (на этом же телефоне), ещё не сохранённый на сайт
  let C = null;
  if (new URLSearchParams(location.search).has("preview")) C = store.get("draft", null);
  if (!C) {
    try { C = await (await fetch("content.json?v=" + Date.now(), { cache: "no-store" })).json() }
    catch (e) { app.innerHTML = '<p class="in" style="padding:80px 0">Не удалось загрузить content.json</p>'; return }
  }

  const FAM = Object.fromEntries(C.families.map(f => [f.id, f])), FKEYS = C.families.map(f => f.id);
  const P = C.products.filter(p => !p.hidden && FAM[p.family]);
  const PR = Object.fromEntries(C.shop.prices.map(x => [x.ml, x.price])), VOL = C.shop.prices.map(x => x.ml);
  const V10 = VOL.includes(10) ? 10 : VOL[Math.min(1, VOL.length - 1)];
  const by = id => P.find(p => p.id === id), isP = id => !!by(id);
  const FU = C.families.filter(f => P.some(p => p.family === f.id)), WH = (C.when || []).filter(w => w.items.some(isP));

  let L = store.get("lang", "ru") === "kk" ? "kk" : "ru";
  let fav = store.get("fav", []).filter(isP);
  let cart = Object.fromEntries(Object.entries(store.get("cart", {})).filter(([k, q]) => { const [id, v] = k.split("|"); return q > 0 && isP(id) && PR[v] }));
  let st = { brand: "", also: true };

  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k] ?? "");
  const tx = (k, o = {}) => { const v = C.texts[k] || {}; return esc(fill(v[L] || v.ru || "", { brand: C.brand.name, ...o })) };
  const raw = (k, o = {}) => { const v = C.texts[k] || {}; return fill(v[L] || v.ru || "", { brand: C.brand.name, ...o }) };
  const UI = {
    ru: { lg: "Стойкость", fav: "Избранное", cart: "Корзина", home: "Главная", cat: "Каталог", search: "Аромат или бренд", brand: "Все бренды", also: "Показать и похожие группы", none: "Здесь пока пусто", reset: "Открыть каталог", choose: "Выбрать", fam: "Группа", alsoS: "Также звучит", notes: "Ноты", deliv: "Доставка", added: "Добавлено в корзину", goCart: "Перейти в корзину", favA: "Добавлено в избранное", goFav: "Открыть избранное", goods: "Товары", disc: "Подарок 1 + 1", tot: "Итого", copy: "Скопировать заказ", copied: "Заказ скопирован", nf: "Ничего не нашлось. Попробуйте другое название.", rm: "Убрать", nowa: "Номер WhatsApp ещё не указан", ml: "мл",
      pcs: n => n + " " + (n % 10 == 1 && n % 100 != 11 ? "аромат" : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? "аромата" : "ароматов"), seeAll: s => "Смотреть все: " + s, from: m => "от " + m },
    kk: { lg: "Тұрақтылығы", fav: "Таңдаулы", cart: "Себет", home: "Басты бет", cat: "Каталог", search: "Иіс немесе бренд", brand: "Барлық брендтер", also: "Ұқсас топтарды да көрсету", none: "Мұнда әзірге бос", reset: "Каталогты ашу", choose: "Таңдау", fam: "Тобы", alsoS: "Қосымша реңкі", notes: "Ноталары", deliv: "Жеткізу", added: "Себетке қосылды", goCart: "Себетке өту", favA: "Таңдаулыға қосылды", goFav: "Таңдаулыны ашу", goods: "Тауарлар", disc: "1 + 1 сыйлығы", tot: "Барлығы", copy: "Тапсырысты көшіру", copied: "Тапсырыс көшірілді", nf: "Ештеңе табылмады. Басқа атауды жазып көріңіз.", rm: "Алып тастау", nowa: "WhatsApp нөмірі әлі көрсетілмеген", ml: "мл",
      pcs: n => n + " иіс", seeAll: s => "Барлығын көру: " + s, from: m => m + " бастап" }
  };
  const u = () => UI[L];
  const fName = (f, short) => esc(short ? (f["short_" + L] || f["short_ru"]) : (f[L] || f.ru));
  const fDesc = f => esc(f["desc_" + L] || f.desc_ru || "");
  const noteName = n => L === "ru" ? n : (C.notesKk?.[n] || n);
  const plain = n => Number(n).toLocaleString("ru-RU").replace(/\s/g, " ") + " ₸";
  const money = n => `<span class="num">${plain(n)}</span>`;
  const minPrice = () => Math.min(...C.shop.prices.map(x => x.price));
  const promo = () => C.shop.promo11 && VOL.includes(10);
  const waNum = () => String(C.shop.wa || C.shop.phone || "").replace(/\D/g, "");
  const wa = m => waNum() ? `https://wa.me/${waNum()}?text=${encodeURIComponent(m)}` : "#nowa";
  const famS = f => `--c:${FAM[f].color};--bg:${FAM[f].bg}`;

  // флакон-заглушка в стиле фона (чёрное стекло, золото), пока нет фото
  const bottle = (p, cls = "bt") => {
    const nm = esc((p ? p.name : "").slice(0, 22).toUpperCase()), br = esc(C.brand.name);
    return `<svg class="${cls}" viewBox="0 0 200 270" aria-hidden="true"><rect x="66" y="14" width="68" height="70" rx="9" fill="url(#gBlack)"/><rect x="66" y="14" width="68" height="30" rx="9" fill="url(#gShine)"/><rect x="70" y="82" width="60" height="12" rx="2" fill="url(#gGold)"/><rect x="40" y="92" width="120" height="168" rx="16" fill="url(#gBlack)"/><rect x="48" y="96" width="18" height="150" rx="9" fill="url(#gShine)" opacity=".7"/><text x="100" y="166" text-anchor="middle" font-family="Cormorant Garamond,Georgia,serif" font-size="${br.length > 5 ? 22 : 34}" fill="url(#gGold)" letter-spacing="1">${br}</text><text x="100" y="186" text-anchor="middle" font-family="Manrope,sans-serif" font-size="${nm.length > 14 ? 6.5 : 8}" fill="#d9b874" letter-spacing="1.5">${nm}</text><rect x="78" y="200" width="44" height="1" fill="#c9a45c"/><text x="100" y="218" text-anchor="middle" font-family="Manrope,sans-serif" font-size="6.5" fill="#c9a45c" letter-spacing="1.6">EAU DE PARFUM</text></svg>`;
  };
  // картинка флакона магазина по шаблону (например img/{family}_{vol}.webp), иначе рисованный флакон
  const bimg = (fam, vol) => C.brand.bottle ? fill(C.brand.bottle, { family: fam, vol }) : "";
  const bottleEl = (p, vol, cls = "") => bimg(p.family, vol) ? `<img class="${cls}" src="${esc(bimg(p.family, vol))}" alt="" loading="lazy">` : bottle(p, cls || "bt");
  const pic = (p, vol = 30) => p.photo
    ? `<div class="pic ph" style="${famS(p.family)}"><img class="o" src="${esc(p.photo)}" alt="${esc(p.brand + " " + p.name)}" loading="lazy"></div>`
    : `<div class="pic ${bimg(p.family, vol) ? "ph" : ""}" style="${famS(p.family)}">${bottleEl(p, vol)}</div>`;

  const heartI = '<svg viewBox="0 0 24 24"><path d="M12 20S4 15 4 9a4.2 4.2 0 0 1 8-2 4.2 4.2 0 0 1 8 2c0 6-8 11-8 11Z"/></svg>';
  const heart = id => `<button class="heart" data-fav="${id}" aria-pressed="${fav.includes(id)}" aria-label="${u().fav}">${heartI}</button>`;
  const one = (p, v) => wa([raw("hello"), `${p.brand} ${p.name}, ${v} ${u().ml}: ${plain(PR[v])}`, ...(promo() && v === 10 ? [raw("promoChat")] : [])].join("\n"));
  const buyB = (p, v) => `<a class="btn now" target="_blank" rel="noopener" href="${one(p, v)}">${tx("orderNow")}</a>`;
  const lgv = p => { let v = Math.round(+p.longevity || 80); return Math.max(5, Math.min(100, v)) };
  const lg = p => `<div class="lg" title="${u().lg}: ${lgv(p)}%"><span>${u().lg}</span><i><b style="width:${lgv(p)}%"></b></i><em>${lgv(p)}% · ${Math.round(lgv(p) / 10)} ${L === "kk" ? "сағ" : "ч"}</em></div>`;
  const card = p => `<article class="card" style="${famS(p.family)}"><a href="#${p.id}">${pic(p)}<div class="t"><div class="b">${esc(p.brand)}</div><div>${esc(p.name)}</div><div class="fm"><i class="dot"></i>${fName(FAM[p.family])}</div></div></a>${heart(p.id)}<div class="row"><span>${u().from(money(minPrice()))}</span><button class="add" data-quick="${p.id}">${u().choose}</button></div>${lg(p)}</article>`;
  const volB = (v, on) => `<button type="button" data-vol="${v}" class="${v === on ? "on" : ""}" aria-pressed="${v === on}">${v} ${u().ml}<small>${plain(PR[v])}</small></button>`;
  const order = p => (p.photo ? 0 : 1);

  function home() {
    return `<section class="stop first"><div class="in"><h1>${tx("heroTitle")}</h1><p>${tx("heroSub")}</p><div class="fams">${FU.map(f => `<a href="#${f.id}" style="--c:${f.color}"><i class="dot"></i>${fName(f, 1)}</a>`).join("")}</div></div></section>
    ${C.families.map(f => { const l = P.filter(p => p.family === f.id); if (!l.length) return ""; return `<section class="stop" style="${famS(f.id)}"><div class="in"><div class="say"><h2>${fName(f)}</h2><p>${fDesc(f)}</p><div class="mini">${[...l].sort((a, b) => order(a) - order(b)).slice(0, 4).map(p => `<a href="#${p.id}">${pic(p)}<span>${esc(p.name)}</span></a>`).join("")}</div><a class="btn" href="#${f.id}">${u().seeAll(u().pcs(l.length))}</a></div></div></section>` }).join("")}
    <div class="solid"><section class="sec in"><div class="head"><h2>${tx("onePriceTitle")}</h2><p class="mut">${tx("onePriceSub")}</p></div><div class="sizes">${VOL.map((v, i) => { const f = FAM.sweet ? "sweet" : FKEYS[0], im = bimg(f, v); return `<div>${im ? `<div class="pic ph" style="--bg:${FAM[f].bg}"><img src="${esc(im)}" alt="" loading="lazy"></div>` : `<div class="pic" style="--c:#d4ad62">${bottle(null, "bt").replace('class="bt"', `class="bt" style="width:${38 + i * 9}%"`)}</div>`}<b>${money(PR[v])}</b><span>${v} ${u().ml}</span></div>` }).join("")}</div></section>
    ${WH.length ? `<section class="in" style="padding-bottom:clamp(44px,6vw,88px)"><div class="head"><h2>${tx("whenTitle")}</h2></div><div class="when">${WH.map(w => `<div><h3>${esc(w[L] || w.ru)}</h3>${w.items.map(by).filter(Boolean).map(p => `<a href="#${p.id}">${pic(p)}<span><b>${esc(p.name)}</b><small>${esc(p.brand)}</small></span></a>`).join("")}</div>`).join("")}</div></section>` : ""}
    ${info()}</div>`;
  }
  const infoItems = () => [[raw("addressTitle"), C.shop.address?.[L] || C.shop.address?.ru || ""], ...(C.info || []).map(i => [i.h[L] || i.h.ru, i.p[L] || i.p.ru])];
  const info = () => `<section class="sec in info" id="where">${infoItems().map(([h, x]) => `<div><h3>${esc(h)}</h3><p class="mut">${esc(x)}</p></div>`).join("")}</section>`;

  function catalog(f) {
    const hit = p => !f || p.family === f || (st.also && p.also.includes(f));
    const brands = [...new Set(P.filter(hit).map(p => p.brand))].sort();
    if (st.brand && !brands.includes(st.brand)) st.brand = "";
    const list = P.filter(p => hit(p) && (!st.brand || p.brand === st.brand)).sort((a, b) => f ? (b.family === f) - (a.family === f) || order(a) - order(b) : FKEYS.indexOf(a.family) - FKEYS.indexOf(b.family) || order(a) - order(b));
    return `<section class="lead"><div class="in"><h1>${f ? fName(FAM[f]) : tx("allTitle")}</h1><p>${f ? fDesc(FAM[f]) : tx("onePriceSub")}</p></div></section>
    <div class="solid"><section class="in" style="padding-block:22px 80px"><div class="chips"><a href="#catalog" class="${f ? "" : "on"}">${tx("allTitle")}</a>${FU.map(x => `<a href="#${x.id}" class="${x.id === f ? "on" : ""}" style="--c:${x.color}"><i class="dot"></i>${fName(x, 1)}</a>`).join("")}</div>
    <div class="bar"><select id="brand" aria-label="${u().brand}"><option value="">${u().brand}</option>${brands.map(b => `<option ${b === st.brand ? "selected" : ""}>${esc(b)}</option>`).join("")}</select>${f ? `<label><input type="checkbox" id="also" ${st.also ? "checked" : ""}>${u().also}</label>` : ""}<span class="cnt mut">${u().pcs(list.length)}</span></div>
    <div class="grid">${list.map(card).join("")}</div></section></div>`;
  }

  let pv = { vol: V10 };
  function product(p) {
    const sim = P.filter(x => x !== p && x.family === p.family).sort((a, b) => b.also.filter(y => p.also.includes(y)).length - a.also.filter(y => p.also.includes(y)).length).slice(0, 4);
    const rows = [[u().lg, lg(p)], [u().fam, `<a href="#${p.family}"><u>${fName(FAM[p.family])}</u></a>`], p.also.length && [u().alsoS, p.also.filter(k => FAM[k]).map(k => fName(FAM[k]).toLowerCase()).join(", ")], p.notes.length && [u().notes, p.notes.map(n => esc(noteName(n))).join(", ")], [u().deliv, tx("deliveryShort")]].filter(Boolean);
    const d = p.desc?.[L] || p.desc?.ru;
    return `<section class="in" style="${famS(p.family)};padding-bottom:80px"><div class="crumb"><a href="#catalog">${u().cat}</a> / <a href="#${p.family}">${fName(FAM[p.family])}</a></div>
    <div class="prod"><div class="pic" style="${famS(p.family)}">${p.photo ? `<img class="o" src="${esc(p.photo)}" alt="${esc(p.brand + " " + p.name)}">` : ""}${p.photo ? "" : `<figure class="big">${bottleEl(p, pv.vol)}<figcaption>${tx("yourBottle", { vol: pv.vol })}</figcaption></figure>`}</div>
    <div class="side"><div><div class="b">${esc(p.brand)}</div><h1>${esc(p.name)}</h1></div><div class="price">${money(PR[pv.vol])}</div><div class="vols">${VOL.map(v => volB(v, pv.vol)).join("")}</div>${promo() && pv.vol === 10 ? `<p class="note">${tx("promoNote")}</p>` : ""}
    <div class="buy">${buyB(p, pv.vol)}${heart(p.id)}</div><button class="btn line" data-add="${p.id}|${pv.vol}">${tx("toCart")}</button><p class="mut sm">${tx("afterOrder")}</p>${d ? `<p class="desc">${esc(d)}</p>` : ""}<dl>${rows.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join("")}</dl></div></div>
    ${sim.length ? `<div class="head" style="margin-top:70px"><h2>${tx("similar")}</h2></div><div class="grid">${sim.map(card).join("")}</div>` : ""}</section>`;
  }

  const lines = () => Object.entries(cart).map(([k, q]) => { const [id, v] = k.split("|"), p = by(id); return { k, q, p, v: +v, price: PR[v] } });
  function totals() {
    const l = lines(), goods = l.reduce((a, x) => a + x.q * x.price, 0), n10 = l.filter(x => x.v === 10).reduce((a, x) => a + x.q, 0), off = promo() ? Math.floor(n10 / 2) * PR[10] : 0;
    return { goods, off, tot: goods - off, n10 };
  }
  const message = () => { const s = totals(); return [raw("hello"), ...lines().map((x, i) => `${i + 1}. ${x.p.brand} ${x.p.name}, ${x.v} ${u().ml} × ${x.q}: ${plain(x.price * x.q)}`), ...(s.off ? [`${u().disc}: −${plain(s.off)}`] : []), `${u().tot}: ${plain(s.tot)}`].join("\n") };
  function cartV() {
    const l = lines(), s = totals();
    if (!l.length) return `<section class="in empty"><h1>${u().cart}</h1><p class="mut">${u().none}</p><a class="btn" href="#catalog">${u().reset}</a></section>`;
    return `<section class="in" style="padding-block:38px 80px"><h1 style="margin-bottom:24px">${u().cart}</h1><div class="cart"><div>${l.map(x => `<div class="li"><a href="#${x.p.id}">${pic(x.p, x.v)}</a><div><div class="b">${esc(x.p.brand)}</div><div>${esc(x.p.name)}</div><div class="mut">${x.v} ${u().ml}</div></div><div class="qty"><button data-q="${x.k}|-1" aria-label="${u().rm}">−</button><span>${x.q}</span><button data-q="${x.k}|1">+</button></div>${money(x.price * x.q)}</div>`).join("")}
    ${promo() && s.n10 % 2 ? `<p class="note">${tx("promoMore")} <a href="#catalog"><u>${u().choose}</u></a></p>` : ""}</div>
    <div class="f"><div class="sum"><span>${u().goods}</span>${money(s.goods)}</div>${s.off ? `<div class="sum gold"><span>${u().disc}</span><span class="num">−${plain(s.off)}</span></div>` : ""}<div class="sum tot"><span>${u().tot}</span>${money(s.tot)}</div>
    <a class="btn now" target="_blank" rel="noopener" href="${wa(message())}">${tx("sendOrder")}</a><button type="button" class="btn line" id="copy">${u().copy}</button><p class="mut sm">${tx("afterOrder")}</p></div></div></section>`;
  }
  const favV = () => `<section class="in" style="padding-block:38px 80px"><h1 style="margin-bottom:24px">${u().fav}</h1>${fav.length ? `<div class="grid">${fav.map(by).filter(Boolean).map(card).join("")}</div>` : `<div class="empty"><p class="mut">${u().none}</p><a class="btn" href="#catalog">${u().reset}</a></div>`}</section>`;

  const logoHTML = () => C.brand.logo ? `<img src="${esc(C.brand.logo)}" alt="${esc(C.brand.title || C.brand.name)}">` : `<b class="wm">${esc(C.brand.name)}</b>${C.brand.sub ? `<small class="wm2">${esc(C.brand.sub)}</small>` : ""}`;
  function shell(h) {
    const n = Object.values(cart).reduce((a, b) => a + b, 0) || "", tab = ["home", "cart", "favorites"].includes(h) ? h : "catalog";
    document.documentElement.lang = L;
    $("#promo").hidden = !promo() || !raw("promo"); $("#promo").textContent = raw("promo");
    $("#logo").innerHTML = logoHTML();
    $("#nav").innerHTML = [["catalog", tx("navCatalog")], ["info", tx("navInfo")]].map(([k, x]) => `<a href="#${k}" class="${h === k ? "on" : ""}">${x}</a>`).join("");
    $("#lang").textContent = L === "ru" ? "ҚАЗ" : "РУС";
    $("#tel").textContent = C.shop.phone || ""; $("#tel").href = "tel:" + String(C.shop.phone || "").replace(/[^\d+]/g, "");
    $("#q").placeholder = u().search;
    $("#bfav b").textContent = fav.length || ""; $("#bcart b").textContent = n;
    const I = { home: '<path d="M4 11 12 4l8 7v9H4z"/>', catalog: '<path d="M4 6h16M4 12h16M4 18h10"/>', favorites: '<path d="M12 20S4 15 4 9a4.2 4.2 0 0 1 8-2 4.2 4.2 0 0 1 8 2c0 6-8 11-8 11Z"/>', cart: '<path d="M5 8h14l1 12H4L5 8Zm4 0a3 3 0 0 1 6 0"/>' };
    $("#tabs").innerHTML = [["home", u().home], ["catalog", u().cat], ["favorites", u().fav, fav.length || ""], ["cart", u().cart, n]].map(([k, x, b]) => `<a href="#${k}" class="${k === tab ? "on" : ""}"><svg viewBox="0 0 24 24">${I[k]}</svg>${x}<b>${b ?? ""}</b></a>`).join("");
    const ph = C.shop.phone ? `<b><a href="tel:${esc(C.shop.phone.replace(/[^\d+]/g, ""))}">${esc(C.shop.phone)}</a></b>` : "";
    $("#foot").innerHTML = `<div class="in"><a href="#home" class="flogo">${logoHTML()}</a><div><div>${C.shop.phone ? `<b>${esc(C.shop.phone)}</b>` : ""}${waNum() ? `<a target="_blank" rel="noopener" href="${wa("")}"><u>WhatsApp</u></a>` : ""}</div></div><div><div><span>${esc(C.shop.address?.[L] || C.shop.address?.ru || "")}</span><span>${u().deliv}: ${tx("deliveryShort").toLowerCase().replace("казахстан", "Казахстан").replace("қазақстан", "Қазақстан")}</span></div></div><small>${tx("legal")}</small></div>`;
  }

  // фон: картинка из админки + 3D-анимация флаконов (кадры одного проезда камеры).
  // Кадр 0 — общий план; каждые step кадров остановка у следующей группы запаха.
  const bgimg = $("#bgimg"); bgimg.src = C.background || "img/bg.jpg";
  const still = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const SC = C.scene || {};
  const scene = (() => {
    const cv = $("#seq"), g = cv.getContext("2d"), N = SC.frames || 99, S = SC.step || 14, on = SC.on && SC.url;
    let im = [], set = "", cur = 0, to = 0, raf = 0, t0 = 0, mode = 0;
    if (!on) { cv.remove(); return { scroll() {}, route() {} } }
    const ok = i => im[i]?.complete && im[i].naturalWidth;
    const near = i => { for (let d = 0; d < N; d++) { if (ok(i - d)) return i - d; if (ok(i + d)) return i + d } return -1 };
    const get = i => im[i] ? Promise.resolve() : new Promise(r => { const x = im[i] = new Image; x.onload = () => { if (Math.abs(i - cur) < S) draw(); r() }; x.onerror = () => { if (i === 0) document.documentElement.classList.add("noscene"); r() }; x.src = fill(SC.url, { set, n: String(i).padStart(3, "0") }) });
    async function load() {
      const me = set; await get(Math.round(to / S) * S);
      await Promise.all([...Array(Math.ceil(N / S)).keys()].map(k => get(k * S)));
      if (still) return;
      for (const st of [7, 2, 1]) for (let i = 0; i < N; i += st * 4) { if (me !== set) return; await Promise.all([0, 1, 2, 3].map(k => i + k * st).filter(x => x < N).map(get)) }
    }

    // ---- собственная анимация: стеклянные флаконы проезжают мимо камеры, цвет меняется по группам запаха. Нужна только эта страница, без чужих файлов.
    const own = SC.mode !== "seq", fcol = k => k === 0 ? "#d3a353" : (FAM[FKEYS[k - 1]]?.color || "#d3a353");
    const hex = c => { const n = parseInt(c.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255] };
    const rgba = (c, a, m = 1) => { const [r, g, b] = hex(c); return `rgba(${Math.round(r * m)},${Math.round(g * m)},${Math.round(b * m)},${a})` };
    const LAY = [[-.42, 1, .8, "rect"], [-.1, 1.25, 1.1, "round"], [.2, .95, 1.5, "sphere"], [.5, 1.05, .9, "slim"]];
    const dust = Array.from({ length: 46 }, (_, i) => ({ x: (i * 37 % 100) / 100, y: (i * 61 % 100) / 100, s: .4 + (i % 5) * .35, v: .2 + (i % 7) * .08 }));
    function glassBottle(g, x, y, w, h, shape, col, t, lab) {
      // y — линия пола, x — центр, w/h — ширина и высота корпуса
      const tint = (a, m) => rgba(col, a, m), lw = w * .5;
      const body = (bx, by, bw, bh, r) => { g.beginPath(); g.roundRect(bx, by, bw, bh, r); };
      const bt = shape === "sphere" ? h * .78 : h;
      // корпус
      const gr = g.createLinearGradient(x - lw, 0, x + lw, 0);
      gr.addColorStop(0, "#030303"); gr.addColorStop(.12, tint(.9, .35)); gr.addColorStop(.38, tint(.95, 1.05)); gr.addColorStop(.7, tint(.95, .62)); gr.addColorStop(.92, tint(.9, .25)); gr.addColorStop(1, "#020202");
      g.fillStyle = gr; body(x - lw, y - bt, w, bt, shape === "round" ? w * .16 : shape === "slim" ? w * .12 : w * .08); g.fill();
      // жидкость и тёмный верх
      const vg = g.createLinearGradient(0, y - bt, 0, y); vg.addColorStop(0, "rgba(0,0,0,.55)"); vg.addColorStop(.3, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,.35)");
      g.fillStyle = vg; body(x - lw, y - bt, w, bt, w * .08); g.fill();
      // блик
      const hl = g.createLinearGradient(0, y - bt, 0, y); hl.addColorStop(0, "rgba(255,255,255,.55)"); hl.addColorStop(1, "rgba(255,255,255,.05)");
      g.fillStyle = hl; g.fillRect(x - lw + w * .14, y - bt + h * .05, w * .07, bt * .82);
      g.fillStyle = "rgba(255,255,255,.18)"; g.fillRect(x + lw - w * .2, y - bt + h * .08, w * .035, bt * .7);
      // основание
      g.fillStyle = "rgba(255,255,255,.55)"; g.fillRect(x - lw, y - h * .035, w, h * .035);
      // этикетка
      if (shape === "slim" || shape === "round") {
        g.fillStyle = "rgba(8,8,8,.92)"; g.fillRect(x - lw, y - bt * .52, w, bt * .3);
        g.fillStyle = "#c9a45c"; g.textAlign = "center"; g.font = `${w * .34}px Prata, serif`; g.fillText(lab, x, y - bt * .3);
      }
      // горлышко, золотой воротник и крышка
      const nw = w * (shape === "sphere" ? .3 : shape === "slim" ? .86 : .42), top = y - bt;
      g.fillStyle = tint(.8, .5); g.fillRect(x - nw / 2, top - h * .05, nw, h * .06);
      const gold = g.createLinearGradient(x - nw / 2, 0, x + nw / 2, 0); gold.addColorStop(0, "#6b4c1b"); gold.addColorStop(.4, "#f3d48a"); gold.addColorStop(1, "#7a5a22");
      g.fillStyle = gold; g.fillRect(x - nw / 2, top - h * .075, nw, h * .035);
      if (shape === "sphere") {
        const r = w * .27, cx = x, cy = top - h * .075 - r, sg = g.createRadialGradient(cx - r * .35, cy - r * .4, r * .1, cx, cy, r);
        sg.addColorStop(0, "#fff0c0"); sg.addColorStop(.35, "#d9a94e"); sg.addColorStop(1, "#4a3210");
        g.fillStyle = sg; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
      } else {
        const ch = h * (shape === "round" ? .34 : shape === "slim" ? .24 : .2), cw = nw * (shape === "rect" ? 1.35 : 1.04);
        const cg = g.createLinearGradient(x - cw / 2, 0, x + cw / 2, 0); cg.addColorStop(0, "#050505"); cg.addColorStop(.3, "#2c2c2c"); cg.addColorStop(.55, "#0b0b0b"); cg.addColorStop(1, "#000");
        g.fillStyle = cg; body(x - cw / 2, top - h * .075 - ch, cw, ch, 3); g.fill();
        g.fillStyle = "rgba(255,255,255,.22)"; g.fillRect(x - cw / 2 + cw * .12, top - h * .075 - ch + 3, cw * .08, ch - 6);
      }
    }
    function drawOwn(ts) {
      const w = cv.width, h = cv.height, g = g2, k0 = cur / S, mob = w / h < .9, t = ts / 1000;
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, w, h);
      const floor = h * (mob ? .5 : .72), unit = Math.min(w * (mob ? .34 : .17), h * .2);
      // пол
      const fg = g.createLinearGradient(0, floor, 0, h); fg.addColorStop(0, rgba(fcol(Math.round(k0)), .22)); fg.addColorStop(.4, "rgba(0,0,0,.9)"); fg.addColorStop(1, "#000");
      // свет за флаконами
      const lx = w * (mob ? .5 : .7), halo = g.createRadialGradient(lx, floor - unit * 1.5, 0, lx, floor - unit * 1.5, Math.max(w, h) * .55);
      const ci = Math.floor(k0), cf = k0 - ci, c1 = fcol(Math.min(7, ci)), c2 = fcol(Math.min(7, ci + 1));
      halo.addColorStop(0, rgba(c1, .26 * (1 - cf))); halo.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = halo; g.fillRect(0, 0, w, h);
      const h2 = g.createRadialGradient(lx, floor - unit * 1.5, 0, lx, floor - unit * 1.5, Math.max(w, h) * .55); h2.addColorStop(0, rgba(c2, .26 * cf)); h2.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = h2; g.fillRect(0, 0, w, h);
      for (let k = Math.max(0, Math.floor(k0) - 1); k <= Math.min(7, Math.ceil(k0) + 1); k++) {
        const d = k - k0, col = fcol(k), cx0 = w * (mob ? .5 : .7) + d * w * .95, alpha = Math.max(0, 1 - Math.abs(d) * .85);
        if (alpha <= 0) continue;
        LAY.forEach(([off, sc, hh, sh], i) => {
          const par = 1 + (i % 2 ? .18 : -.12), bob = Math.sin(t * .7 + k * 1.7 + i) * unit * .025, rot = Math.sin(t * .4 + i + k) * .012;
          const bw = unit * .95 * sc, bh = unit * 1.9 * hh, x = cx0 + off * unit * (mob ? 2.2 : 3.2) + d * w * .18 * (par - 1) * 3, y = floor - (i % 2 ? unit * .05 : 0) + bob * .3;
          // отражение
          g.save(); g.globalAlpha = alpha * .22; g.translate(x, y); g.scale(1, -.62); g.translate(-x, -y); glassBottle(g, x, y, bw, bh, sh, col, t, C.brand.name); g.restore();
          g.save(); g.globalAlpha = alpha; g.translate(x, y); g.rotate(rot); g.translate(-x, -y); glassBottle(g, x, y, bw, bh, sh, col, t, C.brand.name); g.restore();
        });
      }
      // затемнение пола поверх отражений
      g.globalAlpha = 1; g.fillStyle = fg; g.fillRect(0, floor + 2, w, h - floor);
      const fl = g.createLinearGradient(0, floor - 2, 0, floor + 4); fl.addColorStop(0, "rgba(255,255,255,0)"); fl.addColorStop(.5, "rgba(255,255,255,.14)"); fl.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = fl; g.fillRect(0, floor - 2, w, 6);
      // золотая пыль
      dust.forEach(p => { const px = ((p.x + t * .006 * p.v - k0 * .04) % 1 + 1) % 1 * w, py = ((p.y - t * .01 * p.v) % 1 + 1) % 1 * h; g.fillStyle = `rgba(243,212,138,${.1 + p.s * .1})`; g.beginPath(); g.arc(px, py, p.s * (w / 700 + 1), 0, 7); g.fill() });
    }
    let g2 = null, last = 0;
    if (own) { g2 = g; const loop = ts => { if (ts - last > 28 || still) { last = ts; drawOwn(ts) } if (!still) requestAnimationFrame(loop) }; requestAnimationFrame(loop); if (still) addEventListener("scroll", () => drawOwn(performance.now()), { passive: true }) }
    function paint(i, a) { const x = im[i], s = Math.max(cv.width / x.naturalWidth, cv.height / x.naturalHeight), w = x.naturalWidth * s, h = x.naturalHeight * s; g.globalAlpha = a; g.drawImage(x, (cv.width - w) * (set === "d" ? .72 : .5), (cv.height - h) * .5, w, h) }
    function draw() {
      const a = Math.floor(cur), f = cur - a, n = near(Math.round(cur));
      // на главной первый экран — ваш фон, дальше плавно появляются флаконы
      cv.style.opacity = mode === 0 && C.background ? Math.min(1, cur / (S * .7)) : "";
      $("#bg").style.setProperty("--s", set === "m" ? 1 : mode === 0 ? Math.min(1, cur / 10) : mode ? 1 : 0);
      bgimg.style.opacity = own && mode === 0 ? 1 - Math.min(1, cur / (S * .7)) : "";
      if (own) return;
      if (n < 0) return;
      g.globalAlpha = 1; g.clearRect(0, 0, cv.width, cv.height);
      if (f > .02 && ok(a) && ok(a + 1)) { paint(a, 1); paint(a + 1, f) } else paint(n, 1);
    }
    function tick(now) { const d = Math.min(50, now - t0); t0 = now; cur += (to - cur) * (1 - Math.exp(-d / 130)); if (Math.abs(to - cur) < .03) cur = to; draw(); raf = cur === to ? 0 : requestAnimationFrame(tick) }
    const go = x => { to = Math.max(0, Math.min(N - 1, x)); if (still) { cur = to; return draw() } if (!raf && to !== cur) { t0 = performance.now(); raf = requestAnimationFrame(tick) } };
    function size() { const r = Math.min(devicePixelRatio || 1, 1.5); cv.width = innerWidth * r; cv.height = innerHeight * r; const s = innerWidth / innerHeight < .9 ? "m" : "d"; if (s !== set) { set = s; im = []; if (!own) load() } draw() }
    function scroll() {
      if (mode !== 0) return;
      const c = innerHeight / 2, m = [...document.querySelectorAll(".stop")].map(e => { const r = e.getBoundingClientRect(); return r.top + r.height / 2 });
      if (!m.length) return;
      let i = 0; while (i < m.length - 1 && m[i + 1] <= c) i++;
      const f = i < m.length - 1 ? Math.min(1, Math.max(0, ((c - m[i]) / (m[i + 1] - m[i]) - .2) / .6)) : 0, e = f * f * (3 - 2 * f);
      let x = (i + e) * S; if (still) x = Math.round(x / S) * S; go(x);
    }
    addEventListener("scroll", scroll, { passive: true });
    addEventListener("resize", () => { size(); scroll() });
    return { scroll, route(f) { mode = f; if (f !== 0) go(f ? (FKEYS.indexOf(f) + 1) * S : 0); if (!set) { cur = to; size() } else draw() } };
  })();
  function bgScroll() {
    if (still) return;
    const k = Math.min(1, scrollY / Math.max(1, innerHeight));
    bgimg.style.transform = `scale(${1.06 + k * .08})`;
  }
  addEventListener("scroll", bgScroll, { passive: true });

  // если внешние картинки (фото, логотип, кадры сцены) не загрузились, показываем запасной вид, а не пустые плитки
  document.addEventListener("error", e => {
    const im = e.target; if (!im || im.tagName !== "IMG" || im.id === "bgimg" || im.dataset.fb) return;
    im.dataset.fb = 1;
    if (im.closest(".logo,.flogo")) { im.outerHTML = `<b class="wm">${esc(C.brand.name)}</b>${C.brand.sub ? `<small class="wm2">${esc(C.brand.sub)}</small>` : ""}`; return }
    if (im.closest(".pic")) { const w = im.closest("figure") || im; w.outerHTML = bottle(null, "bt"); }
  }, true);

  let last = null;
  function render(keep) {
    const h = decodeURIComponent(location.hash.slice(1)) || "home", p = by(h);
    if (h !== last) { pv = { vol: V10 }; st.brand = "" }
    app.innerHTML = p ? product(p) : FAM[h] ? catalog(h) : h === "catalog" ? catalog() : h === "cart" ? cartV() : h === "favorites" ? favV() : h === "info" ? `<section class="in lead"><h1>${tx("navInfo")}</h1></section><div class="solid">${info()}</div>` : home();
    document.body.className = "pg " + (h === "home" || !h ? "home" : p ? "dim" : FAM[h] || h === "catalog" ? "cat" : "dim");
    document.title = p ? `${p.brand} ${p.name} — ${C.brand.title || C.brand.name}` : (C.brand.title || C.brand.name);
    scene.route(p ? p.family : FAM[h] ? h : h === "home" ? 0 : "");
    shell(h); last = h;
    if (!keep) scrollTo(0, 0);
    bgScroll(); scene.scroll();
  }

  let tm;
  function toast(html) { const e = $("#toast"); clearTimeout(tm); e.hidden = true; void e.offsetWidth; e.innerHTML = html; e.hidden = false; tm = setTimeout(() => e.hidden = true, 4500) }
  function add(k) {
    cart[k] = (cart[k] || 0) + 1; store.set("cart", cart); shell(last);
    const x = lines().find(y => y.k === k), s = totals();
    toast(`<div><b>${u().added}</b><br>${esc(x.p.name)}, ${x.v} ${u().ml}${promo() && x.v === 10 ? `<p class="mut" style="font-size:14px;margin-top:6px">${s.n10 % 2 ? tx("promoMore") : u().disc + ": −" + plain(PR[10])}</p>` : ""}</div><a class="btn" href="#cart">${u().goCart}</a>`);
  }
  let qp, qv;
  const quick = () => { $("#quick").innerHTML = `<div style="${famS(qp.family)}"><div class="qh">${pic(qp, qv)}<div><b class="b">${esc(qp.brand)}</b><h2>${esc(qp.name)}</h2></div></div><div class="vols">${VOL.map(v => volB(v, qv)).join("")}</div>${promo() && qv === 10 ? `<p class="note">${tx("promoNote")}</p>` : ""}${buyB(qp, qv)}<button class="btn line" data-add="${qp.id}|${qv}">${tx("toCart")}</button></div>` };

  document.addEventListener("click", e => {
    const d = e.target.closest("[data-add],[data-fav],[data-quick],[data-vol],[data-q]"), a = e.target.closest("a"), Q = $("#quick");
    if (e.target === Q) return Q.close();
    if (a && a.getAttribute("href") === "#nowa") { e.preventDefault(); toast(`<b>${u().nowa}</b>`); return }
    if (a && a.getAttribute("href")?.startsWith("#")) { $("#toast").hidden = true; $("#sbox").hidden = true; if (Q.open) Q.close(); if (a.getAttribute("href") === location.hash) scrollTo(0, 0) }
    if (e.target.closest("#copy")) { navigator.clipboard?.writeText(message()).then(() => toast(`<b>${u().copied}</b>`), () => {}); return }
    if (!d) return;
    const s = d.dataset;
    if (s.add) { add(s.add); if (Q.open) Q.close() }
    else if (s.fav) {
      const on = !fav.includes(s.fav); fav = on ? [...fav, s.fav] : fav.filter(x => x !== s.fav); store.set("fav", fav);
      if (last === "favorites") render(true); else { document.querySelectorAll(`[data-fav="${s.fav}"]`).forEach(b => b.setAttribute("aria-pressed", on)); shell(last) }
      if (on) toast(`<b>${u().favA}</b><a class="btn" href="#favorites">${u().goFav}</a>`);
    }
    else if (s.quick) { qp = by(s.quick); qv = V10; quick(); Q.showModal() }
    else if (s.vol) { if (Q.open) { qv = +s.vol; quick() } else { pv = { vol: +s.vol }; render(true) } }
    else if (s.q) { const i = s.q.lastIndexOf("|"), k = s.q.slice(0, i); cart[k] += +s.q.slice(i + 1); if (cart[k] < 1) delete cart[k]; store.set("cart", cart); render(true) }
  });
  app.addEventListener("change", e => {
    if (e.target.id === "brand") { st.brand = e.target.value; render(true) }
    if (e.target.id === "also") { st.also = e.target.checked; render(true) }
  });
  $("#lang").onclick = () => { L = L === "ru" ? "kk" : "ru"; store.set("lang", L); render(true) };
  $("#bsearch").onclick = () => { const b = $("#sbox"); b.hidden = !b.hidden; if (!b.hidden) { $("#q").value = ""; find(); $("#q").focus() } };

  // поиск понимает и русское написание брендов
  const norm = s => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const tr = Object.fromEntries(Object.entries({ "крид": "creed", "авентус": "aventus", "луи": "louis", "виттон": "vuitton", "лв": "louis vuitton", "нишане": "nishane", "хадживат": "hacivat", "ани": "ani", "рожа": "roja", "роджа": "roja", "том": "tom", "форд": "ford", "имаджинейшн": "imagination", "тайгар": "tygar", "булгари": "bvlgari", "инитио": "initio", "монталь": "montale", "мансера": "mancera", "байредо": "byredo", "мемо": "memo", "ганимед": "ganymede", "лейтон": "layton", "альтаир": "althair", "армани": "armani", "ксерджофф": "xerjoff", "насоматто": "nasomatto", "афгано": "afgano", "ив": "yves", "сен": "saint", "лоран": "laurent", "марли": "marly", "монтабако": "montabaco", "молекула": "molecule", "манго": "mango", "уд": "oud", "труссарди": "trussardi", "клиник": "clinique", "бандерас": "banderas", "эррера": "herrera", "мегамаре": "megamare" }).map(([k, v]) => [norm(k), v]));
  function find() {
    const w = norm($("#q").value.trim()).split(/\s+/).filter(Boolean);
    const r = w.length ? P.filter(p => { const h = norm(`${p.brand} ${p.name} ${p.notes.join(" ")} ${p.notes.map(n => C.notesKk?.[n] || "").join(" ")} ${FAM[p.family].ru} ${FAM[p.family].kk}`); return w.every(x => h.includes(x) || (tr[x] && h.includes(tr[x]))) }) : [];
    $("#sres").innerHTML = !w.length ? "" : r.length ? r.slice(0, 12).map(p => `<a href="#${p.id}" style="--c:${FAM[p.family].color}"><i class="dot"></i><span><b>${esc(p.brand)}</b> ${esc(p.name)}</span></a>`).join("") : `<p class="mut">${u().nf}</p>`;
  }
  $("#q").addEventListener("input", find);
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") { $("#sbox").hidden = true; $("#toast").hidden = true }
    if (e.key === "Enter" && e.target.id === "q") $("#sres a")?.click();
  });
  addEventListener("hashchange", () => render());
  render();
})();

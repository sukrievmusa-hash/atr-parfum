/* Визуальная админка: магазин, где всё меняется нажатием. Открывается только по адресу /noch/#admin при наличии ключа. */
(function(){
"use strict";
const D=window.__D,CFG=window.__CFG;let SHA=window.__SHA;const LOCAL=window.__LOCAL||{};
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const FILE="noch/data.json";
let dirty=!!window.__DIRTY;

const css=`
body.ed{padding-bottom:150px}
body.ed .bar,body.ed .cartb{display:none!important}
#edui,#edui *{box-sizing:border-box}
#edui{font:16px/1.4 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#f4efe6}
.ed-top{position:fixed;top:0;left:0;right:0;z-index:90;background:#d4ad62;color:#140e04;font:600 13px/16px system-ui,sans-serif;padding:7px 12px;text-align:center;height:30px;white-space:nowrap;overflow:hidden}
body.ed header{top:30px!important}
body.ed main{padding-top:30px}
.ed-bar{position:fixed;left:0;right:0;bottom:0;z-index:90;background:rgba(11,10,9,.97);border-top:1px solid #2c2924;padding:8px 12px calc(8px + env(safe-area-inset-bottom))}
#ed-toast{position:fixed;left:12px;right:12px;top:42px;z-index:2147483000;display:none;padding:14px 16px;border-radius:14px;font:600 15px/1.35 system-ui,sans-serif;text-align:center;box-shadow:0 8px 30px rgba(0,0,0,.5);background:#1d3a24;color:#c9f5d2;border:1px solid #3b7a4a}#ed-toast.err{background:#4a1f1b;color:#ffd7d3;border-color:#a8443b}.ed-st{font-size:13px;min-height:18px;color:#a9a194;text-align:center;margin-bottom:6px}
.ed-st.good{color:#7fcf8a}.ed-st.err{color:#e0645c}
.ed-row{display:flex;gap:8px}
.eb{display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:0 16px;border-radius:10px;border:0;background:#d4ad62;color:#140e04;font:700 15px system-ui,sans-serif;cursor:pointer}
.eb.sec{background:#2a261f;color:#f4efe6}
.eb.red{background:none;border:1px solid #e0645c;color:#e0645c}
.eb.sm{min-height:36px;padding:0 12px;font-size:14px}
.eb:disabled{opacity:.5}
.eb.grow{flex:1}
body.ed #gift,body.ed [data-t],body.ed .inf,body.ed .card,body.ed .qb,body.ed .when .mini,body.ed #info,body.ed [data-wa]{outline:1px dashed rgba(212,173,98,.6);outline-offset:3px;cursor:pointer}
body.ed .ed-off{opacity:.4}
body.ed .ed-off::before{content:"скрыт";position:absolute;z-index:3;left:6px;top:6px;background:#e0645c;color:#fff;font:600 12px system-ui,sans-serif;padding:2px 8px;border-radius:6px}
body.ed .card{position:relative}
.ed-ctl{position:absolute;z-index:4;left:6px;bottom:6px;display:flex;gap:6px}.ed-ctl button{width:40px;height:40px;border-radius:50%;border:0;background:rgba(0,0,0,.72);color:#fff;font-size:18px;line-height:1;cursor:pointer}.ed-ctl button.on{background:#d4ad62;color:#140e04}
.ed-eye{position:absolute;z-index:4;right:6px;top:6px;width:40px;height:40px;border-radius:50%;border:0;background:rgba(0,0,0,.72);color:#fff;font-size:20px;line-height:1;cursor:pointer}
.ed-sh{position:fixed;inset:0;z-index:100;background:rgba(0,0,0,.6);display:flex;align-items:flex-end;justify-content:center}
.ed-sh .in{background:#14120e;border:1px solid #2c2924;border-radius:18px 18px 0 0;width:100%;max-width:640px;max-height:92vh;overflow:auto;padding:16px 16px calc(18px + env(safe-area-inset-bottom))}
.ed-sh h3{font:700 19px system-ui,sans-serif;margin-bottom:4px}
.ed-sh label{display:block;font-size:13px;color:#a9a194;margin:12px 0 5px}
.ed-sh input[type=text],.ed-sh input[type=number],.ed-sh input[type=tel],.ed-sh select,.ed-sh textarea{width:100%;background:#1d1a15;border:1px solid #2c2924;border-radius:10px;padding:12px;font-size:16px;color:#f4efe6;font-family:inherit}
.ed-sh textarea{min-height:90px}
.ed-sh .mut{color:#a9a194;font-size:14px;margin-top:6px}
.ed-sh h4{color:#d4ad62;font:600 15px system-ui,sans-serif;margin:18px 0 4px}
.ed-ph{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:8px}
.ed-ph .p{position:relative}
.ed-ph img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:10px;background:#222;display:block}
.ed-ph .p button{position:absolute;top:4px;right:4px;width:30px;height:30px;border-radius:50%;border:0;background:rgba(0,0,0,.75);color:#fff}
.ed-ph .p i{position:absolute;left:4px;bottom:4px;font-style:normal;font-size:11px;background:#d4ad62;color:#140e04;padding:2px 6px;border-radius:6px}
.ed-ph .add{display:flex;align-items:center;justify-content:center;aspect-ratio:1;border:1px dashed #a9a194;border-radius:10px;color:#a9a194;font-size:14px;cursor:pointer}
.ed-pr{display:grid;grid-template-columns:1fr 1fr 44px;gap:8px;align-items:end}
.ed-pr button{height:46px;border-radius:10px;border:1px solid #2c2924;background:none;color:#e0645c}
.ed-help li{margin:6px 0}.ed-help ol,.ed-help ul{margin:6px 0 6px 20px}.ed-help p{margin:6px 0}
.ed-blk{background:#1a1712;border:1px solid #2c2924;border-radius:12px;padding:10px 12px;margin-top:10px}
`;
{const h=document.head;[["manifest","manifest.webmanifest"],["apple-touch-icon","icon-180.png"]].forEach(([r,u])=>{const l=document.createElement("link");l.rel=r;l.href=u;h.appendChild(l)});const m=document.createElement("meta");m.name="apple-mobile-web-app-capable";m.content="yes";h.appendChild(m);const m2=document.createElement("meta");m2.name="apple-mobile-web-app-title";m2.content="ATR админка";h.appendChild(m2);document.title="ATR админка";if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{})}
const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
document.body.classList.add("ed");
const ui=document.createElement("div");ui.id="edui";document.body.appendChild(ui);

// ---------- ошибка загрузки ----------
if(!D||window.__ERR){
  ui.innerHTML=`<div class="ed-sh"><div class="in"><h3>Не удалось войти</h3><p class="mut">Ключ доступа не подошёл или нет интернета (код: ${esc(window.__ERR||"нет данных")}). Войдите заново.</p><div class="ed-row" style="margin-top:14px"><button class="eb grow" id="relogin">Войти заново</button></div></div></div>`;
  $("#relogin").onclick=()=>{localStorage.removeItem("shop_gh");localStorage.removeItem("noch_draft");location.href="admin.html"};
  return;
}
D.hidden=D.hidden||[];D.texts=D.texts||{};D.ph=D.ph||window.__PH||{};
const famName=id=>(D.fam.find(f=>f.id===id)||{}).ru||id;
const imgSrc=k=>LOCAL[k]||"img/"+k;

// ---------- верх и низ ----------
ui.innerHTML=`<div class="ed-top">Режим редактирования: нажимайте на что угодно</div>
<div class="ed-bar"><div class="ed-st" id="edst"></div><div class="ed-row"><button class="eb sec" id="e-add">+ Аромат</button><button class="eb grow" id="e-save">Сохранить на сайт</button><button class="eb sec" id="e-menu" aria-label="Меню">⋯</button></div></div><div id="edsheet"></div>`;
let tt;const status=(t,cls)=>{const e=$("#edst");e.className="ed-st "+(cls==="ok"?"good":(cls||""));e.innerHTML=t;if(cls==="ok"||cls==="err"){let k=$("#ed-toast");if(!k){k=document.createElement("div");k.id="ed-toast";document.body.appendChild(k)}k.className=cls==="err"?"err":"good";k.innerHTML=t;k.style.display="block";clearTimeout(tt);tt=setTimeout(()=>{k.style.display="none"},cls==="err"?9000:6000);k.onclick=()=>{k.style.display="none"}}};
const refreshSt=()=>{if(dirty)status("Есть несохранённые изменения. Нажмите «Сохранить на сайт».");$("#e-save").textContent=dirty?"Сохранить на сайт •":"Сохранить на сайт"};
function persist(){dirty=true;try{localStorage.setItem("noch_draft",JSON.stringify({D,sha:SHA,local:LOCAL,dirty:true}))}catch(e){status("Не хватает места для черновика. Сохраните на сайт.","err")}refreshSt()}
function reload(toCatalog){try{const y0=scrollY;document.documentElement.style.overflowAnchor="none";if(window.__redraw&&window.__redraw()!==false){if(toCatalog){const c=$("#catalog");c&&c.scrollIntoView()}else scrollTo(0,y0);decorate();return}}catch(e){console.error(e)}try{sessionStorage.setItem("ed_scroll",toCatalog?"c":String(scrollY))}catch(e){}location.reload()}
refreshSt();
// защита от устаревших черновиков (если страница открыта из старого кеша)
if(window.__DIRTY){fetch(`https://api.github.com/repos/${CFG.owner}/${CFG.repo}/contents/${FILE}?ref=${CFG.branch}&t=${Date.now()}`,{headers:{Authorization:"Bearer "+CFG.token,Accept:"application/vnd.github+json"},cache:"no-store"}).then(r=>r.ok?r.json():null).then(j=>{if(j&&j.sha&&j.sha!==SHA){localStorage.removeItem("noch_draft");location.replace(location.pathname+"?admin=1&r="+Date.now())}}).catch(()=>{})}
if(window.__RESET)status("Сайт был обновлён, поэтому ваши прежние несохранённые правки сброшены. Показана свежая версия.","ok");
// возврат позиции после перезагрузки
try{history.scrollRestoration="manual";const v=sessionStorage.getItem("ed_scroll");sessionStorage.removeItem("ed_scroll");if(v){let n=0;const go=()=>{n++;if(v==="c"){const c=$("#catalog");c&&c.scrollIntoView();return}const y=+v;scrollTo(0,y);if(Math.abs(scrollY-y)>3&&n<40)setTimeout(go,100)};go();addEventListener("load",()=>{if(v!=="c"&&Math.abs(scrollY-(+v))>3)scrollTo(0,+v)})}}catch(e){}

// ---------- пометки на карточках ----------
function decorate(){
  $$("[data-p]").forEach(el=>{
    const id=el.dataset.p;el.classList.toggle("ed-off",D.hidden.includes(id));
    if(el.classList.contains("card")&&!el.querySelector(".ed-eye")){const b=document.createElement("button");b.className="ed-eye";b.dataset.eye=id;b.setAttribute("aria-label","Скрыть или показать");b.textContent=D.hidden.includes(id)?"🚫":"👁";el.querySelector(".art")?.appendChild(b);el.querySelector(".art")&&(el.querySelector(".art").style.position="relative")}
    else{const b=el.querySelector(".ed-eye");if(b)b.textContent=D.hidden.includes(id)?"🚫":"👁"}
    if(el.classList.contains("card")){const art=el.querySelector(".art");if(art&&!art.querySelector(".ed-ctl")){const d=document.createElement("div");d.className="ed-ctl";d.innerHTML=`<button data-ctl="star" data-id="${id}" aria-label="Топ">☆</button><button data-ctl="up" data-id="${id}" aria-label="Выше">▲</button><button data-ctl="down" data-id="${id}" aria-label="Ниже">▼</button>`;art.appendChild(d)}const sb=el.querySelector('[data-ctl="star"]');if(sb){const on=(D.top||[]).includes(id);sb.textContent=on?"★":"☆";sb.classList.toggle("on",on)}}
  });
  $$("img").forEach(i=>{for(const k in LOCAL){if(i.getAttribute("src")&&i.getAttribute("src").endsWith("img/"+k)&&i.src!==LOCAL[k])i.src=LOCAL[k]}});
}
let dt;new MutationObserver(()=>{clearTimeout(dt);dt=setTimeout(decorate,80)}).observe(document.body,{childList:true,subtree:true});
decorate();

// ---------- окна ----------
let closer=null;
function sheet(html,bind){
  const box=$("#edsheet");box.innerHTML=`<div class="ed-sh" id="edov"><div class="in">${html}</div></div>`;
  $("#edov").addEventListener("click",e=>{if(e.target.id==="edov")closeSheet()});
  history.pushState({ed:1},"");closer=()=>{box.innerHTML="";closer=null};
  bind&&bind($("#edov .in"));
}
function closeSheet(){if(closer){closer();history.back()}}
window.addEventListener("popstate",()=>{if(closer)closer()});
const body=()=>$("#edov .in");
function rerender(html,bind){const b=body();b.innerHTML=html;bind&&bind(b)}

// --- ароматы ---
function openProduct(id){
  const isNew=!id;id=id||"p-"+Date.now().toString(36);
  const x=isNew?[id,"","",D.fam[0].id,[],[],""]:D.p.find(p=>p[0]===id);
  const w={brand:x[1],name:x[2],fam:x[3],also:[...(x[4]||[])],notes:(x[5]||[]).join(", "),desc:x[6]||"",ph:[...(D.ph[id]||[])],hidden:D.hidden.includes(id),top:(D.top||[]).includes(id),lg:+((D.lg||{})[id])||80};
  const read=()=>{const b=body();if(!b.querySelector("#f-name"))return;w.name=b.querySelector("#f-name").value;w.brand=b.querySelector("#f-brand").value;w.fam=b.querySelector("#f-fam").value;w.also=[...b.querySelectorAll("[data-also]")].filter(i=>i.checked).map(i=>i.dataset.also);w.notes=b.querySelector("#f-notes").value;w.desc=b.querySelector("#f-desc").value;w.top=b.querySelector("#f-top").checked;w.lg=+b.querySelector("#f-lg").value||80};
  const view=()=>`<h3>${isNew?"Новый аромат":"Изменить аромат"}</h3>
  <label>Название</label><input type="text" id="f-name" value="${esc(w.name)}">
  <label>Бренд</label><input type="text" id="f-brand" value="${esc(w.brand)}">
  <label>Раздел</label><select id="f-fam">${D.fam.map(f=>`<option value="${f.id}" ${f.id===w.fam?"selected":""}>${esc(f.ru)}</option>`).join("")}</select>
  <label>Показывать ещё в разделах</label><div class="ed-also" style="display:flex;flex-wrap:wrap;gap:8px 18px;margin:4px 0 8px">${D.fam.map(f=>`<label style="display:flex;gap:8px;align-items:center;color:#f4efe6;font-size:16px;margin:0"><input type="checkbox" data-also="${f.id}" ${w.also.includes(f.id)?"checked":""} style="width:22px;height:22px"> ${esc(f.ru)}</label>`).join("")}</div>
  <label>Описание аромата (под названием; пусто = общее описание раздела)</label><textarea id="f-desc">${esc(w.desc)}</textarea>
  <label>Ноты через запятую (3–4 слова)</label><input type="text" id="f-notes" value="${esc(w.notes)}" placeholder="ваниль, табак, амбра">
  <label>Стойкость: <b id="f-lgv">${w.lg}</b>% · <b id="f-lgh">${Math.round(w.lg/10)}</b> ч</label><input type="range" id="f-lg" min="10" max="100" step="5" value="${w.lg}" oninput="document.getElementById('f-lgv').textContent=this.value;document.getElementById('f-lgh').textContent=Math.round(this.value/10)">
  <label>Фото</label><div class="ed-ph">${w.ph.map((k,i)=>`<div class="p"><img src="${esc(imgSrc(k))}" alt="" ${i?`data-main="${i}"`:""}><button data-phdel="${i}" aria-label="Убрать">✕</button>${i?"":"<i>главное</i>"}</div>`).join("")}<label class="add" style="margin:0"><input type="file" accept="image/*" id="f-file" multiple hidden>+ Фото</label></div>
  <p class="mut">Нажмите на второе или третье фото, чтобы сделать его главным.</p>
  <label style="display:flex;gap:10px;align-items:center;color:#f4efe6;font-size:16px;margin-top:14px"><input type="checkbox" id="f-top" ${w.top?"checked":""} style="width:24px;height:24px"> ТОП: показывать первым в своём разделе</label>
  <p class="ed-st" id="shst"></p>
  <div class="ed-row" style="margin-top:14px"><button class="eb grow" id="f-ok">Готово</button><button class="eb sec" id="f-x">Отмена</button></div>
  <div class="ed-row" style="margin-top:10px"><button class="eb sec sm grow" id="f-vis">${w.hidden?"Показать на сайте":"Скрыть с сайта"}</button>${isNew?"":'<button class="eb red sm grow" id="f-del">Удалить аромат</button>'}</div>`;
  const bind=b=>{
    b.onclick=async e=>{
      const t=e.target.closest("button,img[data-main]");if(!t)return;
      if(t.dataset.phdel!==undefined){read();if(w.ph.length<2){$("#shst").className="ed-st err";$("#shst").textContent="Должно остаться хотя бы одно фото.";return}w.ph.splice(+t.dataset.phdel,1);rerender(view(),bind)}
      else if(t.dataset.main!==undefined){read();const[k]=w.ph.splice(+t.dataset.main,1);w.ph.unshift(k);rerender(view(),bind)}
      else if(t.id==="f-x")closeSheet();
      else if(t.id==="f-vis"){read();w.hidden=!w.hidden;rerender(view(),bind)}
      else if(t.id==="f-del"){if(t.dataset.sure){D.p=D.p.filter(p=>p[0]!==id);delete D.ph[id];D.hidden=D.hidden.filter(h=>h!==id);D.when.forEach(g=>g.items=g.items.filter(i=>i!==id));persist();closer&&closer();reload()}else{t.dataset.sure=1;t.textContent="Точно удалить?"}}
      else if(t.id==="f-ok"){read();
        if(!w.name.trim()||!w.ph.length){$("#shst").className="ed-st err";$("#shst").textContent="Впишите название и добавьте хотя бы одно фото.";return}
        const notes=w.notes.split(",").map(s=>s.trim()).filter(Boolean);
        if(isNew)D.p.unshift([id,w.brand.trim(),w.name.trim(),w.fam,w.also.filter(a=>a!==w.fam),notes,w.desc.trim()]);else{x[1]=w.brand.trim();x[2]=w.name.trim();x[3]=w.fam;x[4]=w.also.filter(a=>a!==w.fam);x[5]=notes;x[6]=w.desc.trim()}
        D.lg=D.lg||{};D.lg[id]=w.lg;D.top=D.top||[];{const ti=D.top.indexOf(id);if(w.top&&ti<0)D.top.unshift(id);if(!w.top&&ti>=0)D.top.splice(ti,1)}
        D.ph[id]=w.ph;const hi=D.hidden.indexOf(id);if(w.hidden&&hi<0)D.hidden.push(id);if(!w.hidden&&hi>=0)D.hidden.splice(hi,1);
        persist();closer&&closer();reload(isNew)}
    };
    const f=b.querySelector("#f-file");
    if(f)f.onchange=async()=>{read();const s=$("#shst");for(const file of f.files){try{s.className="ed-st";s.textContent="Загружаю фото…";w.ph.push(await upload(file))}catch(er){s.className="ed-st err";s.textContent=er.message}}rerender(view(),bind)};
  };
  sheet(view(),bind);
}

// --- цены ---
function openPrices(){
  const rows=D.shop.prices.map(p=>({...p}));
  const read=()=>{$$("#edov [data-vml]").forEach(i=>rows[+i.dataset.vml].ml=+i.value||0);$$("#edov [data-price]").forEach(i=>rows[+i.dataset.price].price=+i.value||0)};
  const view=()=>`<h3>Цены</h3><p class="mut">Цена зависит только от объёма флакона и одинакова для всех ароматов.</p>
  ${rows.map((r,i)=>`<div class="ed-pr"><div><label>Объём, мл</label><input type="number" inputmode="numeric" data-vml="${i}" value="${r.ml}"></div><div><label>Цена, ₸</label><input type="number" inputmode="numeric" data-price="${i}" value="${r.price}"></div><button data-del="${i}" aria-label="Удалить">✕</button></div>`).join("")}
  <button class="eb sec sm" id="p-add" style="margin-top:12px">+ Добавить объём</button>
  <div class="ed-row" style="margin-top:16px"><button class="eb grow" id="p-ok">Готово</button><button class="eb sec" id="p-x">Отмена</button></div>`;
  const bind=b=>{b.onclick=e=>{const t=e.target.closest("button");if(!t)return;
    if(t.id==="p-x")closeSheet();
    else if(t.id==="p-add"){read();rows.push({ml:30,price:0});rerender(view(),bind)}
    else if(t.dataset.del!==undefined){read();if(rows.length<2)return;rows.splice(+t.dataset.del,1);rerender(view(),bind)}
    else if(t.id==="p-ok"){read();D.shop.prices=rows.filter(r=>r.ml>0).sort((a,b)=>a.ml-b.ml);persist();closer&&closer();reload()}}};
  sheet(view(),bind);
}

// --- магазин и контакты ---
function openShop(){
  const s=D.shop,info=D.info.map(x=>({...x}));
  const read=()=>{const b=body();if(!b.querySelector("#s-phone"))return;s.phone=b.querySelector("#s-phone").value;s.addr=b.querySelector("#s-addr").value;s.ig=b.querySelector("#s-ig").value;s.kaspi=b.querySelector("#s-kaspi").value.trim();s.countText=b.querySelector("#s-count").value.trim();{const v=b.querySelector("#s-pn").value.trim();if(v)D.texts.promo_note=v;else delete D.texts.promo_note}s.promo=b.querySelector("#s-promo").checked;$$("#edov [data-ih]").forEach(i=>info[+i.dataset.ih].h=i.value);$$("#edov [data-ip]").forEach(i=>info[+i.dataset.ip].p=i.value)};
  const view=()=>`<h3>Контакты магазина</h3>
  <label>Телефон (он же WhatsApp для заказов)</label><input type="tel" id="s-phone" value="${esc(s.phone)}">
  <label>Адрес</label><input type="text" id="s-addr" value="${esc(s.addr)}">
  <label>Instagram (ссылка на страницу)</label><input type="text" id="s-ig" value="${esc(s.ig||"")}" placeholder="https://www.instagram.com/имя/" autocapitalize="off">
  <label>Надпись о количестве ароматов на главной (пусто = считать автоматически)</label><input type="text" id="s-count" value="${esc(s.countText||"")}" placeholder="100+ ароматов">
  <label>Номер Kaspi Gold для оплаты (показывается в корзине, пусто = не показывать)</label><input type="tel" id="s-kaspi" value="${esc(s.kaspi||"")}">
  <label>Подсказка про акцию в окнах заказа</label><textarea id="s-pn">${esc(D.texts.promo_note||"Акция 2+1: из любых трёх флаконов одного объёма один достаётся бесплатно.")}</textarea>
  <label style="display:flex;gap:10px;align-items:center;color:#f4efe6;font-size:16px;margin-top:16px"><input type="checkbox" id="s-promo" ${s.promo?"checked":""} style="width:24px;height:24px"> Акция 2+1 включена (из трёх флаконов одного объёма один бесплатно)</label>
  <h4>Блоки текста в «Контактах»</h4>
  ${info.map((x,i)=>`<div class="ed-blk"><label style="margin-top:0">Заголовок</label><input type="text" data-ih="${i}" value="${esc(x.h)}"><label>Текст</label><textarea data-ip="${i}">${esc(x.p)}</textarea><button class="eb red sm" data-idel="${i}" style="margin-top:10px">Удалить блок</button></div>`).join("")}
  <button class="eb sec sm" id="s-add" style="margin-top:10px">+ Добавить блок</button>
  <div class="ed-row" style="margin-top:16px"><button class="eb grow" id="s-ok">Готово</button><button class="eb sec" id="s-x">Отмена</button></div>`;
  // работаем с копией, чтобы «Отмена» ничего не меняла
  const backup=JSON.stringify({phone:s.phone,addr:s.addr,ig:s.ig,kaspi:s.kaspi,promo:s.promo,countText:s.countText});
  const bind=b=>{b.onclick=e=>{const t=e.target.closest("button");if(!t)return;
    if(t.id==="s-x"){const o=JSON.parse(backup);s.phone=o.phone;s.addr=o.addr;s.ig=o.ig;s.kaspi=o.kaspi;s.promo=o.promo;s.countText=o.countText;closeSheet()}
    else if(t.id==="s-add"){read();info.push({h:"Новый блок",p:""});rerender(view(),bind)}
    else if(t.dataset.idel!==undefined){read();info.splice(+t.dataset.idel,1);rerender(view(),bind)}
    else if(t.id==="s-ok"){read();s.wa=String(s.phone||"").replace(/\D/g,"").replace(/^8/,"7");const m=String(s.ig||"").match(/instagram\.com\/([^/?#]+)/i);s.igName=m?m[1]:"";D.info=info;persist();closer&&closer();reload()}}};
  sheet(view(),bind);
}

// --- подарочный набор ---
function openGift(){
  const S=D.set=D.set||{on:true,title:"Подарочный набор",sub:"Три аромата, один стиль",text:"",ml:10,count:3,price:24000,photos:[]};
  const w={...S,photos:[...S.photos]};
  const read=()=>{const b=body();if(!b.querySelector("#g-title"))return;w.title=b.querySelector("#g-title").value;w.sub=b.querySelector("#g-sub").value;w.text=b.querySelector("#g-text").value;w.price=+b.querySelector("#g-price").value||0;w.ml=+b.querySelector("#g-ml").value||10;w.count=Math.max(1,Math.min(6,+b.querySelector("#g-count").value||3));w.on=b.querySelector("#g-on").checked;w.btn=b.querySelector("#g-btn").value.trim()};
  const view=()=>`<h3>Подарочный набор</h3>
  <label style="display:flex;gap:10px;align-items:center;color:#f4efe6;font-size:16px"><input type="checkbox" id="g-on" ${w.on!==false?"checked":""} style="width:24px;height:24px"> Показывать набор на сайте</label>
  <label>Название</label><input type="text" id="g-title" value="${esc(w.title)}">
  <label>Подпись над названием</label><input type="text" id="g-sub" value="${esc(w.sub)}">
  <label>Описание</label><textarea id="g-text">${esc(w.text)}</textarea>
  <label>Текст кнопки</label><input type="text" id="g-btn" value="${esc(D.texts.gift_btn||"Выбрать три аромата")}">
  <div class="ed-row"><div style="flex:1"><label>Цена набора, ₸</label><input type="number" inputmode="numeric" id="g-price" value="${w.price}"></div><div style="flex:1"><label>Флаконов в наборе</label><input type="number" inputmode="numeric" id="g-count" value="${w.count}"></div><div style="flex:1"><label>Объём каждого, мл</label><input type="number" inputmode="numeric" id="g-ml" value="${w.ml}"></div></div>
  <label>Фото набора (первое показывается в корзине)</label><div class="ed-ph">${w.photos.map((k,i)=>`<div class="p"><img src="${esc(imgSrc(k))}" alt="" ${i?`data-main="${i}"`:""}><button data-phdel="${i}" aria-label="Убрать">✕</button>${i?"":"<i>главное</i>"}</div>`).join("")}<label class="add" style="margin:0"><input type="file" accept="image/*" id="g-file" multiple hidden>+ Фото</label></div><p class="mut">Нажмите на второе фото, чтобы сделать его главным.</p>
  <p class="ed-st" id="shst"></p>
  <div class="ed-row" style="margin-top:16px"><button class="eb grow" id="g-ok">Готово</button><button class="eb sec" id="g-x">Отмена</button></div>`;
  const bind=b=>{
    b.onclick=e=>{const t=e.target.closest("button,img[data-main]");if(!t)return;
      if(t.dataset.phdel!==undefined){read();if(w.photos.length<2)return;w.photos.splice(+t.dataset.phdel,1);rerender(view(),bind)}
      else if(t.dataset.main!==undefined){read();const[k]=w.photos.splice(+t.dataset.main,1);w.photos.unshift(k);rerender(view(),bind)}
      else if(t.id==="g-x")closeSheet();
      else if(t.id==="g-ok"){read();if(!w.title.trim()||!w.photos.length){$("#shst").className="ed-st err";$("#shst").textContent="Нужны название и фото.";return}const btn=w.btn;delete w.btn;Object.assign(S,w);if(btn&&btn!=="Выбрать три аромата")D.texts.gift_btn=btn;else delete D.texts.gift_btn;persist();closer&&closer();reload()}};
    const f=b.querySelector("#g-file");
    if(f)f.onchange=async()=>{read();const s=$("#shst");try{s.className="ed-st";s.textContent="Загружаю фото…";for(const file of f.files)w.photos.push(await upload(file))}catch(er){s.className="ed-st err";s.textContent=er.message;return}rerender(view(),bind)};
  };
  sheet(view(),bind);
}

// --- раздел каталога ---
function openFam(id){
  const f=D.fam.find(x=>x.id===id);if(!f)return;
  sheet(`<h3>Раздел «${esc(f.ru)}»</h3><label>Название раздела</label><input type="text" id="r-ru" value="${esc(f.ru)}"><label>Короткое название (на кнопке-фильтре)</label><input type="text" id="r-short" value="${esc(f.short_ru)}"><label>Описание (под названием раздела и на странице аромата)</label><textarea id="r-desc">${esc(f.desc_ru)}</textarea>
  <div class="ed-row" style="margin-top:16px"><button class="eb grow" id="r-ok">Готово</button><button class="eb sec" id="r-x">Отмена</button></div>
  <div class="ed-row" style="margin-top:10px"><button class="eb sec sm grow" id="r-up">▲ Раздел выше</button><button class="eb sec sm grow" id="r-down">▼ Раздел ниже</button></div>`,b=>{b.onclick=e=>{const t=e.target.closest("button");if(!t)return;
    if(t.id==="r-x")closeSheet();
    else if(t.id==="r-up"||t.id==="r-down"){const i=D.fam.indexOf(f),j=i+(t.id==="r-up"?-1:1);if(j<0||j>=D.fam.length){t.textContent="Дальше некуда";return}[D.fam[i],D.fam[j]]=[D.fam[j],D.fam[i]];persist();closer&&closer();reload()}
    else if(t.id==="r-ok"){f.ru=$("#r-ru").value.trim()||f.ru;f.short_ru=$("#r-short").value.trim()||f.ru;f.desc_ru=$("#r-desc").value.trim();persist();closer&&closer();reload()}}});
}
// --- тексты ---
const TEXT_NAMES={kicker:"Строка над заголовком",sub:"Строка под заголовком (сколько ароматов)",h1:"Главный заголовок",cat_h:"Заголовок каталога",cat_lead:"Подпись под каталогом",pick_h:"Заголовок рекомендаций",pick_lead:"Подпись рекомендаций",info_h:"Заголовок контактов",legal:"Мелкий текст внизу",promo:"Полоса акции",nav_cat:"Меню: каталог",nav_gift:"Меню: набор",nav_pick:"Меню: подбор",nav_info:"Меню: контакты",cta1:"Кнопка на главной (первая)",cta2:"Кнопка на главной (вторая)",wa_btn:"Кнопка WhatsApp в контактах",search_ph:"Подсказка в строке поиска",gift_btn:"Кнопка в блоке набора",promo_note:"Подсказка про акцию 2+1 (в окнах заказа)"};
function openText(key,el){
  const cur=D.texts[key]!=null&&D.texts[key]!==""?D.texts[key]:key==="search_ph"?el.querySelector("input").placeholder:el.innerHTML.replace(/<em>(.*?)<\/em>/g,"*$1*").replace(/<[^>]+>/g,"").replace(/&nbsp;/g," ").replace(/&amp;/g,"&").replace(/&lt;/g,"<").replace(/&gt;/g,">");
  sheet(`<h3>${esc(TEXT_NAMES[key]||"Текст")}</h3><label>Текст</label><textarea id="t-v">${esc(cur)}</textarea>${key==="h1"?'<p class="mut">Слова между звёздочками будут выделены золотым: *по запаху*.</p>':""}
  <div class="ed-row" style="margin-top:16px"><button class="eb grow" id="t-ok">Готово</button><button class="eb sec" id="t-x">Отмена</button></div>
  <div class="ed-row" style="margin-top:10px"><button class="eb sec sm grow" id="t-reset">Вернуть как было</button></div>`,b=>{
    b.onclick=e=>{const t=e.target.closest("button");if(!t)return;
      if(t.id==="t-x")closeSheet();
      else if(t.id==="t-reset"){delete D.texts[key];persist();closer&&closer();reload()}
      else if(t.id==="t-ok"){const v=$("#t-v").value.trim();if(v)D.texts[key]=v;else delete D.texts[key];persist();closer&&closer();reload()}}});
}

// ---------- фото ----------
const b64=bytes=>{let s="";for(let i=0;i<bytes.length;i+=0x8000)s+=String.fromCharCode.apply(null,bytes.subarray(i,i+0x8000));return btoa(s)};
const api=(path,opt={})=>fetch(`https://api.github.com/repos/${CFG.owner}/${CFG.repo}/${path}`,{...opt,headers:{Authorization:"Bearer "+CFG.token,Accept:"application/vnd.github+json",...(opt.body?{"Content-Type":"application/json"}:{})}});
async function putFile(path,base64,message,fileSha){
  const r=await api(`contents/${path}`,{method:"PUT",body:JSON.stringify({message,content:base64,branch:CFG.branch,...(fileSha?{sha:fileSha}:{})})});
  const j=await r.json().catch(()=>({}));
  if(!r.ok){const e=new Error(j.message||"Ошибка "+r.status);e.status=r.status;throw e}
  return j;
}
function shrink(file,max){return new Promise((res,rej)=>{const img=new Image();img.onerror=()=>rej(new Error("Не удалось открыть фото"));img.onload=()=>{const k=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight)),c=document.createElement("canvas");c.width=Math.round(img.naturalWidth*k);c.height=Math.round(img.naturalHeight*k);const g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.drawImage(img,0,0,c.width,c.height);c.toBlob(b=>b?res(b):rej(new Error("Не удалось сжать фото")),"image/jpeg",.85);URL.revokeObjectURL(img.src)};img.src=URL.createObjectURL(file)})}
const toDataURL=blob=>new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(blob)});
async function upload(file){
  const blob=await shrink(file,1000),name=`${Date.now().toString(36)}${Math.random().toString(36).slice(2,5)}.jpg`;
  await putFile(`noch/img/u/${name}`,b64(new Uint8Array(await blob.arrayBuffer())),"Админка: новое фото");
  const key="u/"+name;LOCAL[key]=await toDataURL(blob);return key;
}

// ---------- сохранение ----------
async function save(){
  const btn=$("#e-save");btn.disabled=true;status("Сохраняю…");
  D.shop.wa=String(D.shop.phone||"").replace(/\D/g,"").replace(/^8/,"7");
  try{
    const j=await putFile(FILE,b64(new TextEncoder().encode(JSON.stringify(D))),"Админка: изменения на сайте",SHA);
    SHA=j.content.sha;dirty=false;localStorage.removeItem("noch_draft");
    status("Сохранено. Сайт обновится через 1–2 минуты, потом обновите страницу сайта.","ok");btn.textContent="Сохранить на сайт";
  }catch(e){
    if(e.status===409||e.status===422)status("Данные изменились в другом месте. Откройте меню ⋯ → «Отменить все правки» и повторите.","err");
    else status("Не сохранилось: "+esc(e.message),"err");
  }
  btn.disabled=false;
}

// ---------- помощь и меню ----------
function openHelp(){
  sheet(`<h3>Как пользоваться</h3><div class="ed-help">
  <p>Это сам магазин. Всё, что обведено пунктиром, можно нажать и изменить.</p>
  <ol><li>Нажмите на то, что хотите поменять, и внесите правку в окне.</li><li>Нажмите «Готово». Правка появится на странице, но пока только у вас.</li><li>Внизу нажмите «Сохранить на сайт». Через 1–2 минуты обновите сайт, и клиенты увидят новое.</li></ol>
  <h4>Что где менять</h4><ul>
  <li><b>Аромат</b> (название, бренд, раздел, ноты, фото): нажмите на карточку.</li>
  <li><b>Топ и порядок</b>: на карточке слева внизу кнопки: звёздочка (★ делает аромат «ТОП», он встаёт первым в своём разделе и получает метку), стрелки ▲ ▼ двигают аромат выше или ниже. Порядок разделов: нажмите на заголовок раздела, кнопки «Раздел выше / ниже».</li>
  <li><b>Скрыть или показать аромат</b>: кнопка-глаз на фото карточки. Скрытый аромат клиенты не видят, например когда он закончился.</li>
  <li><b>Новый аромат</b>: кнопка «+ Аромат» внизу. Нужны название и хотя бы одно фото.</li>
  <li><b>Удалить аромат</b>: нажмите на карточку, затем «Удалить аромат».</li>
  <li><b>Подарочный набор</b>: нажмите на блок набора. Там цена, описание, фото и состав, можно выключить.</li>
  <li><b>Акция 2+1</b>: включается в «Контактах» (нажмите на блок контактов внизу).</li>
  <li><b>Цены</b>: нажмите на любую кнопку с ценой на карточке. Цены общие для всех ароматов.</li>
  <li><b>Телефон, адрес, Instagram</b>: нажмите на блок «Контакты» внизу страницы.</li>
  <li><b>Заголовки, кнопки и подписи</b> (меню, кнопки на главной, строка поиска, полоса акции): нажмите на сам текст.</li>
  <li><b>Название и описание раздела</b> (Женский, Мужской и т.д.): нажмите на заголовок раздела в каталоге.</li>
  <li><b>Описание аромата</b>: нажмите на карточку, поле «Описание аромата». Оно показывается на странице аромата.</li></ul>
  <h4>Если что-то пошло не так</h4><ul><li>Кнопка «⋯» внизу, «Отменить все правки» вернёт сайт к сохранённой версии.</li><li>Если пишет, что ключ не подошёл, выберите «Выйти из админки» и войдите снова.</li></ul></div>
  <div class="ed-row" style="margin-top:14px"><button class="eb grow" id="h-ok">Понятно</button></div>`,b=>{b.onclick=e=>{if(e.target.id==="h-ok")closeSheet()}});
}
function openMenu(){
  sheet(`<h3>Меню</h3><div style="display:grid;gap:10px;margin-top:12px">
  <button class="eb sec" id="m-help">Как пользоваться</button>
  <a class="eb" href="tools.html" id="m-dl" style="text-decoration:none;min-height:56px">Скачать админку на телефон</a>
  <a class="eb sec" href="./" id="m-site" style="text-decoration:none">Открыть сайт как видят клиенты</a>
  <button class="eb sec" id="m-refresh">Обновить админку (если вижу старое)</button>
  <button class="eb red" id="m-reset">Отменить все правки</button>
  <button class="eb red" id="m-out">Выйти из админки</button>
  <button class="eb sec" id="m-x">Закрыть</button></div>`,b=>{b.onclick=e=>{const t=e.target.closest("button");if(!t)return;
    if(t.id==="m-help"){closer&&closer();openHelp()}
    else if(t.id==="m-x")closeSheet();
    else if(t.id==="m-refresh"){t.textContent="Обновляю…";(async()=>{try{localStorage.removeItem("noch_draft");const rs=await navigator.serviceWorker?.getRegistrations();for(const r of rs||[])await r.unregister();for(const k of await caches.keys())await caches.delete(k)}catch(e){}location.replace(location.pathname+"?admin=1&r="+Date.now())})()}
    else if(t.id==="m-reset"){if(t.dataset.sure){localStorage.removeItem("noch_draft");closer&&closer();location.reload()}else{t.dataset.sure=1;t.textContent="Точно отменить? Нажмите ещё раз"}}
    else if(t.id==="m-out"){localStorage.removeItem("shop_gh");localStorage.removeItem("noch_draft");location.href="admin.html"}}});
}

// ---------- порядок ----------
function fam(id){const x=D.p.find(p=>p[0]===id);return x&&x[3]}
function move(id,dir){
  D.top=D.top||[];const f=fam(id);
  if(D.top.includes(id)){
    const ids=D.top.filter(t=>fam(t)===f),i=ids.indexOf(id),n=ids[i+dir];if(!n)return false;
    const a=D.top.indexOf(id),b=D.top.indexOf(n);[D.top[a],D.top[b]]=[D.top[b],D.top[a]];return true;
  }
  const idx=D.p.map((p,i)=>({id:p[0],f:p[3],i})).filter(o=>o.f===f&&!D.top.includes(o.id)),k=idx.findIndex(o=>o.id===id),n=idx[k+dir];if(!n)return false;
  const a=idx[k].i,b=n.i;[D.p[a],D.p[b]]=[D.p[b],D.p[a]];return true;
}
// ---------- клики ----------
document.addEventListener("click",e=>{
  const t=e.target;if(t.closest("#edui"))return;
  const stop=()=>{e.preventDefault();e.stopPropagation()};
  const ctl=t.closest("[data-ctl]");
  if(ctl){stop();const id=ctl.dataset.id,k=ctl.dataset.ctl;D.top=D.top||[];
    if(k==="star"){const i=D.top.indexOf(id);if(i<0)D.top.unshift(id);else D.top.splice(i,1);persist();reload();return}
    if(move(id,k==="up"?-1:1)){persist();reload()}else status("Дальше двигать некуда: аромат уже крайний в своём разделе.");return}
  const eye=t.closest("[data-eye]");
  if(eye){stop();const id=eye.dataset.eye,i=D.hidden.indexOf(id);i<0?D.hidden.push(id):D.hidden.splice(i,1);persist();decorate();return}
  if(t.closest("[data-qadd]")){stop();openPrices();return}
  if(t.closest("#gift")){stop();openGift();return}
  const c=t.closest("[data-p]");if(c){stop();openProduct(c.dataset.p);return}
  const gh=t.closest(".gh[data-fam]");if(gh){stop();openFam(gh.dataset.fam);return}
  if(t.closest(".search")){stop();openText("search_ph",t.closest(".search"));return}
  const tx=t.closest("[data-t]");if(tx){stop();openText(tx.dataset.t,tx);return}
  if(t.closest("#info,[data-wa],.phone,.fine")){stop();openShop();return}
  if(t.closest("[data-cart],[data-quick],.cartb,.bar"))stop();
},true);
$("#e-add").onclick=()=>openProduct(null);
$("#e-save").onclick=save;
$("#e-menu").onclick=openMenu;
window.addEventListener("beforeunload",e=>{if(dirty&&false){e.preventDefault()}});
})();

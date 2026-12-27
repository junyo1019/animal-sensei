// The sample of the star calendar (?sample=sky, only on a preview address or this computer; see SKY_SAMPLE in index.html).
// It has its own "today" and throwaway records, so days, weeks and a year can pass at the press of a button.
{ let now=today(); today=()=>now;
  const next=()=>{ now=daysFrom(now,1); if (new Date(now+"T12:00:00").getDay()===0) now=daysFrom(now,1); };   // the sample rests on Sundays
  const bar=document.createElement("div"); bar.id="skySample";
  bar.innerHTML=`<style>#skySample{position:fixed;left:0;right:0;bottom:0;z-index:80;display:flex;flex-wrap:wrap;gap:6px;justify-content:center;align-items:center;padding:8px 10px calc(8px + env(safe-area-inset-bottom,0px));background:#1F2A33;color:#fff;font-size:13px}#skySample button{background:#F7B500;color:#2B1E00;border-radius:999px;padding:9px 14px;font-size:14px;font-weight:800}#skySample button.q{background:#3C4B57;color:#fff}#skySample button[aria-pressed="true"]{outline:3px solid #fff}body.demo::after{display:none}body{padding-bottom:120px}body #sky{padding-bottom:72px}.clock .dial{display:none}@media(max-width:640px){#skySample span{width:100%;text-align:center}#skySample button{padding:9px 10px;font-size:13px}body #sky{padding-bottom:140px}body{padding-bottom:160px}}</style>
  <span lang="ja">見本(記録は残りません)</span>${WC_SAMPLE?`<button class="q" data-a="cards">ことばカード</button>`:""}<button class="q" data-art="1">絵 1</button><button class="q" data-art="2">絵 2</button><button class="q" data-art="3">絵 3</button><button data-a="read">読む を終える</button><button data-a="write">書く も終える</button><button data-a="6">6日分すすめる</button><button data-a="192">1年分</button><button class="q" data-a="0">最初から</button>`;
  document.body.appendChild(bar);
  const show=()=>{ renderStamp(); renderSkyCal(); }, look=()=>$("calBox").scrollIntoView({block:innerWidth<=700?"start":"center"});
  const day=(w)=>{ const log=dayLog(), d=log[now]||{}, L=visiblePassages(); d.read=true; d.g=gradeOf(); if (needKata()) delete d.nk; else d.nk=true; if (!d.story) d.story=L[skyCount()%L.length].title; if (w){ d.write=true; if (needKata()) d.kata=true; } log[now]=d; rstore.set("days",log); };
  bar.onclick=e=>{ const b=e.target.closest("button"); if (!b) return; if (b.dataset.art){ art(+b.dataset.art); if ($("sky").hidden) look(); else { skyInfo(); skyAsk(); } return; } const a=b.dataset.a, d=dayLog()[now]||{}; $("sky").hidden=true; if (a==="cards"){ wcOpen(); return; } if (wc.open) wcClose(); skyDay=null; skyMonth=null;
    if (a==="0"){ rstore.set("days",{}); show(); look(); return; }
    if (a==="write"){ if (!d.read) return; day(true); show(); look(); return; }
    if (skyCount()>=SKY_MAX){ skyOpen(false,true); return; }
    if (d.read) next(); if (a==="read") day(false); else for (let i=0;i<+a && skyCount()<SKY_MAX;i++){ if (i) next(); day(true); }
    show(); look(); skyOpen(true); if (a==="192") setTimeout(()=>{ if (!$("sky").hidden && !sky.far) skyToggle(); },4200); };
  const art=k=>{ skyArt=k; bar.querySelectorAll("[data-art]").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.art===k)); show(); };
  art(Math.min(3,Math.max(1,+(/[?&]art=(\d)/.exec(location.search)||[0,1])[1])));
  if (!WC_SAMPLE) setTimeout(look,600);   // with the word cards (?sample=sky&sample=cards) the app starts at the top
}

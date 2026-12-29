// The sample of the star calendar (?sample=sky, only on a preview address or this computer; see SKY_SAMPLE in index.html).
// It has its own "today" and throwaway records, so days, weeks and a year can pass at the press of a button.
{ let now=today(); today=()=>now;
  const next=()=>{ now=daysFrom(now,1); if (new Date(now+"T12:00:00").getDay()===0) now=daysFrom(now,1); };   // the sample rests on Sundays
  const bar=document.createElement("div"); bar.id="skySample";
  bar.innerHTML=`<style>#skySample{position:fixed;left:0;right:0;bottom:0;z-index:80;display:flex;flex-wrap:wrap;gap:6px;justify-content:center;align-items:center;padding:8px 10px calc(8px + env(safe-area-inset-bottom,0px));background:#1F2A33;color:#fff;font-size:13px}#skySample button{background:#F7B500;color:#2B1E00;border-radius:999px;padding:9px 14px;font-size:14px;font-weight:800}#skySample button.q{background:#3C4B57;color:#fff}body.demo::after{display:none}body{padding-bottom:120px}body #sky{padding-bottom:72px}.clock .dial{bottom:calc(84px + env(safe-area-inset-bottom,0px))}@media(max-width:640px){.clock .dial{bottom:calc(150px + env(safe-area-inset-bottom,0px))}#skySample span{width:100%;text-align:center}#skySample button{padding:9px 10px;font-size:13px}body #sky{padding-bottom:140px}body{padding-bottom:160px}}</style>
  <span lang="ja">見本(記録は残りません)</span>${WC_SAMPLE?`<button class="q" data-a="cards">ことばカード</button>`:""}<button data-a="read">読む を終える</button><button data-a="write">書く も終える</button><button data-a="6">6日分すすめる</button><button data-a="192">1年分</button><button class="q" data-a="0">最初から</button>`;
  const NAME=new URLSearchParams(location.search).get("name");
  if (NAME!==null){ bar.insertAdjacentHTML("beforeend","<style>@media(max-width:640px){#skySample{gap:4px;padding:5px 6px}#skySample span{display:none}#skySample button{padding:7px 8px!important;font-size:12px!important}}</style>");   // &name=…: the sample of the challenge and the sky named after the child
    bar.querySelectorAll("button").forEach(b=>b.remove());
    const N=[...new Set([NAME,"さくら","Christopher-James",""])].slice(0,4), add=(t,f,c)=>{ const b=document.createElement("button"); b.type="button"; b.textContent=t; if (c) b.className=c; b.onclick=f; bar.appendChild(b); return b; };
    const set=n=>{ profiles[who].name=n||"Player "+(who+1); store.set("pq.profiles",profiles); renderWho(); renderWcCard(); renderSkyCal(); }, top=()=>$("wcCard").scrollIntoView({block:"center"});
    N.forEach(n=>add(n?"名前: "+n:"名前なし",()=>{ set(n); top(); }));
    add("チャレンジの前",()=>{ const d=wcDay(); d.done=false; d.res=[]; renderWcCard(); $("wcCard").scrollIntoView({block:"center"}); },"q");
    add("終えた後",()=>{ wcDay().done=true; renderWcCard(); $("wcCard").scrollIntoView({block:"center"}); },"q");
    add("星空を見る",()=>{ const log={}; let k=now; for (let i=0;i<9;i++){ log[k]={read:true,write:true,kata:true,g:gradeOf(),story:visiblePassages()[i].title}; k=daysFrom(k,-1); } rstore.set("days",log); renderStamp(); renderSkyCal(); $("calBox").scrollIntoView({block:"center"}); },"q");
    set(NAME);
  }
  document.body.appendChild(bar);
  const show=()=>{ renderStamp(); renderSkyCal(); }, look=()=>$("calBox").scrollIntoView({block:innerWidth<=700?"start":"center"});
  const day=(w)=>{ const log=dayLog(), d=log[now]||{}, L=visiblePassages(); d.read=true; d.g=gradeOf(); if (needKata()) delete d.nk; else d.nk=true; if (!d.story) d.story=L[skyCount()%L.length].title; if (w){ d.write=true; if (needKata()) d.kata=true; } log[now]=d; rstore.set("days",log); };
  bar.onclick=e=>{ const b=e.target.closest("button"); if (!b || !b.dataset.a) return; const a=b.dataset.a, d=dayLog()[now]||{}; $("sky").hidden=true; if (a==="cards"){ wcOpen(); return; } if (wc.open) wcClose(); skyDay=null; skyMonth=null;
    if (a==="0"){ rstore.set("days",{}); show(); look(); return; }
    if (a==="write"){ if (!d.read) return; day(true); show(); look(); return; }
    if (skyCount()>=SKY_MAX){ skyOpen(false,true); return; }
    if (d.read) next(); if (a==="read") day(false); else for (let i=0;i<+a && skyCount()<SKY_MAX;i++){ if (i) next(); day(true); }
    show(); look(); skyOpen(true); if (a==="192") setTimeout(()=>{ if (!$("sky").hidden && !sky.far) skyToggle(); },4200); };
  const G=(/[?&]g=([1-6])\b/.exec(location.search)||[])[1]; if (G){ $("gradeSel").value=G; $("gradeSel").onchange(); }   // &g=1 opens the sample in that grade
  show(); if (!WC_SAMPLE) setTimeout(look,600);   // with the word cards (?sample=sky&sample=cards) the app starts at the top
}

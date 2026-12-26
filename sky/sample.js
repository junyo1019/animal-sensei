// The sample of Our Starry Sky (?sample=sky, only on a preview address or this computer; see SKY_SAMPLE in index.html).
// It adds study days to the throwaway records of the sample, so the sky can be seen growing without waiting a year.
{ const bar=document.createElement("div"); bar.id="skySample";
  bar.innerHTML=`<style>#skySample{position:fixed;left:0;right:0;bottom:0;z-index:80;display:flex;flex-wrap:wrap;gap:6px;justify-content:center;align-items:center;padding:8px 10px calc(8px + env(safe-area-inset-bottom,0px));background:#1F2A33;color:#fff;font-size:13px}#skySample button{background:#F7B500;color:#2B1E00;border-radius:999px;padding:9px 14px;font-size:14px;font-weight:800}#skySample button.q{background:#3C4B57;color:#fff}body.demo::after{display:none}body{padding-bottom:110px}body #sky{padding-bottom:72px}@media(max-width:560px){#skySample span{width:100%;text-align:center}#skySample button{padding:9px 10px;font-size:13px}body #sky{padding-bottom:92px}}</style>
  <span lang="ja">見本(記録は残りません)</span><button data-n="1">1日分を終える</button><button data-n="6">1週間分</button><button data-n="192">1年分</button><button class="q" data-n="0">最初から</button>`;
  document.body.appendChild(bar);
  bar.onclick=e=>{ const b=e.target.closest("button"); if (!b) return; const n=+b.dataset.n, log=n?dayLog():{}, g=gradeOf(); let k=Object.keys(log).length;
    const left=Math.min(n, SKY_MAX-skyCount()); for (let i=0;i<left;i++) log[daysFrom("2020-01-01",k++)]={read:true,g};
    rstore.set("days",log); renderSkyCard(); renderStamp(); skyOpen(left>0); if (n===192) setTimeout(()=>{ if (!$("sky").hidden && !sky.far) skyToggle(); },4200); }; }

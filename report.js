// The parent report. index.html fills it with the child's own records; guide/ shows the same page with sample numbers.
// d = { sample, name, level, days:[{label,full,part}], stories:[{date,title,acc,sec,pass}], stumbles:[[word,reading]], words, again:[[word,reading]], known, practising:[[word,reading]], wrote }
function parentReportHTML(d){
  const e=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const studied=d.days.filter(x=>x.full||x.part).length, words=l=>l.map(([w,r])=>`<span class="prw" lang="ja"><small>${e(r)}</small>${e(w)}</span>`).join("");
  const dot=x=>`<div class="prd ${x.full?"full":x.part?"part":""}"><i>${x.full?"✓":x.part?"–":""}</i>${e(x.label)}</div>`;
  return `<div class="prep">${d.sample?`<div class="prs">見本（数字は例です）</div>`:""}
  <div class="prh"><b>保護者レポート</b><span>${e(d.name)} · Level ${e(d.level)} · この7日間</span></div>
  <div class="prn"><div><b>${studied}<small>日</small></b>学習した日</div><div><b>${d.stories.length}<small>話</small></b>音読したお話</div><div><b>${d.wrote}<small>日</small></b>書く練習をした日</div><div><b>${d.words}<small>語</small></b>読めるようになった言葉<br>（これまで）</div>${d.level>=3?`<div><b>${d.known}<small>語</small></b>覚えた漢字の言葉<br>（これまで）</div>`:""}</div>
  <div class="prdays">${d.days.map(dot).join("")}</div><p class="prx">✓ は、読む練習と書く練習が終わった日です。– は、途中までの日です。</p>
  <h4>音読の記録</h4>${d.stories.length?`<table><tr><th>日</th><th>お話</th><th>聞き取れた言葉</th><th>時間</th></tr>${d.stories.map(s=>`<tr><td>${e(s.date)}</td><td lang="ja">${e(s.title)}</td><td>${s.acc==null?"保護者が確認":e(s.acc)+"%"}</td><td>${Math.floor(s.sec/60)}分${s.sec%60}秒</td></tr>`).join("")}</table>`:`<p>この7日間の記録は、まだありません。</p>`}
  <h4>音読でつまった言葉</h4><p>${d.stumbles.length?words(d.stumbles):"ありません。"}</p>
  <h4>ことばカードで練習中の言葉</h4><p>${d.again.length?words(d.again):"ありません。"}</p>${d.level>=3?`<h4>漢字チェックで練習中の漢字</h4><p>${d.practising.length?words(d.practising):"ありません。"}</p>`:""}
  <p class="prx">「聞き取れた言葉」は、マイクが聞き取った目安です。周りの音や話し方で変わります。</p></div>`;
}
(function(){ const s=document.createElement("style"); s.textContent=`
.prep{background:#fff;color:#1F2A33;border:2px solid #CFDDD0;border-radius:20px;padding:18px;font:600 15px/1.7 system-ui,-apple-system,"Hiragino Sans","Noto Sans JP",sans-serif}
.prep .prs{display:inline-block;background:#FFF6D6;color:#4A3300;border-radius:999px;padding:2px 14px;font-size:13px;margin-bottom:8px}
.prep .prh b{font-size:21px;display:block}.prep .prh span,.prep .prx{color:#566A5E;font-size:13px}.prep p{margin:4px 0;font-size:15px}
.prep .prn{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px;margin:14px 0}.prep .prn div{background:#EEF5EC;border-radius:14px;padding:10px 6px;text-align:center;font-size:13px;line-height:1.5}
.prep .prn b{display:block;font-size:30px;line-height:1.2}.prep .prn b small{font-size:14px}
.prep .prdays{display:grid;grid-template-columns:repeat(7,1fr);gap:6px;text-align:center;font-size:13px}
.prep .prd i{display:flex;align-items:center;justify-content:center;font-style:normal;font-weight:800;width:34px;height:34px;margin:0 auto 2px;border-radius:50%;border:2px solid #CFDDD0;box-sizing:border-box}
.prep .prd.full i{background:#2B7D49;border-color:#2B7D49;color:#fff}.prep .prd.part i{border-color:#2B7D49;color:#2B7D49}
.prep h4{font-size:16px;margin:16px 0 2px}.prep table{width:100%;border-collapse:collapse;font-size:14px}.prep th,.prep td{text-align:left;padding:6px 4px;border-bottom:1px solid #CFDDD0;vertical-align:top}.prep th{font-size:12px;color:#566A5E}
.prep .prw{display:inline-block;text-align:center;font-size:20px;line-height:1.3;margin:2px 14px 4px 0}.prep .prw small{display:block;font-size:11px;color:#566A5E}
#repBox{position:fixed;inset:0;z-index:95;background:rgba(31,42,51,.5);overflow:auto;padding:18px 12px}#repBox>div{max-width:720px;margin:0 auto}
#repBox .prc{display:block;margin:12px auto;background:#fff;color:#1F2A33;border-radius:999px;padding:12px 28px;font-size:16px;font-weight:800}
@media (max-width:520px){.prep{padding:14px 12px}.prep .prn{grid-template-columns:1fr 1fr}}`; document.head.appendChild(s); })();

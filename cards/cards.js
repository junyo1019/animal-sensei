// ==================== Word cards: two minutes of yesterday's words before today's story ====================
// A word read right comes back after 3 days and again a week after the first time, then it is learned.
// Only the mic can say a word was read: no button counts as reading. Where the mic can't hear, the child goes on with "Next";
// that word gets no star and is not counted, it just comes back in 3 days (at most three times).
// A word not read yet comes back the next day. After three misses it is shown inside its sentence from the story.
// Grades 1-2: word cards every day, no kanji check. Grade 3: cards and kanji check take turns. Grades 4-6: kanji check 4 days out of 5.
const WC_MAX=5, WC_NEW=3, WC_WAIT=[3,4], WC_SENT=3;
const WC_KANJI={3:n=>n%2===0, 4:n=>n%5!==4, 5:n=>n%5!==4, 6:n=>n%5!==4};   // n: how many days this child has studied before today
const WC_IC={
  cards:'<rect x="5" y="13" width="26" height="29" rx="4"/><path d="M14 13V9a4 4 0 0 1 4-4h21a4 4 0 0 1 4 4v23a4 4 0 0 1-4 4h-8"/><path d="M12 24h12M12 31h8"/>',
  mic:'<rect x="17" y="5" width="14" height="24" rx="7"/><path d="M10 23a14 14 0 0 0 28 0M24 37v7M17 44h14"/>',
  sound:'<path d="M7 18v12h8l11 9V9L15 18z"/><path d="M32 17a10 10 0 0 1 0 14M37 11a18 18 0 0 1 0 26"/>',
  ok:'<path d="M9 25l10 10 20-22"/>', later:'<path d="M40 24a16 16 0 1 1-5-11.600"/><path d="M36 5v9h-9"/>', close:'<path d="M12 12l24 24M36 12L12 36"/>',
  star:'<path d="M24 6l5.500 11.500 12.500 1.700-9.200 8.700 2.300 12.500L24 34.300l-11.100 6.100 2.300-12.500L6 19.200l12.500-1.700z"/>'};
const wcIcon=k=>`<svg class="wci ${k}" viewBox="0 0 48 48" aria-hidden="true">${WC_IC[k]}</svg>`;

function wcStudied(){ const t=today(); return Object.entries(dayLog()).filter(([d,x])=>d<t && x && x.read).length; }
function wcKanjiDay(){ const f=WC_KANJI[gradeOf()]; return !!f && f(wcStudied()); }
function wcKnown(){ return Object.values(rstore.get("wc",{})).filter(x=>x.n>0).length; }

// ?sample=cards on a preview address: the first story's cards right away; nothing is saved
const WC_SAMPLE=/[?&]sample=cards/.test(location.search) && /^localhost$|\.animal-sensei\.pages\.dev$/.test(location.hostname) ? {} : null;
// today's cards: chosen once a day, so the list and the 15-minute plan stay the same all day
function wcDay(){
  const t=today(), g=gradeOf();
  if (WC_SAMPLE) return WC_SAMPLE[g]=WC_SAMPLE[g]||{date:t, g, sample:true, kanji:g>2, res:[], done:false, list:Object.entries(window.WORD_CARDS).filter(([id])=>id===visiblePassages()[0].id).flatMap(([id,ws])=>ws.map(([w,r,en,k])=>({w,r,en,k:k||"",p:id})))};
  let d=rstore.get("wcDay",null);
  if (d && d.date===t && d.g===g) return d;
  d={date:t, g, kanji:wcKanjiDay(), list:wcPick(g), res:[], done:false}; rstore.set("wcDay",d); return d;
}
function wcPick(g){
  const st=rstore.get("wc",{}), t=today(), list=[], has=w=>list.some(c=>c.w===w);
  if (document.body.classList.contains("gfree")) return list;   // the free look has no word cards
  const known=Object.entries(st).map(([w,x])=>({w,...x})).filter(x=>x.g===g && x.due && x.due<=t);
  const add=(c,max)=>{ if (list.length<max && !has(c.w)) list.push({w:c.w, r:c.r, en:c.en, k:c.k||"", p:c.p||""}); };
  const missed=known.filter(x=>!x.n).sort((a,b)=>b.miss-a.miss), again=known.filter(x=>x.n).sort((a,b)=>(b.miss-a.miss)||(a.due<b.due?-1:1));
  if (wcKanjiDay()){ missed.forEach(c=>add(c,2)); return list; }
  missed.forEach(c=>add(c,3));
  const fresh=[];
  // words the child tapped for help in a story come first
  for (const c of Object.values(rstore.get("cards",{}))) if (c.due<=t && c.last!==t && c.streak<3){ const w=g<=2?kataToHira(c.r):c.s; if (!st[w]) fresh.push({w, r:c.r, en:c.en, k:g<=2?c.s:""}); }
  fresh.splice(2);
  const read=visiblePassages().map(p=>({id:p.id, d:rstore.get("sess."+p.id,[]).map(s=>s.date).filter(x=>x<t).sort().pop()})).filter(x=>x.d).sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:0).slice(0,2);
  for (const s of read) for (const [w,r,en,k] of (window.WORD_CARDS||{})[s.id]||[]) if (!st[w]) fresh.push({w,r,en,k,p:s.id});
  const n=list.length+WC_NEW; fresh.forEach(c=>add(c,Math.min(WC_MAX,n)));
  again.forEach(c=>add(c,WC_MAX)); fresh.forEach(c=>add(c,WC_MAX));
  return list;
}
function wcRecord(c, ok){
  const st=rstore.get("wc",{}), x=st[c.w]||{r:c.r, en:c.en, k:c.k, p:c.p, n:0, miss:0}; x.g=gradeOf(); x.last=today();
  if (ok===null){ x.h=(x.h||0)+1; x.due=x.h<3?kqAddDays(today(),3):null; }
  else if (ok){ const wait=WC_WAIT[x.n]; x.n++; x.due=wait?kqAddDays(today(),wait):null; }   // no date: learned
  else { x.n=0; x.miss++; x.due=kqAddDays(today(),1); }
  st[c.w]=x; rstore.set("wc",st);
}
// the sentence of the story the word comes from (grades 1-2: all in hiragana, like the card)
function wcSentence(c){
  const P=allPassages().find(p=>p.id===c.p); if (!P) return "";
  for (const sn of kqSentences(P)){ const s=sn.map(o=>gradeOf()<=2?(o.r||o.s):o.s).join("").replace(/\n/g," ").replace(/　/g,"").trim(), i=s.indexOf(c.w); if (i>=0) return esc(s.slice(0,i))+"<b>"+esc(c.w)+"</b>"+esc(s.slice(i+c.w.length)); }
  return "";
}
function wcHeard(c, text){ const t=canon(normHeard(text)).replace(/[\s、。「」！？]/g,""), w=c.w.replace(/\s/g,""); return kanaHit(w,t).at>=0 || t.includes(canon(w)) || t.includes(c.r.replace(/\s/g,"")) || (!!c.k && t.includes(canon(c.k))); }

const wc={ i:0, rec:null, open:false, d:null };
// Grades 3-6: on a kanji day the kanji check is the Daily Challenge too (after the words that were missed, if there are any).
// On the very first day there is no kanji to ask before the first story, so it comes after reading and holds nothing up.
const wcKjDay=()=>gradeOf()>=3 && wcDay().kanji && !WC_SAMPLE && !document.body.classList.contains("gfree");
const wcKj=()=>wcKjDay() && kqRead().length>0;
const wcKjDone=()=>!!rstore.get("kqDays",{})[today()];
const wcFirst=()=>wcDay().list.length>0 || (wcKj() && wcStudied()>0);   // the challenge opens the lesson
const wcWords=()=>{ const d=wcDay(); return d.list.length>0 && !d.done; };
function wcPending(){ return wcWords() || (wcKj() && wcStudied()>0 && !wcKjDone()); }
function wcGoOn(first){ if (clk && !clk.paused && PLAN[clk.step].id==="cards") gotoStep(clk.step+1); if (first) autoRead(); }
function wcOpen(){ const d=wcDay(); if (wcKj() && !wcWords() && (!d.list.length || !wcKjDone())){ kqOpen(); return; } if (!d.list.length) return; try{ stopShadow(); stopWordListen(); }catch(e){} wc.d=d; wc.practice=d.done||!!d.sample; wc.i=d.done?0:d.res.length; wc.res=d.done?[]:d.res.slice(); wc.open=true; $("wc").hidden=false; wcFront(); }
function wcStopMic(){ if (wc.rec){ try{ wc.rec.onend=null; wc.rec.abort(); }catch(e){} wc.rec=null; } }
function wcClose(){ wcStopMic(); try{ speechSynthesis.cancel(); }catch(e){} wc.open=false; $("wc").hidden=true; renderWcCard(); }
function wcHead(){ return `<div class="wctop"><div class="wcstars" aria-label="Card ${wc.i+1} of ${wc.d.list.length}">${wc.d.list.map((c,i)=>`<i class="${wc.res[i]?"on":""}${i===wc.i?" now":""}">${wcIcon("star")}</i>`).join("")}</div><button type="button" class="wcx" id="wcX" aria-label="Close">${wcIcon("close")}</button></div>`; }
function wcFront(){
  const c=wc.d.list[wc.i], b=$("wcp"); if (!c){ wcEnd(); return; }
  const miss=(rstore.get("wc",{})[c.w]||{}).miss||0, sent=miss>=WC_SENT?wcSentence(c):"";
  b.innerHTML=wcHead()+`<p class="wclead">Read it out loud</p>${sent?`<div class="wcsent" lang="ja">${sent}</div>`:`<div class="wcword" lang="ja">${esc(c.w)}</div>`}
    <div class="wcrow">${SR?`<button type="button" class="go" id="wcMic">${wcIcon("mic")}Say it</button>`:""}<button type="button" id="wcSkip"${SR?" hidden":""}>${wcIcon("sound")}Next</button><button type="button" id="wcNo">${wcIcon("later")}Not yet</button></div><p class="wcmsg" id="wcMsg"></p>`;
  $("wcX").onclick=wcClose; $("wcSkip").onclick=()=>wcBack(null); wc.tries=0; $("wcNo").onclick=()=>wcBack(false); if (SR) $("wcMic").onclick=()=>wcListen(c);
}
function wcListen(c){
  wcStopMic(); const msg=t=>{ const m=$("wcMsg"); if (m) m.textContent=t; }, noMic=()=>{ wc.rec=null; msg("The mic can't listen here. Say it, then tap Next."); const k=$("wcSkip"); if (k) k.hidden=false; };
  try{ audioMode("auto"); const r=new SR(); wc.rec=r; r.lang="ja-JP"; r.interimResults=true; r.maxAlternatives=3; let got=false;
    r.onresult=e=>{ for (let i=e.resultIndex;i<e.results.length;i++) for (let j=0;j<e.results[i].length;j++) if (!got && wcHeard(c,e.results[i][j].transcript)){ got=true; wcBack(true); return; } };
    r.onerror=e=>{ if (e.error!=="no-speech" && e.error!=="aborted") noMic(); };
    r.onend=()=>{ if (wc.rec===r){ wc.rec=null; msg("I didn't catch it. Say it one more time!"); if (++wc.tries>=3) $("wcSkip").hidden=false; } };
    r.start(); msg("Listening…");
  }catch(e){ noMic(); }
}
function wcBack(ok){
  wcStopMic(); const c=wc.d.list[wc.i], b=$("wcp"), pic=c.p?artURL(c.p):""; if (wc.res[wc.i]!==undefined) return; wc.res[wc.i]=ok;
  if (!wc.practice){ wcRecord(c,ok); wc.d.res=wc.res.slice(); rstore.set("wcDay",wc.d); }
  if (ok) kqSnd.ok();
  b.innerHTML=wcHead()+`<p class="wclead">${ok?"You read it!":ok===null?"Listen. Did you say it the same way?":"Listen. It will come back tomorrow."}</p><div class="wcword" lang="ja">${esc(c.w)}</div>
    ${kqHasKanji(c.w)?`<div class="wcread" lang="ja">${esc(c.r)}</div>`:""}${pic?`<div class="wcmean"><img src="${esc(pic)}" alt=""></div>`:""}
    <p class="wclead">Now say it one more time</p><div class="wcrow"><button type="button" id="wcHear">${wcIcon("sound")}Listen again</button><button type="button" class="go" id="wcNext">${wcIcon("ok")}Done</button></div>`;
  const im=b.querySelector(".wcmean img"); if (im) im.onerror=()=>im.remove();
  const say=()=>speakJaThen(c.r); $("wcX").onclick=wcClose; $("wcHear").onclick=say; $("wcNext").onclick=()=>{ try{ speechSynthesis.cancel(); }catch(e){} wc.i++; wcFront(); };
  setTimeout(say, ok?450:100);
}
function wcEnd(){
  const right=wc.res.filter(Boolean).length, n=wc.d.list.length, known=wcKnown();
  if (!wc.practice){ wc.d.done=true; rstore.set("wcDay",wc.d); try{ markDay("cards"); }catch(e){} }
  wc.d.done=true;
  $("wcp").innerHTML=wcHead()+`<div class="wcword end">${right} / ${n}</div><p class="wclead">${right===n?"You read them all!":"Good work! The others will come back."}</p>${known?`<p class="wcknown">Words you can read: <b>${known}</b></p>`:""}<div class="wcrow"><button type="button" class="go" id="wcGo">${wcKj()&&!wcKjDone()?"Next: kanji":"Today's story"}</button></div>`;
  $("wcX").onclick=wcClose; if (right===n) kqSnd.win();
  $("wcGo").onclick=()=>{ const first=!wc.practice||!!wc.d.sample; wcClose(); if (wcKj() && !wcKjDone()){ kqOpen(); return; } wcGoOn(first); };
}
function renderWcCard(){
  const box=$("wcCard"); if (!box) return; const d=wcDay(), n=d.list.length, known=wcKnown(), kjDay=wcKjDay(), kj=wcKj(), kjLeft=kj && !wcKjDone(), words=wcWords(); box.hidden=!n && d.kanji && !kjDay;
  const k=known?` · ${known} words you can read`:"";
  $("wcCardTx").innerHTML=`<b>Daily Challenge</b>${words?"Do you remember yesterday's words?":kjLeft?"Do you remember your kanji?":kj?"Done today"+(kqMastered()?` · ${kqMastered()} kanji mastered`:""):n?"Done today"+k:kjDay?"Read today's story first. Then your challenge opens":"Your first cards come tomorrow, from today's story"}`;
  const call=words || kjLeft; box.classList.toggle("call",call); if (call) $("wcPeek").innerHTML=`<span class="m"><i></i><i></i></span><span class="tail"></span><span class="say">${esc(kidName()?kidName()+", ready?":"Ready?")}</span>`;
  $("wcStart").hidden=!n && !kj; $("wcStart").textContent=call?"Start":"Practice again";
}
$("wcCardIc").innerHTML=wcIcon("cards"); $("wcStart").onclick=wcOpen;
setInterval(()=>$("wcCard").classList.toggle("still",!!(reading||shadowOn)),500);   // nothing moves while the child reads
document.addEventListener("visibilitychange",()=>{ if (document.visibilityState==="visible" && !wc.open) renderWcCard(); });   // a new day in a page left open: orange again
renderKqCard(); planLine(); renderSteps();

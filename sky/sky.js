// ==================== Our Starry Sky: one star a day, one constellation every 6 study days ====================
// Nothing new is saved: the stars are counted from the day log (a day with today's reading done = one star), so records made
// before this existed count too, and the family sync works as it is. A missed day never takes a star away.
// Every grade has its own sky with 32 constellations (192 stars, about one school year of stories).
// Pictures: stickers.webp is a sheet of 8 x 4 cells, coloured in crayon and cut out with a white edge, in the order of SKY_FIG; faces.webp has the first five, the friends, larger. prize.webp has a gold star, a crown, gold rays and rays of many colours. friends1 to friends4.webp are the friends who have come so far. land.jpg is made from the strokes of the story picture g2w07c; the stars are not drawn in crayon, they are light (skySprite); friends.webp is the five friends from behind, Macha coloured as in the hand-drawn back view.
const SKY_FIG=[   // [Japanese, reading, English, the six stars inside the cell (0 to 1)]; the first five are the friends
 ["ララ","ララ","Lala the rabbit",[[0.267,0.124],[0.423,0.434],[0.609,0.092],[0.807,0.656],[0.527,0.924],[0.218,0.656]]],
 ["マチャ","マチャ","Macha the panda",[[0.176,0.111],[0.494,0.211],[0.83,0.167],[0.884,0.609],[0.476,0.89],[0.153,0.609]]],
 ["ゴン","ゴン","Gon the bear",[[0.232,0.149],[0.504,0.232],[0.802,0.218],[0.835,0.579],[0.481,0.894],[0.1,0.596]]],
 ["ソラ","ソラ","Sora the cat",[[0.282,0.092],[0.569,0.261],[0.872,0.182],[0.903,0.623],[0.479,0.937],[0.086,0.583]]],
 ["ピヨ","ピヨ","Piyo the chick",[[0.56,0.108],[0.909,0.51],[0.737,0.883],[0.516,0.927],[0.296,0.883],[0.099,0.51]]],
 ["鈴","すず","bell",[[0.178,0.408],[0.315,0.105],[0.645,0.069],[0.864,0.589],[0.717,0.861],[0.421,0.925]]],
 ["凧","たこ","kite",[[0.267,0.365],[0.499,0.068],[0.735,0.367],[0.546,0.622],[0.485,0.931],[0.461,0.766]]],
 ["折り鶴","おりづる","paper crane",[[0.07,0.377],[0.264,0.363],[0.829,0.217],[0.929,0.528],[0.531,0.782],[0.326,0.548]]],
 ["船","ふね","boat",[[0.382,0.365],[0.493,0.068],[0.676,0.481],[0.799,0.916],[0.457,0.931],[0.156,0.78]]],
 ["鯉","こい","carp",[[0.067,0.516],[0.27,0.392],[0.481,0.286],[0.917,0.381],[0.913,0.672],[0.424,0.715]]],
 ["富士山","ふじさん","Mt. Fuji",[[0.44,0.333],[0.699,0.481],[0.928,0.664],[0.369,0.62],[0.069,0.664],[0.208,0.569]]],
 ["おにぎり","おにぎり","rice ball",[[0.211,0.411],[0.493,0.124],[0.792,0.414],[0.901,0.811],[0.484,0.865],[0.082,0.793]]],
 ["傘","かさ","umbrella",[[0.248,0.256],[0.498,0.125],[0.747,0.262],[0.931,0.477],[0.441,0.876],[0.068,0.467]]],
 ["灯台","とうだい","lighthouse",[[0.494,0.068],[0.575,0.503],[0.679,0.929],[0.5,0.754],[0.492,0.925],[0.318,0.925]]],
 ["どんぐり","どんぐり","acorn",[[0.191,0.43],[0.492,0.067],[0.805,0.435],[0.733,0.728],[0.504,0.93],[0.274,0.728]]],
 ["紅葉","もみじ","maple leaf",[[0.097,0.347],[0.483,0.068],[0.902,0.363],[0.778,0.709],[0.479,0.929],[0.204,0.693]]],
 ["桜","さくら","cherry blossom",[[0.105,0.375],[0.56,0.076],[0.895,0.344],[0.846,0.771],[0.582,0.896],[0.278,0.899]]],
 ["雪だるま","ゆきだるま","snowman",[[0.488,0.068],[0.716,0.274],[0.755,0.624],[0.524,0.931],[0.308,0.855],[0.243,0.64]]],
 ["バス","バス","bus",[[0.148,0.302],[0.47,0.298],[0.797,0.291],[0.932,0.648],[0.501,0.618],[0.071,0.648]]],
 ["ロケット","ロケット","rocket",[[0.361,0.351],[0.496,0.068],[0.618,0.261],[0.646,0.488],[0.718,0.931],[0.281,0.923]]],
 ["本","ほん","book",[[0.076,0.25],[0.62,0.179],[0.919,0.419],[0.925,0.807],[0.498,0.82],[0.071,0.811]]],
 ["鍵","かぎ","key",[[0.327,0.291],[0.479,0.069],[0.68,0.269],[0.667,0.751],[0.482,0.932],[0.452,0.717]]],
 ["貝","かい","seashell",[[0.088,0.405],[0.51,0.1],[0.81,0.228],[0.927,0.53],[0.714,0.895],[0.288,0.897]]],
 ["蝶","ちょう","butterfly",[[0.133,0.159],[0.897,0.168],[0.821,0.498],[0.807,0.841],[0.186,0.835],[0.166,0.492]]],
 ["鯨","くじら","whale",[[0.068,0.497],[0.649,0.28],[0.93,0.29],[0.742,0.565],[0.48,0.717],[0.248,0.654]]],
 ["亀","かめ","turtle",[[0.239,0.359],[0.515,0.229],[0.932,0.296],[0.847,0.748],[0.48,0.646],[0.071,0.611]]],
 ["西瓜","すいか","watermelon",[[0.272,0.423],[0.475,0.082],[0.709,0.408],[0.925,0.744],[0.513,0.913],[0.085,0.775]]],
 ["向日葵","ひまわり","sunflower",[[0.257,0.29],[0.499,0.068],[0.742,0.292],[0.704,0.622],[0.481,0.93],[0.267,0.62]]],
 ["三日月","みかづき","crescent moon",[[0.126,0.537],[0.248,0.206],[0.573,0.068],[0.872,0.697],[0.654,0.903],[0.301,0.855]]],
 ["梟","ふくろう","owl",[[0.28,0.08],[0.697,0.068],[0.749,0.56],[0.663,0.849],[0.416,0.929],[0.252,0.52]]],
 ["手紙","てがみ","letter",[[0.074,0.472],[0.261,0.182],[0.923,0.184],[0.928,0.813],[0.506,0.813],[0.085,0.82]]],
 ["風車","かざぐるま","pinwheel",[[0.237,0.278],[0.511,0.068],[0.76,0.247],[0.733,0.54],[0.511,0.931],[0.352,0.578]]]
];
const SKY_STEP=6, SKY_WEEKS=32, SKY_MAX=SKY_STEP*SKY_WEEKS, SKY_W=2480, SKY_H=1000, SKY_CELL=236;
const SKY_FRIEND_WEEKS=[0,8,16,24,31], SKY_ROWS=[[1,3,0,2],[0,2,3,1],[2,0,1,3],[3,1,2,0],[1,3,0,2],[2,0,3,1],[1,3,2,0],[3,0,2,1]];
const SKY_TINT=[null,null,"#6A4BD0","#2F6BE0","#8A4FC0","#2F86B0","#3F4FC0"];   // the colour of the dusk, by grade (grade 1: as painted)
function skyDayGrade(d){ if (d.g) return d.g; const m=/\(Grade (\d)\)/.exec(d.story||""); return m ? +m[1] : gradeOf(); }   // older days: the grade is in the story title
function skyCount(){ const g=gradeOf(); return Math.min(SKY_MAX, Object.values(dayLog()).filter(d=>d.read && skyDayGrade(d)===g).length); }
function skyFig(week, g){   // which picture appears in a week: a friend every eighth week, the others in a different order in each grade
  const f=SKY_FRIEND_WEEKS.indexOf(week); if (f>=0) return (f+g-1)%5;
  return 5+(week-SKY_FRIEND_WEEKS.filter(w=>w<week).length+(g-1)*5)%27; }
function skyPlace(week){ const c=week>>2, r=SKY_ROWS[c][week&3]; return [190+c*300+((week*53)%7-3)*8, 135+r*240+((week*37)%7-3)*6]; }
function skyStar(week, i, g){ const [x,y]=skyPlace(week), p=SKY_FIG[skyFig(week,g)][3][i]; return [x+(p[0]-.5)*SKY_CELL, y+(p[1]-.5)*SKY_CELL]; }
function skyLeft(n){ return SKY_STEP-n%SKY_STEP; }
function skyDays(k){ return k+" more day"+(k===1?"":"s"); }

// ---- the calendar at the bottom of the Read page: the days of a month as stars, and the constellation they are making
let skyMonth=null, skyDay=null;   // the month shown ("2026-12"; null = this month) and the day tapped
function skyStars(){ const g=gradeOf(); return Object.entries(dayLog()).filter(([k,d])=>d.read && skyDayGrade(d)===g).map(([k])=>k).sort().slice(0,SKY_MAX); }   // the days of this grade's stars, oldest first
let skyArt=1;   // the prize for a finished constellation: 1 a gold star medal, 2 fireworks and friends who gather, 3 a sticker book
const skyDone=n=>Math.floor(n/SKY_STEP), skyPals=n=>skyArt===2?Math.min(5,1+skyDone(n)):5, skyAt=f=>`${(f%8)/7*100}% ${(f>>3)/3*100}%`;
const skyPalsFile=k=>`sky/friends${k<5?k:""}.webp?v=${APP_VER}`;
const SKY_FIRE=[[.15,.2,.5],[.87,.15,.44],[.1,.68,.36],[.92,.6,.4],[.5,.02,.34]];   // where the fireworks open round the picture: x, y, size
const SKY_STAR=`<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 4l6 13 14 1.7-10.4 9.7 2.8 14L24 35.4 11.6 42.4l2.8-14L4 18.7 18 17z"/></svg>`;
function skyCalendar(){
  const log=dayLog(), now=today(), cur=now.slice(0,7), ym=skyMonth||cur, [y,m]=ym.split("-").map(Number), g=gradeOf(), stars=skyStars(), nth=new Map(stars.map((k,i)=>[k,i]));
  const first=Object.keys(log).sort()[0]||now, lead=new Date(y,m-1,1).getDay(), days=new Date(y,m,0).getDate(), rows=Math.ceil((lead+days)/7), key=d=>`${ym}-${String(d).padStart(2,"0")}`;
  let cells="", lines=""; const at=k=>{ const p=lead+(+k.slice(8))-1; return [p%7+.5,(p/7|0)+.6]; };
  for (let i=0;i<lead;i++) cells+="<span></span>";
  for (let d=1;d<=days;d++){ const k=key(d), v=log[k], n=nth.get(k), full=dayFull(v), fin=n!=null && n%SKY_STEP===SKY_STEP-1, any=v&&(v.read||v.write||v.kata), f=fin?skyFig(n/SKY_STEP|0,g):0;
    const say=`${niceDate(k)}${full?", all done":v&&v.read?", read":any?", started":""}${fin?", constellation finished: "+SKY_FIG[f][2]:""}`;
    const cls=`d${full?" full":v&&v.read?" read":any?" some":""}${fin?" fin":""}${k===now?" today":k>now?" off":""}`, in_=`<b>${d}</b>${any?`<i${fin?` style="--at:${skyAt(f)}"`:""}>${fin?"":SKY_STAR}</i>`:""}`;
    cells+=any?`<button type="button" class="${cls}" data-day="${k}" aria-label="${esc(say)}" aria-pressed="${skyDay===k}">${in_}</button>`:`<span class="${cls}">${in_}</span>`; }
  // a line joins the stars of one constellation; where the week or the month turns, it runs out at the edge and comes in again
  const seg=(a,b)=>{ lines+=`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`; };
  stars.forEach((k,i)=>{ if (i%SKY_STEP===0) return; const p=stars[i-1], inK=k.startsWith(ym), inP=p.startsWith(ym); if (!inK && !inP) return;
    const a=inP&&at(p), b=inK&&at(k); if (a&&b&&(a[1]===b[1])) seg(a,b); else { if (a) seg(a,[7,a[1]]); if (b) seg([0,b[1]],b); } });
  return `<div class="skycal art${skyArt}" style="--fig:url(sky/stickers.webp?v=${APP_VER});--prize:url(sky/prize.webp?v=${APP_VER})"><div class="mon"><h2>Our Starry Sky</h2><div class="mhd"><button type="button" data-mon="-1" aria-label="Month before"${ym<=first.slice(0,7)?" disabled":""}>‹</button><span>${MONTHS[m-1]} ${y}</span><button type="button" data-mon="1" aria-label="Next month"${ym>=cur?" disabled":""}>›</button></div>
    <div class="dow" aria-hidden="true">${["S","M","T","W","T","F","S"].map(w=>`<span>${w}</span>`).join("")}</div>
    <div class="days"><svg viewBox="0 0 7 ${rows}" preserveAspectRatio="none" stroke="#8FB0DC" stroke-width=".035" opacity=".8" aria-hidden="true">${lines}</svg>${cells}</div></div>${skyNowBox(log,stars.length,g)}</div>`;
}
function skyNowBox(log, n, g){   // the right side: how far today is, and the constellation being made (or the day that was tapped)
  const t=log[today()]||{}, pick=skyDay&&log[skyDay], idx=pick?skyStars().indexOf(skyDay):-1, wk=pick&&idx>=0 ? idx/SKY_STEP|0 : n===0||n>=SKY_MAX||(n%SKY_STEP===0&&t.read) ? Math.max(0,Math.ceil(n/SKY_STEP)-1) : n/SKY_STEP|0;
  const have=Math.min(SKY_STEP,n-wk*SKY_STEP), full=have===SKY_STEP, f=SKY_FIG[skyFig(wk,g)], P=f[3].map(p=>[p[0]*200,p[1]*200]), on=P.slice(0,have), i=skyFig(wk,g);
  const mark=(ok,w)=>`<span>${ok?"✔":"○"} ${w}</span>`, steps=d=>`<div class="did">${mark(d.read,"Read")}${mark(d.write,"Write")}${(d===t?needKata():!d.nk)?mark(d.kata,"Katakana"):""}</div>`;
  const cut=(file,W,H,x,y,s,cx,cy,k)=>`<svg x="${cx-k/2}" y="${cy-k/2}" width="${k}" height="${k}" viewBox="${x} ${y} ${s} ${s}"><image href="sky/${file}.webp?v=${APP_VER}" width="${W}" height="${H}"/></svg>`, prize=(c,x,y,k)=>cut("prize",1920,480,c*480,0,480,x,y,k), pic=(x,y,k)=>i<5?cut("faces",3600,720,i*720,0,720,x,y,k):cut("stickers",3200,1600,i%8*400,(i>>3)*400,400,x,y,k);
  const book=skyArt===3?`<div class="book" role="img" aria-label="${skyDone(n)} of ${SKY_WEEKS} stickers">${Array.from({length:SKY_WEEKS},(_,w)=>w<skyDone(n)?`<i class="on" style="--at:${skyAt(skyFig(w,g))};--r:${(w*37)%17-8}deg"></i>`:"<i></i>").join("")}</div>`:"";
  sky.spr=sky.spr||skySprite(); const lit=sky.url=sky.url||{glow:sky.spr.glow.toDataURL(),rays:sky.spr.rays.toDataURL()}, flash=k=>`style="animation-delay:-${(k*.83%3.2).toFixed(2)}s"`, svg=`<svg viewBox="0 0 200 200" aria-hidden="true"><defs><pattern id="skyInk" width="40" height="40" patternUnits="userSpaceOnUse"><image href="sky/crayon.png?v=${APP_VER}" width="40" height="40"/></pattern><image id="skyGlow" href="${lit.glow}" x="-20" y="-20" width="40" height="40"/><image id="skyRays" href="${lit.rays}" x="-26" y="-26" width="52" height="52"/></defs>
    ${n?SKY_DUST.slice(0,Math.min(26,6+n)).map(([a,b,k],q)=>`<g transform="translate(${(a*200).toFixed(1)} ${(b*255).toFixed(1)}) scale(${(k*.27).toFixed(2)})"><use href="#skyGlow"/><use href="#skyRays" class="tw" ${flash(q)}/></g>`).join(""):""}
    ${full?skyArt===1?prize(2,100,100,215)+prize(0,100,104,176)+pic(100,108,104):skyArt===2?SKY_FIRE.map(([a,b,k],q)=>prize(q%2?2:3,a*200,b*200+8,k*150)).join("")+pic(100,104,150):prize(3,100,100,212)+pic(100,100,146):""}
    ${full?"":`<polyline points="${on.map(p=>p.map(v=>v.toFixed(1)).join(",")).join(" ")}" fill="none" stroke="url(#skyInk)" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" opacity=".95"/>`}
    ${(full?[[36,62],[166,44],[172,150],[28,146]]:P).map((p,q)=>q<have?`<g transform="translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})${full?" scale(.7)":""}"><use href="#skyGlow"/><use href="#skyRays" class="tw" ${flash(q*1.3)}/></g>`:`<circle cx="${p[0]}" cy="${p[1]}" r="6" fill="none" stroke="#E4ECFF" stroke-width="1.6" stroke-linecap="round" stroke-dasharray="2.4 3.4"/>`).join("")}</svg>`;
  const name=full?`<span lang="ja">${f[0]}${f[0]!==f[1]?` (${f[1]})`:""}</span> · ${f[2]}`:"";
  let tx; if (pick) tx=`<b>${niceDate(skyDay)}</b><p>${pick.story?`<span lang="ja">${esc(pick.story.replace(/\s*\(Grade \d\)\s*$/,""))}</span>`:""}${idx>=0?`${pick.story?" · ":""}star ${idx%SKY_STEP+1} of ${SKY_STEP}${full?", "+name:""}`:""}</p>${steps(pick)}<button class="chip" type="button" data-today>Back to today</button>`;
  else tx=`<b>${n>=SKY_MAX?"Your sky is full of stars!":full?"You finished a constellation!":`Star ${have} of ${SKY_STEP}`}</b><p>${full?name:t.read?`${skyDays(skyLeft(n))} to finish this constellation.`:n===0?"Finish today's reading to light your first star.":"Finish today's reading to light a star."}</p>${steps(t)}<button class="chip" type="button" data-sky>Whole sky · ${n} star${n===1?"":"s"}</button>`;
  return `<div class="now"><div class="pic">${svg}${book||`<img src="${skyPalsFile(skyPals(n))}" alt="" loading="lazy">`}</div><div class="tx" aria-live="polite">${tx}</div></div>`;
}
function renderSkyCal(){ const c=$("calBox"); if (c) c.innerHTML=renderCalendar(); }
$("calBox").addEventListener("click",e=>{ const b=e.target.closest("button"); if (!b) return; const D=b.dataset;
  if (D.mon){ const [y,m]=(skyMonth||today().slice(0,7)).split("-").map(Number), d=new Date(y,m-1+ +D.mon,1); skyMonth=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`; if (skyMonth===today().slice(0,7)) skyMonth=null; skyDay=null; }
  else if (D.day) skyDay=skyDay===D.day?null:D.day; else if ("today" in D){ skyDay=null; skyMonth=null; } else { if ("sky" in D) skyOpen(false,true); return; }
  renderSkyCal(); const f=D.mon?`[data-mon="${D.mon}"]`:D.day?`[data-day="${D.day}"]`:"[data-sky]"; try{ $("calBox").querySelector(f).focus({preventScroll:true}); }catch(err){} });

// ---- the window
const sky={ n:0, g:1, cam:null, to:null, from:null, t0:0, sel:-1, far:false, raf:0, drop:null, img:{}, spr:null, drag:null };
const skyStill=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
function skyLoad(){ for (const [k,f] of [["land","land.jpg"],["friends","friends.webp"],["prize","prize.webp"],["stick","stickers.webp"],...[1,2,3,4].map(k=>["friends"+k,"friends"+k+".webp"]),["faces","faces.webp"],["grain","crayon.png"]]) if (!sky.img[k]){ const im=new Image(); im.onload=()=>{ im.ok=true; skyAsk(); }; im.onerror=()=>{ delete sky.img[k]; }; im.src="sky/"+f+"?v="+APP_VER; sky.img[k]=im; } }
function skySprite(){   // light, not crayon: the glow of a star, and the rays that flash out of it
  const mk=f=>{ const c=document.createElement("canvas"), S=c.width=c.height=256, x=c.getContext("2d"); x.globalCompositeOperation="lighter"; x.translate(S/2,S/2); f(x,S/2); return c; };
  const ball=(x,h,...st)=>{ const q=x.createRadialGradient(0,0,0,0,0,h); st.forEach(([o,c])=>q.addColorStop(o,c)); x.fillStyle=q; x.fillRect(-h,-h,h*2,h*2); };
  const ray=(x,h,a,len,wide)=>{ x.save(); x.rotate(a); x.scale(len,wide); ball(x,h,[0,"rgba(255,255,255,1)"],[.25,"rgba(255,248,220,.75)"],[.6,"rgba(255,236,180,.25)"],[1,"rgba(255,230,170,0)"]); x.restore(); };
  return { glow:mk((x,h)=>ball(x,h,[0,"rgba(255,255,255,1)"],[.1,"rgba(255,255,250,1)"],[.17,"rgba(255,244,200,.75)"],[.38,"rgba(255,226,140,.28)"],[.7,"rgba(255,222,140,.07)"],[1,"rgba(255,220,140,0)"])),
    rays:mk((x,h)=>{ ray(x,h,0,1,.035); ray(x,h,Math.PI/2,1,.035); ray(x,h,Math.PI/4,.45,.03); ray(x,h,-Math.PI/4,.45,.03); }) }; }
const skyFlash=(now,k)=>Math.pow(.5+.5*Math.sin(now/620+k*2.4),6);   // each star flashes in its own time
const SKY_DUST=Array.from({length:170},(_,i)=>{ const f=v=>v-Math.floor(v); return [f(i*.61803+.13), f(i*.75488+.31)*.74, .5+f(i*.5698)*.9]; });   // the many small stars behind
function skyCrayon(x, rgb){   // a line of crayon: the paper shows through
  const I=sky.img.grain; if (!I.ok) return rgb; const k="ink"+rgb; if (!sky[k]){ const c=document.createElement("canvas"); c.width=c.height=128; const g=c.getContext("2d"); g.drawImage(I,0,0,128,128); g.globalCompositeOperation="source-in"; g.fillStyle=rgb; g.fillRect(0,0,128,128); sky[k]=x.createPattern(c,"repeat"); } return sky[k]; }
function skySize(){ const c=$("skyCanvas"), w=c.clientWidth, h=c.clientHeight, d=Math.min(2,devicePixelRatio||1); if (c.width!==Math.round(w*d) || c.height!==Math.round(h*d)){ c.width=Math.round(w*d); c.height=Math.round(h*d); } return [w,h,d]; }
function skyClamp(m){ const [w]=skySize(), lim=(v,half,max)=> half*2>=max ? max/2 : Math.max(half,Math.min(max-half,v));
  if (sky.far){ m.x=lim(m.x,w/2/m.z,SKY_W); } return m; }
function skyNear(week){ const [w,h]=skySize(), [x,y]=skyPlace(week); return {x, y, z:Math.min(h*.8*.74, w*.76)/SKY_CELL}; }
function skyFarCam(week){ const [w,h]=skySize(), top=46, fit=(h*.8-top)/SKY_H, z=w>h?Math.min(fit,w/SKY_W):fit; return skyClamp({x:skyPlace(week)[0], y:SKY_H/2-top/2/z, z}); }   // below the title; on a phone held upright it is wider than the screen and can be dragged
function skyGo(cam, ms){ sky.from=sky.cam||cam; sky.to=cam; sky.t0=performance.now(); sky.ms=skyStill()||!sky.cam?0:ms; if (!sky.ms) sky.cam=cam; skyAsk(); }
function skyAsk(){ if (!sky.raf && $("sky") && !$("sky").hidden) sky.raf=requestAnimationFrame(skyDraw); }
function skyDraw(now){
  sky.raf=0; if ($("sky").hidden) return;
  const cv=$("skyCanvas"), x=cv.getContext("2d"), [w,h,d]=skySize(), I=sky.img, still=skyStill(); if (!w||!h) return;
  if (sky.ms){ const t=Math.min(1,(now-sky.t0)/sky.ms), e=t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2, a=sky.from, b=sky.to; sky.cam={x:a.x+(b.x-a.x)*e, y:a.y+(b.y-a.y)*e, z:a.z*Math.pow(b.z/a.z,e)}; if (t>=1){ sky.ms=0; sky.cam=b; } }
  const cam=sky.cam, H=h*.8, X=v=>(v-cam.x)*cam.z+w/2, Y=v=>(v-cam.y)*cam.z+H/2;
  x.setTransform(d,0,0,d,0,0); x.globalCompositeOperation="source-over"; x.globalAlpha=1; x.fillStyle="#2C508E"; x.fillRect(0,0,w,h);
  const cover=(im,g)=>{ const s=Math.max(w/im.width,h/im.height); g.drawImage(im,(w-im.width*s)/2,h-im.height*s,im.width*s,im.height*s); };
  if (I.land.ok) cover(I.land,x);
  if (SKY_TINT[sky.g]){ x.globalCompositeOperation="color"; x.globalAlpha=.3; const t=x.createLinearGradient(0,0,0,h*.82); t.addColorStop(0,SKY_TINT[sky.g]); t.addColorStop(.75,SKY_TINT[sky.g]); t.addColorStop(1,SKY_TINT[sky.g]+"00"); x.fillStyle=t; x.fillRect(0,0,w,h*.82); }
  const n=sky.n, lit=n-(sky.drop&&!sky.drop.hit?1:0); sky.spr=sky.spr||skySprite(); x.lineCap=x.lineJoin="round";
  const R=Math.max(9,Math.min(46,34*cam.z)), dot=(px,py,k,a,f=.5)=>{ const G=R*k, L=R*k*(1.15+.75*f); x.globalCompositeOperation="lighter"; x.globalAlpha=Math.max(0,Math.min(1,a)); x.drawImage(sky.spr.glow,px-G,py-G,G*2,G*2); x.globalAlpha*=.45+.55*f; x.drawImage(sky.spr.rays,px-L,py-L,L*2,L*2); x.globalCompositeOperation="source-over"; };
  // the many small stars behind come out as the year goes on, and twinkle
  if (lit>1) SKY_DUST.slice(0,Math.ceil(SKY_DUST.length*Math.pow(lit/SKY_MAX,.7))).forEach(([a,b,k],i)=>{ const f=still?.4:skyFlash(now,i*1.7), z=(5+4*f)*k; x.globalCompositeOperation="lighter"; x.globalAlpha=.35+.6*f; x.drawImage(sky.spr.glow,a*w-z,b*h-z,z*2,z*2); if (f>.3){ x.globalAlpha=f; x.drawImage(sky.spr.rays,a*w-z*1.5,b*h-z*1.5,z*3,z*3); } x.globalCompositeOperation="source-over"; });
  if (sky.far && lit>=SKY_MAX) skyYear(x,w,h,now,still);
  const weeks=Math.ceil(n/SKY_STEP), S=SKY_CELL*cam.z;
  for (let wk=0; wk<weeks; wk++){
    const [cx,cy]=skyPlace(wk), px=X(cx), py=Y(cy); if (px<-S||px>w+S||py<-S||py>h+S) continue;
    const dim=sky.far||sky.ms||wk===sky.sel ? 1 : py>h*.7 ? 0 : .3; if (!dim) continue;   // up close, the neighbours step back and none hangs over the sea
    const have=Math.min(SKY_STEP,lit-wk*SKY_STEP), full=have===SKY_STEP, P=SKY_FIG[skyFig(wk,sky.g)][3].map((_,i)=>{ const s=skyStar(wk,i,sky.g); return [X(s[0]),Y(s[1])]; });
    let show=full?1:0; if (full && sky.drop && sky.drop.hit && wk===weeks-1) show=still?1:Math.max(0,Math.min(1,(now-sky.drop.hit-500)/1500));
    if (show && I.stick.ok) skyPrize(x,I,skyFig(wk,sky.g),px,py,S,show,dim,wk===sky.sel&&!sky.far,now,still);
    x.lineWidth=Math.max(1.5,Math.min(6,4*cam.z)); x.strokeStyle=skyCrayon(x,"#DCE8FF"); x.globalAlpha=.85*dim*(1-show); x.beginPath(); P.slice(0,Math.max(0,have)).forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])); if (show) x.closePath(); x.stroke();
    P.forEach((p,i)=>{ const a=skyArt===2?1-show*.35:1-show; if (i<have) a>.02&&dot(p[0],p[1],skyArt===2&&show?.6:1,dim*a,still?.6:skyFlash(now,wk*2.1+i*1.3)); else if (!sky.far){ x.globalAlpha=.85; x.lineWidth=2.5; x.strokeStyle=skyCrayon(x,"#DCE8FF"); x.setLineDash([4,6]); x.beginPath(); x.arc(p[0],p[1],10,0,7); x.stroke(); x.setLineDash([]); } });
  }
  if (sky.g===6 && lit>=SKY_MAX){   // the end of the sixth grade: the five friends are joined, wherever they are
    x.globalAlpha=.8; x.lineWidth=Math.max(2.5,6*cam.z); x.strokeStyle=skyCrayon(x,"#FFD45E"); for (let i=0;i<4;i++){ let best=null; for (let a=0;a<6;a++) for (let b=0;b<6;b++){ const p=skyStar(SKY_FRIEND_WEEKS[i],a,6), q=skyStar(SKY_FRIEND_WEEKS[i+1],b,6), l=Math.hypot(p[0]-q[0],p[1]-q[1]); if (!best||l<best[0]) best=[l,p,q]; } x.beginPath(); x.moveTo(X(best[1][0]),Y(best[1][1])); x.lineTo(X(best[2][0]),Y(best[2][1])); x.stroke(); } }
  // today's star comes down as a shooting star
  const D=sky.drop; if (D){ const s=skyStar(weeks-1,(n-1)%SKY_STEP,sky.g), tx=X(s[0]), ty=Y(s[1]);
    if (!D.hit){ const t=(now-D.t0)/1000; if (t>=1){ D.hit=now; skyLanded(); } else if (t>0){ const e=t*t*(3-2*t), at=k=>[tx+(w*.55)*(1-k), ty-(h*.7)*(1-k)]; for (let i=0;i<16;i++){ const p=at(Math.max(0,e-i*.018)); dot(p[0],p[1],1-i*.05,(1-i/16)*.9); } } }
    else { const t=(now-D.hit)/900; if (t<1){ dot(tx,ty,1+2.6*Math.sin(Math.PI*Math.min(1,t*1.3)),1-t); x.globalAlpha=(1-t)*.7; x.strokeStyle=skyCrayon(x,"#FFE9B0"); x.lineWidth=4; x.beginPath(); x.arc(tx,ty,8+t*R*3.4,0,7); x.stroke(); } } }
  x.globalCompositeOperation="source-over"; x.globalAlpha=1;
  const pals=skyPals(lit), F=I[pals<5?"friends"+pals:"friends"];
  if (F.ok){ const fh=Math.min(h*.2,w*.3), fw=fh*F.width/F.height, fx=(w-fw)/2, fy=h*.985-fh; x.drawImage(F,fx,fy,fw,fh);
    if (skyArt===1 && lit>=SKY_MAX && I.prize.ok){ const k=fh*.46; x.drawImage(I.prize,480,0,480,480,fx+fw*.342-k/2,fy+fh*.13-k*.73,k,k); } }   // a whole year: Macha wears the crown
  if (!still || sky.ms) skyAsk();
}
function skyPrize(x, I, f, px, py, S, show, dim, near, now, still){   // the picture of a finished constellation, and what it is given
  const pop=show<1?1+.18*Math.sin(Math.PI*show):1, put=(im,sx,sy,s,cx,cy,k,a,r)=>{ x.save(); x.globalAlpha=Math.max(0,a)*dim; x.translate(cx,cy); if (r) x.rotate(r); x.drawImage(im,sx,sy,s,s,-k/2,-k/2,k,k); x.restore(); };
  const pic=(cx,cy,k)=>near&&f<5&&I.faces.ok?put(I.faces,f*720,0,720,cx,cy,k*pop,show):put(I.stick,(f%8)*400,(f>>3)*400,400,cx,cy,k*pop,show), P=I.prize, t=still?0:now/9000;
  if (skyArt===1){ if (P.ok){ if (near) put(P,960,0,480,px,py,S*1.46*show,show,t); put(P,0,0,480,px,py,S*(near?1.2:1.16)*show*pop,show); } pic(px,py+S*.03,S*(near?.72:.7)); }
  else if (skyArt===2){ if (near && P.ok) SKY_FIRE.forEach(([a,b,k],i)=>{ const u=still?.7:(now/2600+i*.23)%1, z=S*k*(1.1+.9*Math.sqrt(u)); put(P,i%2?960:1440,0,480,px+(a-.5)*Math.min(S*2.5,innerWidth*.9),py+(b-.45)*S*1.05,z,show*Math.min(1,(1-u)*2.2),i); }); pic(px,py,S*(near?1:.94)); }
  else { if (near && P.ok) put(P,1440,0,480,px,py,S*1.6*show,show,t); pic(px,py,S*(near?1.08:.98)); } }
function skyYear(x, w, h, now, still){   // a whole year of stars
  if (skyArt===2 && sky.img.prize.ok) for (let i=0;i<7;i++){ const u=still?.7:(now/2800+i*.31)%1, z=h*.34*Math.sqrt(u); x.globalAlpha=Math.min(1,(1-u)*2); x.drawImage(sky.img.prize,i%2?960:1440,0,480,480,w*(.08+.14*i)-z/2,h*(i%2?.62:.12)-z/2,z,z); }
  if (skyArt===3) ["#EE6F6F","#FFA04D","#FFD84F","#7CC66A","#62A5EC","#B08AE6"].forEach((c,i)=>{ const b=h*.026; x.globalAlpha=.9; x.lineWidth=b*1.05; x.strokeStyle=skyCrayon(x,c); x.beginPath(); x.ellipse(w/2,h*.86,w*.46-i*b,h*.76-i*b,0,Math.PI,0); x.stroke(); });
  x.globalAlpha=1; }
function skyLanded(){ const full=sky.n%SKY_STEP===0; try{ full?kqSnd.win():kqSnd.ok(); }catch(e){} skyInfo(); renderSkyCal();
  if (full) setTimeout(()=>{ if (!$("sky").hidden && sky.sel>=0) skySay(); },1500); }
function skySay(){ try{ speakNow(SKY_FIG[skyFig(sky.sel,sky.g)][1],"ja-JP"); }catch(e){} }
function skyInfo(){   // the words under the sky
  const n=sky.n, box=$("skyInfo"), wk=sky.sel, waiting=sky.drop&&!sky.drop.hit, whole=wk>=0 && !waiting && n>=(wk+1)*SKY_STEP, cur=Math.max(0,Math.ceil(n/SKY_STEP)-1);
  $("skyFar").textContent=sky.far?"Closer":"Whole sky"; $("skyFar").hidden=n===0;
  if (waiting) box.innerHTML="<b>Here comes today's star…</b>";
  else if (n===0) box.innerHTML="<b>No stars yet</b>Finish today's reading and your first star will light up here.";
  else if (sky.far) box.innerHTML=`<b>${n} star${n===1?"":"s"} · ${Math.floor(n/SKY_STEP)} constellation${Math.floor(n/SKY_STEP)===1?"":"s"}</b>${n>=SKY_MAX?(sky.g===6?"The five friends are joined. Far apart, but under the same sky.":"Your sky is full of stars!"):"Tap a constellation to see it up close."}`;
  else if (whole){ const f=SKY_FIG[skyFig(wk,sky.g)]; box.innerHTML=`<b><span class="jp" lang="ja">${f[0]}</span>${f[0]!==f[1]?` <span class="yo" lang="ja">${f[1]}</span>`:""}</b>${f[2]} <button class="chip" id="skyHear" type="button">🔊 Hear it</button>`; $("skyHear").onclick=skySay; }
  else box.innerHTML=`<b>Star ${n-cur*SKY_STEP} of ${SKY_STEP}</b>${skyDays(skyLeft(n))} to finish this constellation. What will it be?`;
}
function skyOpen(arrive, far){   // arrive: today's star has just been earned; far: start with the whole sky
  try{ stopShadow(); }catch(e){} skyDay=null; skyMonth=null; skyLoad(); sky.g=gradeOf(); sky.n=skyCount(); sky.drop=null; sky.cam=null; sky.ms=0; sky.far=false; sky.sel=Math.max(0,Math.ceil(sky.n/SKY_STEP)-1);
  $("skyTitle").textContent="Our Starry Sky"; $("skyGrade").textContent=$("gradeSel").selectedOptions[0]?.textContent||""; $("sky").hidden=false;
  sky.far=!!far && sky.n>0; skyGo(sky.far?skyFarCam(sky.sel):skyNear(sky.sel),0); if (arrive && sky.n){ sky.drop={t0:performance.now()+700,hit:0}; if (skyStill()){ sky.drop.hit=1; skyLanded(); } } skyInfo(); skyAsk(); $("skyX").focus({preventScroll:true}); }
function skyClose(){ $("sky").hidden=true; sky.drop=null; renderSkyCal(); }
function skyToggle(){ sky.far=!sky.far; skyGo(sky.far?skyFarCam(sky.sel):skyNear(sky.sel),1300); skyInfo(); }
$("skyX").onclick=skyClose; $("skyFar").onclick=skyToggle;
$("sky").addEventListener("click",e=>{ if (e.target===$("sky")) skyClose(); });
document.addEventListener("keydown",e=>{ if (e.key==="Escape" && !$("sky").hidden) skyClose(); });
addEventListener("resize",()=>{ if (!$("sky").hidden){ skyGo(sky.far?skyFarCam(sky.sel):skyNear(sky.sel),0); sky.cam=sky.to; sky.ms=0; skyAsk(); } });
{ const c=$("skyCanvas");   // drag to look around the whole sky, tap a constellation to go to it
  c.onpointerdown=e=>{ sky.drag={x:e.clientX,y:e.clientY,cx:sky.cam.x,moved:false}; try{ c.setPointerCapture(e.pointerId); }catch(err){} };
  c.onpointermove=e=>{ const g=sky.drag; if (!g) return; if (Math.hypot(e.clientX-g.x,e.clientY-g.y)>8) g.moved=true; if (g.moved && sky.far){ sky.ms=0; sky.cam=skyClamp({...sky.cam,x:g.cx-(e.clientX-g.x)/sky.cam.z}); skyAsk(); } };
  c.onpointercancel=()=>{ sky.drag=null; };
  c.onpointerup=e=>{ const g=sky.drag; sky.drag=null; if (!g || g.moved || !sky.far) return; const b=c.getBoundingClientRect(), wx=(e.clientX-b.left-b.width/2)/sky.cam.z+sky.cam.x, wy=(e.clientY-b.top-b.height*.4)/sky.cam.z+sky.cam.y;
    let best=-1, bd=SKY_CELL*.75; for (let k=0;k<Math.ceil(sky.n/SKY_STEP);k++){ const p=skyPlace(k), l=Math.hypot(p[0]-wx,p[1]-wy); if (l<bd){ bd=l; best=k; } } if (best>=0){ sky.sel=best; skyToggle(); } }; }
renderSkyCal();

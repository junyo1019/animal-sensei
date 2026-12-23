// Rebuilds the kanji lists on guide/index.html from the stories that are really in index.html.
// Run after adding or changing stories: KANJI_JSON=/path/kanji.json node tools/guide_kanji.js   (kanji.json: davidluzgouveia/kanji-data, the same file tools/stories.py uses)
const fs=require("fs"), path=require("path"), vm=require("vm"), root=path.join(__dirname,"..");
const src=fs.readFileSync(path.join(root,"index.html"),"utf8"), a=src.indexOf("const PASSAGES = ["), b=src.lastIndexOf("\n",src.indexOf("function allPassages("));
const P=vm.runInNewContext(src.slice(a,b).replace("const PASSAGES","var PASSAGES")+"\n;PASSAGES",{RUBY:{}});
const KD=JSON.parse(fs.readFileSync(process.env.KANJI_JSON||"/tmp/kd/kanji.json","utf8")), py=fs.readFileSync(path.join(__dirname,"stories.py"),"utf8");
const moved=n=>new Set(py.match(new RegExp(`^G${n}_2020 = set\\("(.+?)"\\)`,"m"))[1]), M={4:moved(4),5:moved(5),6:moved(6)};
const grade=k=>{ for (const n of [4,5,6]) if (M[n].has(k)) return n; const g=(KD[k]||{}).grade; return g&&g<=6?g:9; };
let html="";
for (let g=1;g<=6;g++){
  const total=Object.keys(KD).filter(k=>grade(k)===g).length, own=new Set(); let over=0;
  for (const p of P) if (p.level===g) for (const t of p.tokens) for (const c of (typeof t==="string"?t:t[0])) if (/[一-鿿]/.test(c)){ const n=grade(c); if (n===g) own.add(c); else if (n>g) over++; }
  if (over) throw new Error(`Level ${g} uses ${over} kanji above its grade: the page says it never does`);
  console.log(`Level ${g}: ${own.size} of ${total}`);
  html+=`<details><summary><b>Level ${g}</b>　小学${g}年生で習う${total}字のうち <b>${own.size}字</b></summary><p class="kl">${[...own].join(" ")}</p></details>\n`;
}
const f=path.join(root,"guide/index.html"), page=fs.readFileSync(f,"utf8");
fs.writeFileSync(f,page.replace(/(<!--KANJI-->)[^]*?(<!--\/KANJI-->)/,(m,x,y)=>`${x}\n${html}${y}`));

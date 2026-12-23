// svg -> png for tools/tree_scene.py. The crayon wobble and grain are drawn here once, so the app only shows a flat picture.
const { chromium } = require("playwright"), fs = require("fs"), path = require("path");
(async () => {
  const dir = path.resolve(process.argv[2]), only = process.argv[3], b = await chromium.launch();
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith(".svg") && (!only || f.includes(only)))) {
    const svg = fs.readFileSync(path.join(dir, f), "utf8"), [, w, h] = svg.match(/width="(\d+)" height="(\d+)"/), tile = f === "mosaic.svg", night = f.includes("night");
    const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: tile ? 2 : f.startsWith("wide") ? 1.4 : 1.25 });
    await p.setContent(`<style>body{margin:0;overflow:hidden}#a{position:relative;width:${w}px;height:${h}px;overflow:hidden}#a>*{position:absolute;inset:0;display:block}.x{filter:url(#w);transform:scale(1.012)}
      .g{filter:url(#g);mix-blend-mode:multiply;opacity:.5}.nt{background:linear-gradient(#5068AE,#6E7FBE 70%,#8E8EC4);mix-blend-mode:multiply}</style>
      <svg width="0" height="0" style="position:absolute"><filter id="w" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="7" xChannelSelector="R" yChannelSelector="G"/></filter>
      <filter id="g" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".5 .16" numOctaves="3" seed="8"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .32  0 0 0 0 .2  1.5 0 0 0 -.62"/></filter></svg>
      <div id="a"><div class="${tile ? "" : "x"}">${svg}</div>${tile ? "" : '<div class="g" style="background:#fff"></div>'}${night ? '<div class="nt"></div><canvas id="l" width="' + w + '" height="' + h + '"></canvas>' : ""}</div>`);
    if (night) await p.evaluate(rooms => {               // stars, and the light that comes out of the doors
      const x = document.getElementById("l").getContext("2d"), W = x.canvas.width; let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
      for (const [cx, by, w, h] of rooms) {
        x.save(); x.translate(cx, by); x.beginPath(); x.moveTo(-.3 * w, -.06 * h); x.bezierCurveTo(-.31 * w, -.44 * h, -.2 * w, -.74 * h, 0, -.76 * h); x.bezierCurveTo(.2 * w, -.74 * h, .31 * w, -.44 * h, .3 * w, -.06 * h); x.closePath();
        const g = x.createRadialGradient(0, -.3 * h, 10, 0, -.3 * h, w * .5); g.addColorStop(0, "#FFF8DC"); g.addColorStop(1, "#FFD978"); x.shadowColor = "#FFCF5A"; x.shadowBlur = 34; x.fillStyle = g; x.fill(); x.restore(); }
    }, svg.includes('width="1600"') ? [[262, 462, 226, 250], [606, 512, 330, 310], [1012, 490, 310, 296], [1352, 452, 236, 250]] : [[206, 366, 246, 224], [594, 346, 246, 224], [212, 768, 316, 276], [592, 750, 304, 268]]);
    await p.screenshot({ path: path.join(dir, f.replace(".svg", ".png")) }); await p.close(); console.log(f);
  }
  await b.close();
})();

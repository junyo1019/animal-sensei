"""Draws the treehouse picture of the main screen, day and night, wide and tall (tree/*.webp),
and the broken-tile mosaic (tree/mosaic.webp).

    pip install scipy numpy pillow ; python3 tools/tree_scene.py <folder for the svg files> <macha.png>
    node tools/tree_scene.js <the same folder>        # svg -> png with the crayon texture
    python3 tools/tree_scene.py --webp <the same folder>

ROOMS gives the place of the four rooms; tree/tree.css puts the real buttons on them, so change both together.
"""
import base64, math, os, random, sys
import numpy as np
from scipy.spatial import Voronoi

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "tree")
SCENES = {
    "wide": dict(w=1600, h=720, rooms=dict(trip=(262, 462, 226, 250), read=(606, 512, 330, 310), write=(1012, 490, 310, 296), kanji=(1352, 452, 236, 250)),
                 trunk=812, macha=(806, 560, 118)),
    "tall": dict(w=800, h=960, rooms=dict(trip=(206, 366, 246, 224), kanji=(594, 346, 246, 224), read=(212, 768, 316, 276), write=(592, 750, 304, 268)),
                 trunk=402, macha=(402, 806, 112)),
}
LEAF = ["#2F7D4A", "#3F9A57", "#62B25F", "#8CC665", "#B6D56C"]
GLAZE = dict(
    trip=["#F6B53C", "#EF8E33", "#E8683A", "#F9D372", "#D9503F"],
    read=["#1C7F86", "#2FA39B", "#63C2A6", "#2B6FA3", "#A6DBB4"],
    write=["#E8743B", "#F19A45", "#D9503F", "#F6C35A", "#C2473F"],
    kanji=["#2B6FA3", "#3E8FC2", "#7CC1D6", "#5B62A8", "#1C7F86"],
)
MIX = ["#1C7F86", "#2FA39B", "#8ED1B8", "#2B6FA3", "#7CC1D6", "#F6B53C", "#EF8E33", "#E8683A", "#FFF6E2", "#FBE7BE", "#62B25F", "#FFF6E2"]
R = random.Random(7)


def n(v): return f"{v:.1f}"
def pts(p): return " ".join(f"{x:.1f},{y:.1f}" for x, y in p)


def mosaic_cells(size, count, seed, gap=1.7):
    """A seamless tile of broken ceramic: Voronoi cells of points repeated on all sides, each pulled in to leave the grout."""
    rng = np.random.default_rng(seed)
    p = rng.random((count, 2)) * size
    for _ in range(2):  # even the pieces out a little
        big = np.concatenate([p + [dx * size, dy * size] for dx in (0, -1, 1) for dy in (0, -1, 1)])
        v = Voronoi(big)
        p = np.array([v.vertices[v.regions[v.point_region[i]]].mean(0) for i in range(count)]) * .6 + p * .4
    big = np.concatenate([p + [dx * size, dy * size] for dx in (0, -1, 1) for dy in (0, -1, 1)])
    v = Voronoi(big)
    out = []
    for i in range(len(big)):
        reg = v.regions[v.point_region[i]]
        if not reg or -1 in reg: continue
        poly = v.vertices[reg]
        if poly[:, 0].max() < 0 or poly[:, 1].max() < 0 or poly[:, 0].min() > size or poly[:, 1].min() > size: continue
        c = poly.mean(0); d = np.linalg.norm(poly - c, axis=1, keepdims=True)
        out.append((i % count, c + (poly - c) * np.clip((d - gap) / d, .3, 1)))
    return out


def mosaic_pattern(pid, colors, size=150, count=46, seed=1, grout="#F4E6C8"):
    r = random.Random(seed); pick = {}
    s = f'<pattern id="{pid}" width="{size}" height="{size}" patternUnits="userSpaceOnUse"><rect width="{size}" height="{size}" fill="{grout}"/>'
    for i, poly in mosaic_cells(size, count, seed):
        c = pick.setdefault(i, r.choice(colors))
        s += f'<polygon points="{pts(poly)}" fill="{c}"/>'
    return s + "</pattern>"


def bez(p0, p1, p2, p3, t):
    u = 1 - t
    return tuple(u**3 * a + 3 * u * u * t * b + 3 * u * t * t * c + t**3 * d for a, b, c, d in zip(p0, p1, p2, p3))


def limb(p0, p1, p2, p3, w0, w1, bark=5):
    """A branch or trunk: a bezier with a changing width, a lit side, a dark side and lines of bark that run with it."""
    N = 40; L, Rr, mid = [], [], []
    for i in range(N + 1):
        t = i / N; x, y = bez(p0, p1, p2, p3, t); a = bez(p0, p1, p2, p3, max(0, t - .01)); b = bez(p0, p1, p2, p3, min(1, t + .01))
        dx, dy = b[0] - a[0], b[1] - a[1]; d = math.hypot(dx, dy) or 1; nx, ny = -dy / d, dx / d
        w = (w0 + (w1 - w0) * t ** .7) / 2 * (1 + .06 * math.sin(t * 17 + w0))
        L.append((x + nx * w, y + ny * w)); Rr.append((x - nx * w, y - ny * w)); mid.append((x, y, nx, ny, w))
    s = f'<polygon points="{pts(L + Rr[::-1])}" fill="#8A5A34" stroke="#5E3A20" stroke-width="3" stroke-linejoin="round"/>'
    def strip(a, b, col, op): 
        return f'<polygon points="{pts([(x+nx*w*a, y+ny*w*a) for x,y,nx,ny,w in mid] + [(x+nx*w*b, y+ny*w*b) for x,y,nx,ny,w in mid][::-1])}" fill="{col}" opacity="{op}"/>'
    flip = 1 if mid[N // 2][2] > 0 else -1      # the light comes from the upper left
    s += strip(.45 * flip, .97 * flip, "#5E3A20", .38) + strip(-.95 * flip, -.55 * flip, "#C08A54", .6)
    for k in range(bark):
        o = -0.75 + 1.5 * (k + .5) / bark; a = R.randint(0, 12); b = R.randint(24, N)
        s += f'<polyline points="{pts([(x+nx*w*(o+.07*math.sin(i*.45+k)), y+ny*w*(o+.07*math.sin(i*.45+k))) for i,(x,y,nx,ny,w) in enumerate(mid)][a:b])}" fill="none" stroke="#5E3A20" stroke-width="{1.6+R.random()*1.6:.1f}" stroke-linecap="round" opacity=".6"/>'
    return s


def leaves(cx, cy, rx, ry, count, size=26, dark=0):
    """A cloud of leaves: dark ones first and low, light ones last and towards the light."""
    s = f'<ellipse cx="{n(cx)}" cy="{n(cy)}" rx="{n(rx*.86)}" ry="{n(ry*.82)}" fill="{LEAF[0]}"/>'
    items = []
    for _ in range(count):
        a = R.random() * 6.283; q = math.sqrt(R.random()); x = math.cos(a) * q; y = math.sin(a) * q
        items.append((x, y))
    items.sort(key=lambda p: -(p[0] * .5 + p[1]) + R.random() * .5)
    for x, y in items:
        lit = (1 - (x * .5 + y)) / 2 + R.uniform(-.18, .18)
        c = LEAF[max(0, min(4 - dark, int(lit * 4.6)))]
        z = size * R.uniform(.75, 1.25); rot = math.degrees(math.atan2(y, x)) + R.uniform(-50, 50)
        s += (f'<g transform="translate({n(cx+x*rx)} {n(cy+y*ry)}) rotate({rot:.0f}) scale({z/26:.2f})"><path d="M-14 0C-6-12 9-11 18 0 9 11-6 12-14 0z" fill="{c}"/>'
              f'<path d="M-12 0H12" stroke="#1F5C36" stroke-width="1.3" opacity=".45"/></g>')
    return s


def room(rid, cx, by, W, H, night):
    """One Gaudi room: a gourd-shaped house with a mosaic bowl, a dragon-back roof and a catenary door."""
    g, u = GLAZE[rid], rid
    X = lambda k: n(k * W)
    Y = lambda k: n(-k * H)
    wall = (f'M{X(-.40)} 0C{X(-.56)} {Y(.22)} {X(-.50)} {Y(.62)} {X(-.40)} {Y(.94)}L{X(.33)} {Y(.94)}C{X(.48)} {Y(.62)} {X(.57)} {Y(.20)} {X(.40)} 0'
            f'C{X(.30)} {Y(-.17)} {X(.12)} {Y(-.22)} 0 {Y(-.22)}C{X(-.14)} {Y(-.22)} {X(-.30)} {Y(-.17)} {X(-.40)} 0z')
    a, b, c, d = (-.62, .72), (-.60, .98), (-.36, 1.22), (-.08, 1.25)
    e, f, h = (.16, 1.29), (.30, .92), (.63, .74)
    P = lambda q: f'{X(q[0])} {Y(q[1])}'
    roof = f'M{P(a)}C{P(b)} {P(c)} {P(d)}C{P(e)} {P(f)} {P(h)}C{X(.36)} {Y(.86)} {X(.18)} {Y(.90)} 0 {Y(.90)}S{X(-.38)} {Y(.85)} {P(a)}z'
    s = f'<g transform="translate({cx} {by})"><defs><clipPath id="{u}w"><path d="{wall}"/></clipPath><clipPath id="{u}r"><path d="{roof}"/></clipPath></defs>'
    # wall, bowl of broken tiles with a wavy rim, shade on the right
    s += f'<path d="{wall}" fill="#F7E3B8" stroke="#5E3A20" stroke-width="4"/><g clip-path="url(#{u}w)">'
    for k in range(10):
        y = .12 + k * .085
        s += f'<path d="M{X(-.6)} {Y(y)}q{X(.15)} {Y(.03)} {X(.3)} 0t{X(.3)} 0 {X(.3)} 0 {X(.3)} 0" fill="none" stroke="#DDB878" stroke-width="2.4" opacity=".7"/>'
    s += f'<path d="M{X(-.6)} {Y(.07)}q{X(.1)} {Y(.07)} {X(.2)} 0t{X(.2)} 0 {X(.2)} 0 {X(.2)} 0 {X(.2)} 0 {X(.2)} 0V{n(H*.3)}H{X(-.6)}z" fill="url(#mos-{u})" stroke="#FFF6E2" stroke-width="7"/>'
    s += f'<path d="M{X(.24)} {Y(.9)}C{X(.40)} {Y(.5)} {X(.40)} {Y(.2)} {X(.10)} {Y(-.3)}H{X(.7)}V{Y(.9)}z" fill="#7A4A1E" opacity=".20"/>'
    s += f'<path d="M{X(-.6)} {Y(.70)}C{X(-.3)} {Y(.84)} {X(.3)} {Y(.84)} {X(.6)} {Y(.70)}V{Y(1)}H{X(-.6)}z" fill="#7A4A1E" opacity=".28"/></g>'
    # small round windows at the sides
    for sx, sy, r in ((-.385, .47, .046), (.40, .50, .05), (.395, .30, .036), (-.395, .27, .036)):
        s += f'<ellipse cx="{X(sx)}" cy="{Y(sy)}" rx="{n(r*W)}" ry="{n(r*W*1.35)}" fill="{"#FFDF7E" if night else "#7CC1D6"}" stroke="#FFF6E2" stroke-width="6"/><ellipse cx="{X(sx)}" cy="{Y(sy)}" rx="{n(r*W+3.5)}" ry="{n(r*W*1.35+3.5)}" fill="none" stroke="#8A5A34" stroke-width="2"/>'
    # the door: a hanging-chain arch with a rim of tiles; the app writes the name inside it
    def arch(k, lift=0): return f'M{X(-.30*k)} {Y(.06)}C{X(-.31*k)} {Y(.44+lift)} {X(-.20*k)} {Y(.74+lift*2)} 0 {Y(.76+lift*2)}S{X(.31*k)} {Y(.44+lift)} {X(.30*k)} {Y(.06)}z'
    s += f'<path d="{arch(1.13,.022)}" fill="url(#mos-mix)" stroke="#5E3A20" stroke-width="3"/><path d="{arch(1)}" fill="url(#glow)" stroke="#8A5A34" stroke-width="3"/>'
    # roof: rows of glazed scales, light at the top, then the spine
    s += f'<path d="{roof}" fill="{g[0]}" stroke="#5E3A20" stroke-width="4" stroke-linejoin="round"/><g clip-path="url(#{u}r)">'
    sw = 25; rows = int(H * .66 / 15)
    for r in range(rows):
        y = -H * 1.32 + r * 15
        for k in range(-int(W * .7 / sw) - 1, int(W * .7 / sw) + 2):
            x = k * sw + (sw / 2 if r % 2 else 0)
            t = (x / W + .6) / 1.2 * (len(g) - 1) + R.uniform(-.7, .7) + math.sin(r * .5) * .5
            col = g[max(0, min(len(g) - 1, round(t)))]
            yy = y + 26 * (x / W) ** 2 * 1.2
            s = s + f'<path d="M{n(x-sw/2)} {n(yy)}v8a{sw/2} 13 0 0 0 {sw} 0v-8z" fill="{col}" stroke="#4A2C18" stroke-opacity=".45" stroke-width="1.6"/><path d="M{n(x-sw*.28)} {n(yy+5)}q1 9 6 11" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".5"/>'
    s += f'<path d="M{X(.10)} {Y(1.5)}C{X(.12)} {Y(1.1)} {X(.30)} {Y(1.0)} {X(.38)} {Y(.7)}H{X(.8)}V{Y(1.5)}z" fill="#3A1E10" opacity=".18"/></g>'
    A = lambda q: (q[0] * W, -q[1] * H)
    balls = [bez(A(a), A(b), A(c), A(d), i / 13) for i in range(14)] + [bez(A(d), A(e), A(f), A(h), i / 13) for i in range(1, 14)]
    for i, (x, y) in enumerate(balls):
        r = W * (.022 + .017 * math.sin(i / 26 * math.pi))
        s += f'<circle cx="{n(x)}" cy="{n(y)}" r="{n(r)}" fill="{["#FFF6E2", g[1], "#F6B53C"][i%3]}" stroke="#5E3A20" stroke-width="2"/><circle cx="{n(x-r*.3)}" cy="{n(y-r*.35)}" r="{n(r*.28)}" fill="#fff" opacity=".8"/>'
    # finial: a twisted tower that ends in a bud
    tx, ty = A(d)
    s += (f'<g transform="translate({n(tx)} {n(ty+6)}) scale({n(W/400)})"><path d="M-17 4C-12-22-10-44-8-64H8C10-44 12-22 17 4z" fill="#FFF6E2" stroke="#5E3A20" stroke-width="3"/>'
          f'<path d="M-15-6L12-18M-13-22L10-34M-11-38L8-50" stroke="{g[1]}" stroke-width="7" stroke-linecap="round"/>'
          f'<path d="M0-112C17-94 20-76 0-60-20-76-17-94 0-112z" fill="{g[2]}" stroke="#5E3A20" stroke-width="3"/><path d="M0-108C6-92 6-78 0-62M-7-92C-10-84-9-76-5-70" fill="none" stroke="#FFF6E2" stroke-width="2.6" stroke-linecap="round"/></g>')
    return s + "</g>"


def lantern(x, y, L):
    return (f'<path d="M{x} {y}v{L}" stroke="#5E3A20" stroke-width="2.6"/><g transform="translate({x} {y+L})"><circle cy="15" r="34" fill="#FFDf7E" opacity=".28"/>'
            f'<path d="M-9 3C-17 12-13 27 0 31 13 27 17 12 9 3z" fill="#FFD24A" stroke="#5E3A20" stroke-width="2.6"/><path d="M-9 3H9L5-4H-5zM0 3v28" fill="#8A5A34" stroke="#5E3A20" stroke-width="2"/></g>')


def bridge(x0, y0, x1, y1, sag):
    s = ""; top, bot = [], []
    for i in range(19):
        t = i / 18; x = x0 + (x1 - x0) * t; y = y0 + (y1 - y0) * t + sag * 4 * t * (1 - t); top.append((x, y - 40 + 8 * 4 * t * (1 - t))); bot.append((x, y))
    for (x, y), (tx, ty) in zip(bot, top): s += f'<path d="M{n(x)} {n(y)}L{n(tx)} {n(ty)}" stroke="#B98A55" stroke-width="2.6"/>'
    for (x, y) in bot: s += f'<rect x="{n(x-9)}" y="{n(y-3)}" width="16" height="9" rx="3" fill="#C08A54" stroke="#5E3A20" stroke-width="2"/>'
    return s + f'<polyline points="{pts(top)}" fill="none" stroke="#8A5A34" stroke-width="5" stroke-linecap="round"/>'


def scene(name, night, macha):
    S = SCENES[name]; w, h, T = S["w"], S["h"], S["trunk"]; rooms = S["rooms"]; R.seed(11)
    s = (f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="{w}" height="{h}" viewBox="0 0 {w} {h}"><defs>'
         f'<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BFE6E4"/><stop offset=".55" stop-color="#E3F1DA"/><stop offset="1" stop-color="#FCE9BD"/></linearGradient>'
         f'<radialGradient id="glow" cy=".62"><stop offset="0" stop-color="#FFFDF2"/><stop offset="1" stop-color="{"#FFE49A" if night else "#FFF0C9"}"/></radialGradient>'
         + mosaic_pattern("mos-mix", MIX, 110, 60, 3) + "".join(mosaic_pattern("mos-" + k, v + ["#FFF6E2", "#FBE7BE"], 150, 60, 5 + i) for i, (k, v) in enumerate(GLAZE.items()))
         + mosaic_pattern("bench", MIX, 210, 74, 9) + "</defs>")
    s += f'<rect width="{w}" height="{h}" fill="url(#sky)"/>'
    # a sun of tiles, soft hills, far towers
    sx, sy = (w * .5, 120) if name == "tall" else (w * .515, 118)
    hy = h * .70
    for k, (x, tw, th) in enumerate(((.045, 44, 190), (.085, 54, 240), (.122, 40, 176), (.93, 46, 200), (.968, 56, 250)) if name == "wide" else ((.03, 40, 170), (.96, 46, 190))):
        x *= w
        s += f'<path d="M{n(x-tw/2)} {n(hy+70)}C{n(x-tw/2)} {n(hy-th*.4)} {n(x-tw*.2)} {n(hy-th*.9)} {n(x)} {n(hy-th)}C{n(x+tw*.2)} {n(hy-th*.9)} {n(x+tw/2)} {n(hy-th*.4)} {n(x+tw/2)} {n(hy+70)}z" fill="#EFCFA0" opacity=".75"/>'
        for r in range(6):
            for q in (-1, 0, 1): s += f'<ellipse cx="{n(x+q*tw*(.12+.03*r))}" cy="{n(hy-th*.72+r*th*.14)}" rx="2.6" ry="6" fill="#C99E6A" opacity=".7"/>'
    for y, c, k in ((hy, "#CFE3AE", 1.1), (hy + 46, "#AED391", .8), (hy + 96, "#86BF74", 1.4)):
        p = [(x, y + 26 * math.sin(x / 150 * k + y) + 14 * math.sin(x / 61 * k)) for x in range(0, w + 21, 20)]
        s += f'<polygon points="{pts([(0, h)] + p + [(w, h)])}" fill="{c}"/>'
    # leaves behind the house
    back = [(T, 130, 330, 120, 260), (T - 300, 170, 240, 110, 180), (T + 320, 160, 250, 110, 190)] if name == "wide" else [(T, 210, 200, 130, 150), (T, 470, 150, 120, 90)]
    for cx, cy, rx, ry, c in back: s += leaves(cx, cy, rx, ry, c, 34, 1)
    if name == "wide":
        for cx, cy, rx, ry, c in ((250, 175, 230, 90, 130), (1370, 150, 240, 100, 140)): s += leaves(cx, cy, rx, ry, c, 34, 1)
    # limbs to every room, then the trunk and its roots
    for rid, (cx, by, W, H) in rooms.items():
        up = by + H * .16; far = abs(cx - T)
        s += limb((T + (cx - T) * .06, h * .93 if by > h * .6 else up + 150), (T + (cx - T) * .15, up + 60), (cx + (T - cx) * .45, up + 46), (cx + (cx - T) * .10, up - 6), 74 if far > 350 else 88, 36, 4)
    for dx, c in ((-250, .5), (-140, .7), (150, .7), (270, .5)):
        k = 1 if name == "wide" else .78
        s += limb((T + dx * .12, h - 190), (T + dx * .2, h - 110), (T + dx * .5 * k, h - 60), (T + dx * k, h - 28), 96, 22, 3)
    s += limb((T + 6, h - 30), (T - 34, h - 200), (T + 44, h - 380), (T - 4, 40), 176 if name == "wide" else 138, 70, 8)
    if name == "wide": s += bridge(362, 470, 462, 494, 16) + bridge(1150, 470, 1262, 458, 18)
    else: s += bridge(318, 386, 486, 374, 20)
    for rid, r in rooms.items():
        cx, by, W, H = r
        # bone columns that hold the room up
        for q in (-.27, .27):
            x = cx + q * W; y = by + H * .11; L = h - 58 - y
            if rid in ("trip", "kanji"): continue
            k = 22 if q > 0 else -22   # they lean out, like the columns of Park Guell
            s += f'<path d="M{n(x-17)} {n(y)}C{n(x-6)} {n(y+L*.3)} {n(x-8+k*.6)} {n(y+L*.6)} {n(x-15+k)} {n(y+L)}H{n(x+15+k)}C{n(x+8+k*.6)} {n(y+L*.6)} {n(x+6)} {n(y+L*.3)} {n(x+17)} {n(y)}z" fill="#FBEBCB" stroke="#5E3A20" stroke-width="3"/>'
        s += room(rid, *r, night)
    # leaves in front
    front = [(20, 60, 170, 76, 90), (1590, 50, 190, 84, 100), (440, 40, 190, 52, 90), (1190, 34, 200, 54, 90), (T, 30, 200, 76, 100), (T - 20, 128, 104, 52, 44), (128, 556, 84, 46, 40), (1500, 540, 88, 50, 42)] if name == "wide" else \
            [(10, 40, 170, 78, 80), (790, 34, 170, 78, 80), (T, 60, 180, 80, 90), (T - 6, 320, 62, 44, 24), (24, 470, 70, 54, 34), (784, 468, 70, 54, 34)]
    for cx, cy, rx, ry, c in front: s += leaves(cx, cy, rx, ry, c, 32)
    for x, y, L in ((440, 80, 62), (1180, 78, 58), (100, 110, 52), (1506, 118, 48)) if name == "wide" else ((70, 100, 46), (736, 100, 44), (T, 128, 60)): s += lantern(x, y, L)
    # the long mosaic bench that closes the picture
    amp, wl = (26, 400) if name == "wide" else (22, 266.6)
    y0 = h - 64; wave = [(x, y0 + amp * math.sin(x / wl * 6.283 + .6)) for x in range(0, w + 11, 10)]
    if macha:
        mx, my, mw = S["macha"]; mh = mw * 1448 / 1086
        s += f'<image x="{n(mx-mw/2)}" y="{n(my-mh*.36)}" width="{mw}" height="{n(mh)}" xlink:href="data:image/png;base64,{macha}"/>'
    s += f'<polygon points="{pts([(0, h)] + wave + [(w, h)])}" fill="url(#bench)"/>'
    s += f'<polyline points="{pts([(x, y + 34) for x, y in wave])}" fill="none" stroke="#7A4A1E" stroke-width="16" opacity=".16"/>'
    s += f'<polyline points="{pts(wave)}" fill="none" stroke="#5E3A20" stroke-width="22"/><polyline points="{pts(wave)}" fill="none" stroke="#FFF6E2" stroke-width="16"/><polyline points="{pts([(x, y - 4) for x, y in wave])}" fill="none" stroke="#fff" stroke-width="4"/>'
    return s + "</svg>"


def webp(d):
    from PIL import Image
    for f in sorted(os.listdir(d)):
        if f.endswith(".png") and f != "macha.png":
            im = Image.open(os.path.join(d, f)).convert("RGB"); im.save(os.path.join(OUT, f[:-4] + ".webp"), quality=80, method=6)
            print(f, im.size, os.path.getsize(os.path.join(OUT, f[:-4] + ".webp")) // 1024, "KB")


if __name__ == "__main__":
    if sys.argv[1] == "--webp": webp(sys.argv[2])
    else:
        d = sys.argv[1]; os.makedirs(d, exist_ok=True)
        from PIL import Image
        im = Image.open(sys.argv[2]).convert("RGBA"); im = im.resize((362, 483), Image.LANCZOS); im.save(os.path.join(d, "macha.png"))
        m = base64.b64encode(open(os.path.join(d, "macha.png"), "rb").read()).decode()
        for name in SCENES:
            for night in (False, True): open(os.path.join(d, f"{name}-{'night' if night else 'day'}.svg"), "w").write(scene(name, night, m))
        open(os.path.join(d, "mosaic.svg"), "w").write('<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240"><defs>' + mosaic_pattern("m", MIX, 240, 120, 21) + '</defs><rect width="240" height="240" fill="url(#m)"/></svg>')

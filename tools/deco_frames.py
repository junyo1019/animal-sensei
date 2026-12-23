"""Draws the carved frames of the app (deco/frame-*.svg): sides like Gaudi's twisted columns that branch into limbs along the top
and spread into roots at the foot. Used as nine-part border images by deco/deco.css (corners 60, sides repeat every 48).

    python3 tools/deco_frames.py
"""
import math, os
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "deco")
C, E = 60, 48; S = 2 * C + E
#            light      middle     shade      line       bud
COLORS = {
    "sage":   ("#F6FAF4", "#CFDDD0", "#9DB6A4", "#7F9B89", "#EBCB6C"),
    "green":  ("#E3F1E0", "#9FCBA8", "#4F936B", "#2F6B4A", "#F7B500"),
    "gold":   ("#FFF1C4", "#F5C443", "#C98E14", "#94660A", "#3A9D5D"),
    "blue":   ("#E6F1FF", "#93BFF0", "#4B89CC", "#2F66A5", "#F7B500"),
    "orange": ("#FFE9D2", "#F6A85A", "#D9760F", "#A5560A", "#F7B500"),
    "red":    ("#FFE0DB", "#E58A7E", "#C0392B", "#8E2118", "#F7B500"),
}
f = lambda v: f"{v:.1f}".rstrip("0").rstrip(".")


def bez(p, t):
    u = 1 - t; return tuple(u**3*a + 3*u*u*t*b + 3*u*t*t*c + t**3*d for a, b, c, d in zip(*p))


def limb(p, w0, w1, col):
    """a branch that gets thinner: body, light side, shade side and its line"""
    hi, mid, dark, line, _ = col; N = 12; L, R, H, M = [], [], [], []
    for i in range(N + 1):
        t = i / N; x, y = bez(p, t); a, b = bez(p, max(0, t - .02)), bez(p, min(1, t + .02)); d = math.hypot(b[0]-a[0], b[1]-a[1]) or 1
        nx, ny = -(b[1]-a[1]) / d, (b[0]-a[0]) / d; w = (w0 + (w1 - w0) * t) / 2
        L.append((x+nx*w, y+ny*w)); R.append((x-nx*w, y-ny*w)); H.append((x-nx*w*.35, y-ny*w*.35)); M.append((x+nx*w*.45, y+ny*w*.45))
    P = lambda q: "M" + "L".join(f"{f(x)} {f(y)}" for x, y in q)
    return (f'<path d="{P(L + R[::-1])}z" fill="{mid}" stroke="{line}" stroke-width=".9" stroke-linejoin="round"/>'
            f'<path d="{P(H)}" fill="none" stroke="{hi}" stroke-width="{f(max(.7, w1*.28))}"/><path d="{P(M)}" fill="none" stroke="{dark}" stroke-width=".9" opacity=".8"/>')


def leaf(x, y, rot, k, col):
    hi, mid, dark, line, _ = col
    return (f'<g transform="translate({x} {y}) rotate({rot}) scale({k})"><path d="M0 0C2-4 3-5 6-5.500 6.500-3.500 8-3 11-3.200 11-1.500 13-.500 16 0 13 .500 11 1.500 11 3.200 8 3 6.500 3.500 6 5.500 3 5 2 4 0 0z" fill="{mid}" stroke="{line}" stroke-width=".9" stroke-linejoin="round"/>'
            f'<path d="M1 0H14M5 0L7-3.500M5 0L7 3.500M8.500 0L10.500-2M8.500 0L10.500 2" fill="none" stroke="{dark}" stroke-width=".7"/></g>')


def bud(x, y, r, col): return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{col[4]}" stroke="{col[3]}" stroke-width=".8"/><circle cx="{f(x-r*.3)}" cy="{f(y-r*.3)}" r="{f(r*.3)}" fill="#fff" opacity=".8"/>'


def knot(y, col):   # the oval knot where a column divides
    hi, mid, dark, line, _ = col
    return (f'<ellipse cx="7" cy="{y}" rx="6.600" ry="4.600" fill="{mid}" stroke="{line}" stroke-width=".9"/><path d="M1.500 {y-1.2}Q7 {y+1.6} 12.500 {y-1.2}M2.300 {y+1.6}Q7 {y+4.200} 11.700 {y+1.6}" fill="none" stroke="{dark}" stroke-width=".8"/>'
            f'<path d="M3 {y-2.300}Q5 {y-3.700} 8 {y-3.500}" fill="none" stroke="{hi}" stroke-width="1.200" stroke-linecap="round"/>')


def shaft(y0, y1, col):
    """the column: two sets of flutes that turn against each other; one full turn every 48"""
    hi, mid, dark, line, _ = col
    s = f'<rect x="2.500" y="{y0}" width="9" height="{y1-y0}" fill="url(#g)"/>'
    for sign in (1, -1):
        for k in range(3):
            q = []; pen = False; d = ""
            for i in range(int((y1 - y0) * 2) + 1):
                y = y0 + i / 2; a = sign * (y - C) / E * 2 * math.pi + k * 2 * math.pi / 3
                if math.cos(a) > -.05: d += ("L" if pen else "M") + f"{f(7+4.500*math.sin(a))} {f(y)}"; pen = True
                else: pen = False
            s += f'<path d="{d}" fill="none" stroke="{dark}" stroke-width=".8" opacity="{.85 if sign > 0 else .45}"/>'
    return s + f'<path d="M2.500 {y0}V{y1}M11.500 {y0}V{y1}" stroke="{line}" stroke-width=".9"/>'


def top_left(c):
    return (shaft(50, 60, c) + limb(((9.5, 47), (11, 30), (24, 11), (60, 10)), 4.6, 1.6, c) + limb(((12, 33), (17, 27), (21, 27), (25, 23)), 2, .9, c)
            + limb(((5, 47), (1.5, 20), (12, 4.500), (60, 4.500)), 6.2, 3.6, c) + leaf(25, 23, 38, .72, c) + leaf(34, 12.5, 22, .62, c) + leaf(14, 30, -42, .6, c) + bud(17.5, 13.5, 2.5, c) + bud(23.6, 10.2, 1.6, c) + knot(48, c))


def bottom_left(c):   # drawn in its own 60 x 60 box, the corner is at (0, 60)
    return (shaft(0, 14, c) + limb(((9.5, 14), (11, 32), (24, 49), (60, 50.500)), 4.6, 1.4, c) + limb(((5, 14), (1.5, 40), (12, 55.500), (60, 55.500)), 6.6, 3.6, c)
            + bud(17.5, 46.5, 2, c) + knot(12, c))


def frame(c):
    hi, mid, dark, line, _ = c
    s = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{S*2}" height="{S*2}" viewBox="0 0 {S} {S}"><defs><linearGradient id="g"><stop offset="0" stop-color="{mid}"/><stop offset=".35" stop-color="{hi}"/><stop offset="1" stop-color="{dark}"/></linearGradient>'
         f'<g id="t">{top_left(c)}</g><g id="b">{bottom_left(c)}</g><g id="s">{shaft(C, C + E, c)}</g></defs>')
    flip = f'transform="translate({S} 0) scale(-1 1)"'
    s += f'<use href="#t"/><use href="#t" {flip}/><use href="#s"/><use href="#s" {flip}/><use href="#b" y="{C+E}"/><g {flip}><use href="#b" y="{C+E}"/></g>'
    rail = lambda y, w, a: f'<rect x="{C}" y="{f(y-w/2)}" width="{E}" height="{w}" fill="{mid}"/><path d="M{C} {f(y-w/2)}h{E}M{C} {f(y+w/2)}h{E}" stroke="{line}" stroke-width=".9"/><path d="M{C} {f(y-w*.17)}h{E}" stroke="{hi}" stroke-width="1"/>'
    m = C + E / 2
    s += rail(4.5, 3.6, 0) + f'<path d="M{C} 10C{C+10} 10 {C+14} 12.500 {m} 12.500S{C+E-10} 10 {C+E} 10" fill="none" stroke="{line}" stroke-width="1.500"/>' + bud(m, 9, 1.8, c)
    s += rail(S - 4.5, 3.6, 0) + f'<path d="M{C} {S-9.500}h{E}" stroke="{line}" stroke-width="1.400"/>'
    return s + "</svg>"


def dial():
    """the ring of the timer: twelve leaves and buds round a twisted band"""
    c = COLORS["green"]; s = '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="-60 -60 120 120">'
    for k in range(12): s += f'<g transform="rotate({k*30})">' + (leaf(0, -49, -90, .62, c) if k % 3 == 0 else bud(0, -54, 2.1, c)) + '</g>'
    s += f'<circle r="47.500" fill="{c[1]}" stroke="{c[3]}" stroke-width="1"/><circle r="40.500" fill="#fff" stroke="{c[3]}" stroke-width="1"/>'
    for sign, op in ((1, .9), (-1, .45)):
        for k in range(36):
            a, b = math.radians(k * 10), math.radians(k * 10 + sign * 13)
            s += f'<path d="M{f(40.5*math.cos(a))} {f(40.5*math.sin(a))}L{f(47.5*math.cos(b))} {f(47.5*math.sin(b))}" stroke="{c[2]}" stroke-width=".9" opacity="{op}"/>'
    return s + "</svg>"


for n, c in COLORS.items(): open(os.path.join(OUT, f"frame-{n}.svg"), "w").write(frame(c))
open(os.path.join(OUT, "dial.svg"), "w").write(dial())

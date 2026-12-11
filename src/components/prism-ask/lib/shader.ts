// Fragment shader of the slab: graphite body, amber lit face, metal and enamel caps, yellow flaps.
// The table colours come from tokens.css through the c* uniforms.
export const FRAG = /* glsl */ `
precision highp float;

uniform vec2  uRes;
uniform float uT;
uniform sampler2D uMask;
uniform vec4  uMaskRect;   // x, y, w, h in scene px
uniform vec4  uField;      // cx, cy, half-w, half-h
uniform vec4  uBtn[3];     // cx, cy, r (0 = absent), smooth-union k
uniform vec4  uChip[6];    // status chip + attached files: cx, cy, half-w (0 = absent), half-h
uniform float uChipK[6];   // smooth-union radius of each chip
uniform vec2  uTilt;       // x: rotation about Y, y: rotation about X (rad)
uniform vec2  uAim;        // -1..1, pointer relative to the centre
uniform float uSheen;      // position of the sweeping glint
uniform float uInk;        // 0..1 fill of the send button
uniform float uSwirl;      // swirl angle of the liquid
uniform vec4  uPulse;      // x, y, radius, amplitude
uniform float uWipe;       // radius inside which typed text is washed away (<0 = off)
uniform vec3  uOrb;        // x, y, r
uniform float uOrbAct;
uniform float uOrbRot;
uniform float uZoom;
uniform vec2  uSpan;       // left and right extent of the whole composition

uniform vec3 cBg;       // --bg
uniform vec3 cLight;    // --light
uniform vec3 cShade;    // --shade
uniform vec3 cInk;      // --ink
uniform vec3 cSec;      // --ink-2
uniform vec3 cPink;     // --spec-1
uniform vec3 cYel;      // --spec-2
uniform vec3 cCyan;     // --spec-3
uniform vec2 uScene;    // size of the view the component is drawn in, px
uniform vec2 uCenter;   // where the component sits in that view
uniform float uFlat;    // 1 = plain background around the glass, 0 = lit studio surface

const float CAM = 2000.0;   // keystone strength of the tilt
const float HS  = 34.0;     // optical thickness, scene px
const vec2  PIV = vec2(540.0, 540.0);     // centre of the component, in its own coordinates

float gEdge = 1.0;   // 0 at the border of the drawn view, so the table meets the page ground without a seam

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

float smin(float a, float b, float k){
  if (k < 0.01) return min(a, b);
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}
float sdPill(vec2 p, vec2 b){
  float r = min(b.x, b.y);
  vec2 d = abs(p) - b + r;
  return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - r;
}
// x: union of field + buttons, y: chip, z: >0 where a button is the nearer body
vec3 parts(vec2 q){
  float df = sdPill(q - uField.xy, uField.zw);
  float d = df, db = 1.0e4;
  for (int i = 0; i < 3; i++){
    vec4 b = uBtn[i];
    if (b.z > 0.0){ float c = length(q - b.xy) - b.z; d = smin(d, c, b.w); db = min(db, c); }
  }
  float dc = 1.0e4;
  for (int i = 0; i < 6; i++){
    vec4 c = uChip[i];
    if (c.z > 0.0) dc = min(dc, sdPill(q - c.xy, c.zw));
  }
  return vec3(d, dc, df - db);
}
float map(vec2 q){
  float df = sdPill(q - uField.xy, uField.zw);
  float d = df;
  for (int i = 0; i < 3; i++){
    vec4 b = uBtn[i];
    if (b.z > 0.0) d = smin(d, length(q - b.xy) - b.z, b.w);
  }
  for (int i = 0; i < 6; i++){
    vec4 c = uChip[i];
    if (c.z > 0.0) d = smin(d, sdPill(q - c.xy, c.zw), uChipK[i]);
  }
  return d;
}

vec3 spectrum(float x){
  x = clamp(x, 0.0, 1.0);
  vec3 a = mix(cPink, cYel, smoothstep(0.0, 0.5, x));
  return mix(a, cCyan, smoothstep(0.5, 1.0, x));
}

vec2 lightDir(){ return normalize(vec2(-0.50, -0.86) - uAim * 0.45); }

// The table under the slab: near-black, one warm pool of light top-left, a tight contact shadow, a warm glow leaking out.
vec3 table(vec2 pp, vec2 scr){
  float rl = length(scr - vec2(250.0, 140.0));
  vec3 col = mix(cBg, cLight, 0.80 * smoothstep(1100.0, 60.0, rl));
  col = mix(col, cShade, 0.55 * smoothstep(480.0, 1300.0, rl));
  col = mix(col, cBg, max(uFlat, 1.0 - gEdge));   // on a page the table is the plain background, with no studio light

  float am = length(uAim);
  float d0 = map(pp - vec2(0.0, 3.0));
  float dS = map(pp - (vec2(4.0, 20.0) - uAim * 8.0));
  float sh = smoothstep(58.0, -26.0, dS);
  float contact = smoothstep(9.0, -5.0, d0);
  float under = smoothstep(6.0, -16.0, d0);
  col *= 1.0 - (0.78 * sh * sh + 0.5 * contact) * (1.0 - 0.82 * under);

  // a quiet warm light leaking under the slab, leaning away from the pointer
  float dC = map(pp - (vec2(3.0, 10.0) - uAim * 13.0));
  float spill = smoothstep(15.0 + 8.0 * am, -9.0, dC) * smoothstep(-16.0, 5.0, d0);
  float sx = (pp.x - uSpan.x) / max(uSpan.y - uSpan.x, 1.0);
  vec3 sc = spectrum(0.04 + 0.5 * sx + 0.14 * uAim.x) * 0.55;
  col = mix(col, col + sc, spill * (0.16 + 0.06 * am));
  return col;
}

vec3 maskAt(vec2 q){
  vec2 uv = (q - uMaskRect.xy) / uMaskRect.zw;
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return vec3(0.0);
  return texture2D(uMask, uv).rgb;
}
float inkCh(float x, vec3 s, float ink, float sec, float ico){
  x = mix(x, sec, s.g);
  x = mix(x, ink, s.r);
  x = mix(x, ico, s.b);
  return x;
}

// Studio around the glass, seen in reflection. x: luminance, y: key softbox.
vec2 envL(vec3 d, vec2 L){
  float e = mix(0.985, 0.90, smoothstep(0.0, 0.9, d.z));
  float away = clamp(0.5 - 0.5 * dot(normalize(d.xy + 1.0e-4), L), 0.0, 1.0);
  e -= (0.10 + 0.56 * away) * exp(-pow((d.z - 0.10) / 0.28, 2.0));
  vec2 kb = normalize(vec2(L.y * 0.84, 0.54));
  float box = smoothstep(0.872, 0.945, d.y * kb.x + d.z * kb.y + 0.10 * d.x * L.x);
  return vec2(e, box);
}

vec2 toPlane(vec2 p, float zOff, vec3 U, vec3 V, vec3 N){
  float det = U.x * V.y;
  vec2 w = p - PIV - zOff * N.xy;
  float b = w.y / V.y;
  float a = (w.x - b * V.x) / U.x;
  float zt = a * U.z + b * V.z;
  w = (p - PIV) * (CAM - zt) / CAM - zOff * N.xy;
  b = w.y / V.y;
  a = (w.x - b * V.x) / U.x;
  return PIV + vec2(a, b);
}

void main(){
  float sc = uRes.x / uScene.x;
  vec2 fv = gl_FragCoord.xy / sc;
  gEdge = smoothstep(0.0, 220.0, min(min(fv.x, uScene.x - fv.x), min(fv.y, uScene.y - fv.y)));
  vec2 p = PIV + (vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / sc - uCenter) / uZoom;

  // tilted plate: one continuous surface, no separate side wall
  float cy = cos(uTilt.x), sy = sin(uTilt.x), cx = cos(uTilt.y), sx = sin(uTilt.y);
  vec3 U = vec3(cy, 0.0, -sy);
  vec3 V = vec3(sx * sy, cx, sx * cy);
  vec3 N = vec3(sy * cx, -sx, cx * cy);
  vec2 qT = toPlane(p, 0.0, U, V, N);
  float dT = map(qT);

  vec3 col = table(qT, p);

  if (dT < 1.5){
    vec3 pr = parts(qT);
    vec2 g = vec2(map(qT + vec2(1.0, 0.0)) - dT, map(qT + vec2(0.0, 1.0)) - dT);
    g /= max(length(g), 1.0e-4);
    vec2 L = lightDir();
    vec3 Iv = vec3(-U.z, -V.z, -N.z);            // view direction in the plate frame

    float chipW = smoothstep(-6.0, 6.0, pr.x - pr.y);
    float btnW = smoothstep(-4.0, 4.0, pr.z);
    float w  = mix(mix(34.0, 24.0, btnW), 14.0, chipW);
    float hb = mix(mix(29.0, 22.0, btnW), 11.0, chipW);
    float th = mix(HS, 18.0, chipW);
    // the bevel reads wider on the raised side and tighter on the dipped side
    float asym = 1.0 - 1.5 * dot(g, N.xy);
    w *= asym; hb *= asym;
    float s  = max(-dT, 0.0);
    float u  = clamp(s / w, 0.0, 1.0);
    float cu = 1.0 - u;
    float hgt = sqrt(max(1.0 - cu * cu, 0.0));
    float slope = (hb / w) * cu / max(hgt, 0.26);
    vec3 n = vec3(g * slope, 1.0);

    // travelling pulse bends the surface
    vec2 pv = qT - uPulse.xy;
    float pl = length(pv);
    float px = (pl - uPulse.z) / 34.0;
    float wv = -px * exp(-px * px) * uPulse.w;
    n.xy += (pv / max(pl, 1.0)) * wv * 1.9;
    n = normalize(n);

    // refraction, measured against the flat face: nothing shifts where the glass is flat
    vec3 R  = refract(Iv, n, 1.0 / 1.5);
    vec3 R0 = refract(Iv, vec3(0.0, 0.0, 1.0), 1.0 / 1.5);
    float thick = th * (0.35 + 0.65 * hgt);
    vec2 off = (R.xy / max(-R.z, 0.35) - R0.xy / max(-R0.z, 0.35)) * thick;

    vec3 c = table(qT + off, p + off);
    float vy = clamp((qT.y - uField.y) / max(uField.w * 2.0, 1.0) + 0.5, 0.0, 1.0);
    // body: graphite plastic, a little lighter on top
    vec3 slab = mix(vec3(0.165, 0.169, 0.180), vec3(0.098, 0.098, 0.110), vy);
    c = mix(c * 0.4, slab, 0.88);

    // nearest button and nearest chip
    vec4 nb = uBtn[0];
    float nbd = 1.0e4;
    for (int i = 0; i < 3; i++){
      vec4 b = uBtn[i];
      if (b.z > 0.0){ float dd = length(qT - b.xy) - b.z; if (dd < nbd){ nbd = dd; nb = b; } }
    }
    vec4 nc = uChip[0];
    float ncd = 1.0e4;
    for (int i = 0; i < 6; i++){
      vec4 ch = uChip[i];
      if (ch.z > 0.0){ float dd = sdPill(qT - ch.xy, ch.zw); if (dd < ncd){ ncd = dd; nc = ch; } }
    }

    // the lit face: an amber window sunk into the slab, brightest at the bottom, glare on top
    vec2 wb = max(uField.zw - 11.0, vec2(1.0));
    float dW = sdPill(qT - uField.xy, wb);
    float wy = clamp((qT.y - (uField.y - wb.y)) / (2.0 * wb.y), 0.0, 1.0);
    float wx = clamp((qT.x - uField.x) / wb.x, -1.0, 1.0);
    float rb = length(vec2(wx * 0.9, (1.0 - wy) * 1.3));
    vec3 face = mix(vec3(1.0, 0.910, 0.722), vec3(0.969, 0.812, 0.525), smoothstep(0.0, 0.55, rb));
    face = mix(face, vec3(0.910, 0.678, 0.341), smoothstep(0.55, 1.25, rb));
    face = mix(face, vec3(0.47, 0.235, 0.0), 0.35 * smoothstep(-26.0, 0.0, dW) + 0.30 * smoothstep(-12.0, 0.0, dW) * (1.0 - wy));
    float t2 = (qT.x - (uField.x - wb.x)) / (2.0 * wb.x) * 0.85 + wy * 0.35;
    face += vec3(1.0, 0.97, 0.9) * (1.0 - smoothstep(0.30, 0.34, t2)) * mix(0.16, 0.03, smoothstep(0.0, 0.32, t2));
    // groove around the window, light lip below it
    c = mix(c, vec3(0.040, 0.040, 0.046), smoothstep(8.0, 3.0, dW) * smoothstep(-1.0, 1.0, dW));
    c += 0.10 * exp(-pow((dW - 9.0) / 1.2, 2.0)) * smoothstep(0.1, 0.7, g.y);
    c = mix(c, face, smoothstep(0.75, -0.75, dW * sc * uZoom));

    // caps in wells: the button body is the well, the cap sits inside it at 0.8 of the radius
    {
      vec2 l = (qT + off * 0.4 - nb.xy) / max(nb.z, 1.0);
      float rr = length(l);
      float body = btnW * step(0.0, nb.z);
      vec3 well = mix(vec3(0.030, 0.030, 0.034), vec3(0.090, 0.090, 0.098), smoothstep(-0.9, 0.9, l.y));
      c = mix(c, well, body * smoothstep(1.02, 0.96, rr));
      float rd = length(l - vec2(-0.30, -0.40)) / 1.1;
      vec3 metal = rd < 0.6 ? mix(vec3(0.957, 0.957, 0.949), vec3(0.788, 0.788, 0.776), rd / 0.6)
                            : mix(vec3(0.788, 0.788, 0.776), vec3(0.604, 0.604, 0.588), clamp((rd - 0.6) / 0.4, 0.0, 1.0));
      vec3 key = mix(vec3(0.200, 0.202, 0.215), vec3(0.108, 0.108, 0.120), smoothstep(-0.8, 0.8, l.y));
      key += 0.07 * smoothstep(0.9, 0.0, length(l - vec2(-0.28, -0.42)));
      vec3 cap = (abs(nb.x - uBtn[2].x) < 1.0 && uBtn[2].z > 0.0) ? key : metal;
      cap *= 1.0 - 0.22 * smoothstep(0.55, 0.80, rr) * smoothstep(-0.2, 0.9, l.y);
      c = mix(c, cap, body * smoothstep(0.80, 0.765, rr));
      // 1 px light lip on the lower edge of the well
      c += 0.10 * body * exp(-pow((rr - 1.0) * nb.z / 1.5, 2.0)) * smoothstep(0.1, 0.8, l.y);
    }

    // chips: signal-yellow flaps with printed ink
    {
      float ch = smoothstep(-6.0, 6.0, pr.x - pr.y);
      float cy = clamp((qT.y - nc.y) / max(nc.w, 1.0) * 0.5 + 0.5, 0.0, 1.0);
      vec3 flap = mix(vec3(0.949, 0.761, 0.188), vec3(0.870, 0.667, 0.090), cy);
      c = mix(c, flap, ch * smoothstep(1.5, 5.0, s));
    }

    // enamel liquid inside the send button
    vec3 icoCol = vec3(0.957, 0.957, 0.961);
    vec4 sb = uBtn[2];
    if (sb.z > 0.0 && uInk > 0.001){
      vec2 l = (qT + off * 0.6 - sb.xy) / sb.z;
      float rr = length(l);
      float yl = mix(1.06, -1.06, uInk) + 0.05 * sin(l.x * 5.0 + uT * 3.5904);
      float m = smoothstep(0.80, 0.765, rr) * smoothstep(yl - 0.03, yl + 0.03, l.y);
      float ang = atan(l.y, l.x) + uSwirl * (1.2 - rr);
      float st = sin(ang * 3.0 + rr * 7.0) * 0.5 + 0.5;
      st *= st;
      float lit2 = smoothstep(1.1, 0.0, length(l - vec2(-0.30, -0.40)));
      vec3 liq = mix(cPink * vec3(0.82, 0.55, 0.40), cPink * vec3(1.0, 1.15, 1.2), lit2);
      liq += vec3(0.10, 0.07, 0.03) * st * (0.35 + rr);
      liq = mix(liq, spectrum(fract(ang * 0.159 + rr * 0.6) * 0.5), 0.14 * st * smoothstep(0.35, 0.8, rr));
      liq += 0.22 * smoothstep(0.06, 0.0, abs(l.y - yl)) * step(uInk, 0.985);
      c = mix(c, liq, m);
      icoCol = mix(icoCol, vec3(1.0), m);
    }

    // text and icons: sharp on the flat face, bent and dispersed only by the bevel and the pulse
    float disp = 0.10;
    vec3 sR = maskAt(qT + off * (1.0 - disp));
    vec3 sG = maskAt(qT + off);
    vec3 sBl = maskAt(qT + off * (1.0 + disp));
    if (uWipe > 0.0 && qT.x < uField.x + uField.z){
      float wp = smoothstep(uWipe - 26.0, uWipe + 26.0, pl);
      sR.rg *= wp; sG.rg *= wp; sBl.rg *= wp;
    }
    c.r = inkCh(c.r, sR,  cInk.r, cSec.r, icoCol.r);
    c.g = inkCh(c.g, sG,  cInk.g, cSec.g, icoCol.g);
    c.b = inkCh(c.b, sBl, cInk.b, cSec.b, icoCol.b);

    // orb: an orange enamel cap in a well, with a spark
    {
      vec2 l = (qT + off * 0.5 - uOrb.xy) / uOrb.z;
      float rr = dot(l, l);
      float lr = sqrt(rr);
      float oa = step(0.001, uOrb.z);
      vec3 well = mix(vec3(0.030, 0.030, 0.034), vec3(0.090, 0.090, 0.098), smoothstep(-0.9, 0.9, l.y));
      c = mix(c, well, oa * smoothstep(1.26, 1.20, lr));
      c += 0.12 * oa * exp(-pow((lr - 1.24) / 0.05, 2.0)) * smoothstep(0.1, 0.8, l.y);
      if (rr < 1.1){
        float z = sqrt(max(1.0 - rr, 0.0));
        vec3 on = vec3(l, z);
        float rd = length(l - vec2(-0.20, -0.40)) / 1.45;
        vec3 oc = rd < 0.45 ? mix(vec3(1.0, 0.541, 0.361), vec3(1.0, 0.353, 0.122), rd / 0.45)
                            : mix(vec3(1.0, 0.353, 0.122), vec3(0.847, 0.251, 0.047), clamp((rd - 0.45) / 0.55, 0.0, 1.0));
        float fr = pow(1.0 - z, 2.0);
        oc *= 1.0 - 0.28 * fr * smoothstep(-0.3, 0.9, l.y);
        oc += 0.34 * pow(max(dot(on, normalize(vec3(L * 0.72, 0.72))), 0.0), 26.0);
        float ca = cos(uOrbRot), sa = sin(uOrbRot);
        vec2 r2 = vec2(ca * l.x - sa * l.y, sa * l.x + ca * l.y);
        float sz = 0.60 * (1.0 + 0.04 * sin(uT * 2.6928) + 0.10 * uOrbAct * sin(uT * 5.3856));
        // four-point spark: distance estimate keeps the tips solid at any size or angle
        vec2 sa2 = max(abs(r2), vec2(0.03));
        float f = pow(sa2.x, 0.55) + pow(sa2.y, 0.55) - pow(sz, 0.55);
        vec2 gr = 0.55 * pow(sa2, vec2(-0.45));
        float sd = f / length(gr) - 0.04;
        float pxl = 1.0 / (uOrb.z * sc * uZoom);
        oc += vec3(0.30, 0.22, 0.14) * exp(-rr * 5.0) * (0.22 + 0.6 * uOrbAct);
        oc = mix(oc, vec3(1.0, 0.97, 0.92), smoothstep(pxl, -pxl, sd));
        c = mix(c, oc, smoothstep(1.0, 0.93, lr));
      }
    }

    // reflection of the room in the glass over the slab: dim and warm, the horizon line still splits per channel
    float fz = 1.0 - n.z;
    float Fw = clamp(0.03 + 2.3 * pow(fz, 1.3), 0.0, 0.92);
    vec2 eR = envL(reflect(Iv, normalize(vec3(n.xy * 0.78, n.z))), L);
    vec2 eG = envL(reflect(Iv, n), L);
    vec2 eB = envL(reflect(Iv, normalize(vec3(n.xy * 1.26, n.z))), L);
    vec3 warm = vec3(1.0, 0.93, 0.82);
    c = mix(c, vec3(eR.x, eG.x, eB.x) * warm * 0.34, Fw * 0.8);
    c += vec3(eR.y, eG.y, eB.y) * warm * 0.30;

    // gloss on the flat face: a soft-box strip just inside the bevel, on the lit side
    float lit = dot(g, L);
    float strip = smoothstep(w + 1.0, w + 3.5, s) * smoothstep(w + 15.0, w + 10.5, s) * smoothstep(0.50, 0.92, lit);

    // edge definition: a dark contact line and the light top bevel
    c = mix(c, vec3(0.02, 0.02, 0.025), 0.55 * smoothstep(2.4, 0.0, s));
    c += 0.20 * exp(-pow((s - 3.2) / 1.6, 2.0)) * clamp(lit * 0.7 + 0.3, 0.0, 1.0);

    // sweeping glint and the crest of the pulse
    float bandS = exp(-pow((dot(qT, vec2(0.94, 0.342)) - uSheen) / 80.0, 2.0));
    c += warm * bandS * (exp(-pow((u - 0.2) / 0.16, 2.0)) * 0.36 + 0.02 * hgt + 0.12 * strip);
    c += mix(vec3(1.0), cPink, 0.6) * abs(wv) * 0.42;

    col = mix(col, c, smoothstep(0.75, -0.75, dT * sc * uZoom));
  }

  col += (hash(floor(gl_FragCoord.xy)) - 0.5) * 0.028;
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

export const VERT = /* glsl */ `attribute vec2 a; void main(){ gl_Position = vec4(a, 0.0, 1.0); }`;

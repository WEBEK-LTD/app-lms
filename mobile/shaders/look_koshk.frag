#version 460 core
#include <flutter/runtime_effect.glsl>
precision highp float;

// 311 The kiosk. Drawn once: which way the cellophane faces at every point
// (0), and a solid of printed ink with a disc of a second ink over it (2).
// Drawn live: the cellophane itself (1), only its light and shade, so the
// piece stays under it. [uFold] is how far the sheet has come off, in points
// from the sticker along [uDir]; the loose part rolls over a tube of radius
// [uCurl] and lies upside down on the rest. Light comes from the top right.
uniform float uMode;
uniform vec2 uRes;
uniform vec4 uSheet;
uniform vec3 uMid;
uniform float uSeed;
uniform float uScale;
uniform vec2 uDir;
uniform vec2 uLight;
uniform vec2 uMove;
uniform vec3 uPress;
uniform float uFold;
uniform float uTorn;
uniform float uCurl;
uniform float uPull;
uniform float uBand;
uniform float uFlutter;
uniform float uTime;
uniform float uFade;
uniform float uInked;
uniform vec3 uInk;
uniform vec3 uOver;
uniform sampler2D uFolds;
uniform sampler2D uSticker;
uniform sampler2D uPrint;
out vec4 o;

const float PI = 3.14159;
const vec2 SUN = vec2(.70, -.71);

float h1(float n) { return fract(sin(n * 12.9898 + uSeed * 37.7) * 43758.5453); }
vec2 h2(vec2 p) {
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return fract(sin(p + uSeed) * 43758.5453) * 2. - 1.;
}
float gn(vec2 p) {
  vec2 i = floor(p), f = fract(p), u = f * f * f * (f * (f * 6. - 15.) + 10.);
  return mix(mix(dot(h2(i), f), dot(h2(i + vec2(1., 0.)), f - vec2(1., 0.)), u.x),
             mix(dot(h2(i + vec2(0., 1.)), f - vec2(0., 1.)), dot(h2(i + vec2(1., 1.)), f - vec2(1., 1.)), u.x), u.y);
}

// ---- The folds of a new sheet ----
float swell(vec2 p, float a, vec2 k) {
  float c = cos(a), s = sin(a);
  return gn(vec2(c * p.x + s * p.y, -s * p.x + c * p.y) * k);
}
float field(vec2 p) {
  return swell(p, .62, vec2(1. / 520., 1. / 130.)) * 24. + swell(p + 400., -.95, vec2(1. / 600., 1. / 170.)) * 22. +
         swell(p + 90., .25, vec2(1. / 210., 1. / 60.)) * 4.;
}
// A fold from c in direction a: steep on one side, soft on the other.
vec2 fold(vec2 p, vec2 c, float a, float len, float wide, float amp, float bend, float skew) {
  vec2 t = vec2(cos(a), sin(a)), m = vec2(-t.y, t.x), d = p - c;
  float s = dot(d, t) / len;
  if (s < -.05 || s > 1.) return vec2(0.);
  float x = dot(d, m) + bend * s * s * len;
  float env = smoothstep(-.03, .05, s) * (1. - s) * (1. - s * .4), w = wide * (.4 + 1.1 * s);
  float u = x / (x > 0. ? w : w * skew);
  return m * amp * env * 2.33 * u * exp(-u * u);
}
vec4 folds(vec2 at) {
  vec2 size = uRes / uScale, p = at / uScale, mid = uMid.xy / uScale;
  float r = uMid.z / uScale;
  vec2 n = -vec2(field(p + vec2(1.5, 0.)) - field(p - vec2(1.5, 0.)), field(p + vec2(0., 1.5)) - field(p - vec2(0., 1.5))) / 3.;
  for (int i = 0; i < 44; i++) {  // gathered at the two welded ends
    float f = float(i), top = mod(f, 2.);
    float k = (floor(f / 2.) + .5 + (h1(f + .1) - .5) * .9) / 22., out_ = (k - .5) * .55 + (h1(f + .2) - .5) * .5;
    n += fold(p, vec2(k * size.x, top > .5 ? 0. : size.y), top > .5 ? 1.5708 - out_ : -1.5708 + out_,
              mix(70., 430., pow(h1(f + .3), 2.2)), mix(5., 19., h1(f + .4)), mix(.35, .95, h1(f + .5)), (h1(f + .6) - .5) * .16, .55);
  }
  if (r > .5) {
    for (int i = 0; i < 17; i++) {  // drawn together by the sticker
      float f = float(i) + 60., a = (float(i) + h1(f) * .7) / 17. * 6.2832;
      n += fold(p, mid + vec2(cos(a), sin(a)) * r * .92, a, mix(60., 330., pow(h1(f + .3), 1.7)), mix(4., 13., h1(f + .4)),
                mix(.45, 1., h1(f + .5)), (h1(f + .6) - .5) * .2, .5);
    }
  }
  for (int i = 0; i < 9; i++) {  // hanging across the sheet
    float f = float(i) + 120., a = .95 + (h1(f + .1) - .5) * .7 + (h1(f + .2) > .66 ? 1.25 : 0.);
    vec2 c = vec2(h1(f + .3) * 1.1 - .05, h1(f + .4) * .9 - .1) * size;
    float len = mix(.45, 1., h1(f + .5)) * length(size) * .72;
    n += fold(p, c - vec2(cos(a), sin(a)) * len * .3, a, len, mix(13., 36., h1(f + .6)), mix(.3, .62, h1(f + .7)), (h1(f + .8) - .5) * .2, .42);
  }
  vec2 w = p + vec2(gn(p / 150. + 3.), gn(p / 150. + 17.)) * 9. + vec2(gn(p / 26. + 31.), gn(p / 26. + 47.)) * 1.1;
  for (int i = 0; i < 34; i++) {  // sharp creases
    float f = float(i) + 200., a = (h1(f + .1) - .5) * 1.3 + (h1(f + .2) > .55 ? 1.9 : .8);
    n += fold(w, vec2(h1(f + .3), h1(f + .4)) * size, a, mix(40., 260., pow(h1(f + .5), 1.8)), mix(1.2, 4.5, h1(f + .6)),
              mix(.25, .7, h1(f + .7)), (h1(f + .8) - .5) * .1, .6);
  }
  // Eight bits hold it; a little noise keeps its slopes free of steps.
  vec2 dither = (fract(sin(vec2(dot(at, vec2(12.9, 78.2)), dot(at, vec2(39.3, 11.1)))) * 43758.5) - .5) / 255.;
  return vec4(clamp(n * .25 + .5 + dither, 0., 1.), 0., 1.);
}

// ---- The film ----
float box(vec2 p, vec2 c, vec2 b, float a, float s) {
  p -= c;
  float C = cos(a), S = sin(a);
  p = vec2(C * p.x + S * p.y, -S * p.x + C * p.y);
  vec2 d = abs(p) - b;
  return (1. - smoothstep(-s, s, d.x)) * (1. - smoothstep(-s, s, d.y));
}
// What it mirrors: morning light, a shop window beside it, the pavement.
vec2 light(vec2 n, vec2 at) {
  const float aa = .03;
  vec2 q = (at / uRes - .5) * vec2(uRes.x / uRes.y, 1.), m = n + q * .30 + uLight;
  float l = dot(n + uLight * .35 + q * .05, SUN);
  vec2 g = m - SUN * .52;
  float along = dot(g, vec2(SUN.y, -SUN.x)), to = dot(g, SUN);
  float core = exp(-to * to / (.016 + aa * .12) - along * along / .10) * (.95 - .5 * aa), soft_ = pow(clamp(l * 1.45, 0., 1.), 1.7);
  float pane = box(m, vec2(.30, -.36), vec2(.26, .20), .42, .05 + aa) * (1. - .55 * box(m, vec2(.30, -.36), vec2(.012, .5), .42, .012 + aa));
  vec2 b = m - vec2(-.55, .62);
  float back = exp(-dot(b, b) / .05);
  return vec2(min(.96, core * .80 + soft_ * .42 + pane * .13 + back * .24), pow(clamp(-l * 1.5, 0., 1.), 1.35) * .46 + .012);
}
vec4 film(vec2 n, vec2 at, float haze, float back) {
  vec2 h = light(n, at);
  h.x *= mix(1., .52, back);
  haze += .05 * back;
  h.y += .05 * back;
  return vec4(vec3(.97, .985, 1.) * h.x + haze, clamp(1. - (1. - h.y) * (1. - h.x) + haze, 0., 1.));
}
vec4 over(vec4 a, vec4 b) { return vec4(min(a.rgb, vec3(a.a)) + b.rgb * (1. - a.a), a.a + b.a * (1. - a.a)); }
vec4 line(float d, float w, float k) { return vec4(1.) * (1. - smoothstep(0., w, abs(d))) * k; }

float edge(vec2 m) {
  vec2 a = m - uSheet.xy, b = uSheet.xy + uSheet.zw - m;
  return min(min(a.x, b.x), min(a.y, b.y));
}
// How far inside the line where it gives way: along the welds, never
// straight, and round the sticker.
float inside(vec2 m) {
  vec2 a = m - uSheet.xy, b = uSheet.xy + uSheet.zw - m;
  float dx = min(a.x, b.x) - uBand * .3, dy = min(a.y, b.y) - uBand, along = dx < dy ? m.y : m.x, k = max(.7, uScale);
  float rag = gn(vec2(along / (52. * k), uSeed + (dx < dy ? 3. : 9.))) * 9. * k +
              (abs(fract(along / (15. * k) + gn(vec2(along / (37. * k), 4.))) - .5) - .25) * 5. * k + gn(vec2(along / 3.3, 2.)) * 1.7;
  return max(min(dx, dy) - abs(rag) * .8, uMid.z < 1. ? -99. : uMid.z * 1.16 + rag * .4 - length(m - uMid.xy));
}
vec2 slope(vec2 m) {
  vec2 n = (texture(uFolds, clamp((m - uSheet.xy) / uSheet.zw, 0., 1.)).xy - .5) * 4.;
  vec2 a = m - uSheet.xy, b = uSheet.xy + uSheet.zw - m;
  n *= mix(.25, 1., smoothstep(uBand * .75, uBand * 1.3, min(a.y, b.y)));
  if (uPress.z > .001) {  // a finger pushes it in
    vec2 g = m - uPress.xy;
    float r = length(g) + .001;
    n -= g / r * uPress.z * (r / 46.) * exp(-r * r / 5200.) * 1.1;
    n += vec2(-g.y, g.x) / r * uPress.z * sin(atan(g.y, g.x) * 11. + uSeed) * .3 * exp(-r / 90.) * smoothstep(8., 40., r);
  }
  return n;
}
// Folds that run out from the hand that pulls.
vec2 strain(vec2 m) {
  vec2 g = m - uMid.xy - uDir * (uFold - uMid.z * .2);
  float r = length(g) + .001;
  vec2 u = g / r;
  float a = atan(u.y, u.x), k = gn(vec2(a * 4.2, uSeed + 5.)) * 2.6 + gn(vec2(a * 9., uSeed + 8.));
  return vec2(-u.y, u.x) * k * uPull * exp(-r / (190. * uScale)) * smoothstep(uMid.z * .5, uMid.z * 1.1, length(m - uMid.xy));
}
vec4 weld(vec2 p) {
  vec2 a = p - uSheet.xy, b = uSheet.xy + uSheet.zw - p;
  float e = min(a.y, b.y), in_ = 1. - smoothstep(uBand - .8, uBand + .2, e);
  if (in_ <= 0.) return vec4(0.);
  float q = .5 + .5 * sin(p.x * 1.4), shine = .35 + .65 * smoothstep(-.25, .35, gn(vec2(p.x / (130. * uScale) + uLight.x * 2., uSeed)));
  vec4 c = over(vec4(0., 0., 0., (1. - q) * .10), vec4(1.) * q * .20 * shine);
  return over(line(e - uBand, 1.2, .35 * shine), c) * in_;
}
// Ink on the film; from behind only its white ground shows.
vec4 ink(vec2 m, float back) {
  if (uInked < .5) return vec4(0.);
  vec4 k = texture(uPrint, clamp((m - uSheet.xy) / uSheet.zw, 0., 1.));
  if (back > .5 && k.a > .002) return vec4(mix(vec3(.95, .925, .86), k.rgb / k.a, .30), 1.) * k.a * .94;
  return k;
}
vec4 sheet(vec2 n, vec2 m, vec2 at, float back, float haze, float bent) {
  vec4 f = film(n, at, haze, back), k = ink(m, back);
  if (k.a > 0.) {
    k.rgb *= 1. - bent * .8;
    f = over(f, k);
  }
  if (uMid.z < 1.) return f;
  vec2 t = (m - uMid.xy - uMove) / (uMid.z * 2.) + .5;
  if (t.x < 0. || t.y < 0. || t.x > 1. || t.y > 1.) return f;
  k = texture(uSticker, t);
  if (k.a <= 0.) return f;
  vec2 h = light(n * .3, at);
  if (back > .5) k.rgb = mix(vec3(.94, .915, .85) * k.a, k.rgb, .09);
  k.rgb = k.rgb * (1. - bent) + h.x * .16 * k.a;
  return back > .5 ? over(f * .45 * k.a, over(k, f)) : over(k, f);
}
vec4 look(vec2 p) {
  vec4 c = vec4(0.);
  float s = dot(p - uMid.xy, uDir) - uFold, R = max(uCurl, .5), e = edge(p);
  bool open = uFold > .5, parted = open || uTorn > 0.;
  // 1. What still lies flat, and the welded ends that stay behind.
  float in_ = parted ? inside(p) : 99., down = open ? smoothstep(-.8, .8, s) : 1.;
  float cov = smoothstep(-.6, .6, e) * max(down, parted ? 1. - smoothstep(-.7, .7, in_) : 1.);
  if (cov > 0.) {
    vec2 n = slope(p);
    if (uPull > 0.) n += strain(p);
    vec4 f = sheet(n, p, p, 0., .016, 0.);
    if (uMid.z > 1.)
      f = over(f, vec4(0., 0., 0., .26 * (1. - smoothstep(-3., 9. * uScale, length(p - uMid.xy - uMove - vec2(1.5, 3.) * uScale) - uMid.z))));
    f = over(weld(p), f);
    f = over(line(e - .8, 1.3, .4), f);
    if (parted) f = over(line(in_, 1.8, .7 * (dot(p - uMid.xy, uDir) < max(uTorn, uFold) ? 1. : 0.)), f);
    c = f * cov;
  }
  if (open) {
    // Its shade on everything under it.
    vec2 lp = p - vec2(R * .5 + 4., R * .7 + 6.);
    float ls = dot(lp - uMid.xy, uDir) - uFold;
    vec2 lm = lp - uDir * (PI * R + 2. * ls);
    c = over(vec4(0., 0., 0., .20 * smoothstep(-30., 24., inside(lm)) * smoothstep(-R - 30., -R + 10., ls)), c);
    if (s > -R && s <= 0.) {
      // 2. The roll: the side that comes up, then the one going over it.
      float arc = R * asin(clamp(-s / R, 0., 1.)), t = arc / R, graze = (1. - cos(t)) * (1. - cos(t));
      vec2 m1 = p - uDir * (arc + s), m2 = p - uDir * (PI * R - arc + s);
      float i2 = inside(m2), a1 = smoothstep(-.7, .7, inside(m1)), a2 = smoothstep(-.7, .7, i2);
      if (a1 > 0.) c = over(sheet(slope(m1) * cos(t) + uDir * sin(t) * .9, m1, p, 0., .02 + .10 * graze, sin(t) * .35) * a1, c);
      if (a2 > 0.) {
        vec2 n = slope(m2);
        n = -(n - 2. * dot(n, uDir) * uDir) * cos(t) - uDir * sin(t) * .95;
        vec4 f = sheet(n, m2, p, 1., .04 + .30 * graze, sin(t) * .22);
        float run = dot(p, vec2(-uDir.y, uDir.x)), z = (sin(t) - .80) / .11;
        float tube = exp(-z * z) * (.42 + .5 * gn(vec2(run / (70. * uScale), uSeed + 2.)));
        f = over(vec4(1.) * clamp(tube, 0., .8) * .8, f);
        f = over(line(i2, 1.9, .75), f);
        c = over(f * a2, c);
        // The bend itself: one sharp crease with a dark line beside it.
        float cr = s + R;
        c = over(vec4(0., 0., 0., .36 * smoothstep(1.6, 2.4, cr) * (1. - smoothstep(2.6, 5.5, cr)) * a2), c);
        c = over(vec4(1.) * (1. - smoothstep(1., 2.1, cr)) * .9 * a2, c);
      }
    } else if (s > 0.) {
      // 3. The loose part, upside down over the rest.
      vec2 m = p - uDir * (PI * R + 2. * s);
      float ins = inside(m), a = smoothstep(-.7, .7, ins);
      if (a > 0.) {
        vec2 n = slope(m), wave = uDir * sin(dot(p, uDir) / (34. * uScale) - uTime * 9. + gn(p / 120.) * 4.) * uFlutter * .35;
        n = -(n - 2. * dot(n, uDir) * uDir) * 1.1 - uDir * .30 * exp(-s / (R * 1.4)) + wave;
        c = over(over(line(ins, 2., .8), sheet(n, m, p, 1., .045, 0.)) * a, c);
      }
    }
  }
  return c * uFade;
}

// ---- Printed ink: a little uneven, with specks where the paper shows ----
vec4 ground(vec2 p) {
  vec3 c = uInk;
  if (uMid.z > 0.) {
    float d = uMid.z - length(p - uMid.xy);
    float y = (p.y - uMid.y + uMid.z) / (2. * uMid.z);
    vec2 g = mat2(.7071, .7071, -.7071, .7071) * p / 4.6;
    float dot_ = length(fract(g) - .5), size = mix(.76, .04, smoothstep(.48, 1., y));
    float a = smoothstep(-.6, .6, d) * (y < .48 ? 1. : 1. - smoothstep(size - .09, size + .09, dot_));
    c = mix(c, c * uOver, a);
  }
  c *= .985 + .03 * gn(p / 90.) + .012 * gn(p / 7.);
  vec2 q = p / 5.2, i = floor(q);
  vec2 h = h2(i) * .5 + .5, h_ = h2(i + 71.) * .5 + .5;
  float much = smoothstep(-.1, .5, gn(p / 74. + 5.));
  float r = .02 + .15 * h_.x * h_.x;
  float speck = (1. - smoothstep(r, r + .12, length(fract(q) - .2 - h * .6))) * step(1. - .045 - .10 * much, h_.y);
  c = mix(c, vec3(1., .97, .92), speck * .62);
  return vec4(c, 1.);
}

void main() {
  vec2 p = FlutterFragCoord().xy;
  if (uMode < .5) o = folds(p);
  else if (uMode < 1.5) o = look(p);
  else o = ground(p);
}

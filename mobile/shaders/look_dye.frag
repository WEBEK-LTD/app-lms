#version 460 core
#include <flutter/runtime_effect.glsl>
// 311 The dye bath (the look Sabgha): a wall lit by the dye, a garment and
// the dye's name standing in a pool of it, mirrored by its waves. A dye
// picked spreads over the pool from where its bead fell and climbs the wall
// and the cloth. Lengths are logical pixels; colours are squared (linear
// enough) until the last line.
precision highp float;
uniform vec2 uSize;
uniform float uTime;
uniform vec4 uSet;    // waterline y, eye y, the wall's depth, the torn edge's height
uniform vec4 uCut;    // the garment: x, y, width, height (width 0: none)
uniform vec4 uNext;   // the next dye's garment
uniform vec4 uWord;   // the word's box (width 0: none)
uniform vec4 uMove;   // the change 0..1, where it began x, how high the cloth is wet, how much of the picture stirs
uniform vec4 uDrop1;  // a ring on the pool: x, z, age in seconds, strength
uniform vec4 uDrop2;
uniform vec3 uA0; uniform vec3 uA1; uniform vec3 uA2; uniform vec3 uA3; uniform vec3 uA4; uniform vec3 uA5;
uniform vec3 uN0; uniform vec3 uN1; uniform vec3 uN2; uniform vec3 uN3; uniform vec3 uN4; uniform vec3 uN5;
uniform vec4 uPage;   // the page under the torn edge; w: 1 the light at the left, -1 at the right
uniform sampler2D tRip;
uniform sampler2D tCut;
uniform sampler2D tNext;
uniform sampler2D tWord;
uniform sampler2D tWordNext;
out vec4 o;

// pow() of a negative is undefined: a square is a product.
float sqr(float x) { return x * x; }
vec3 rip(vec2 u) { return texture(tRip, fract(u)).rgb; }
bool inside(vec2 g) { return g.x > 0. && g.x < 1. && g.y > 0. && g.y < 1.; }
vec4 px(vec4 c) { vec3 k = c.rgb / max(c.a, .004); return vec4(k * k * c.a, c.a); }

// How far a place is behind the edge of the climbing dye (in heights).
float drunk(vec2 p) {
  float k = uMove.x;
  if (k <= 0.) return -1.;
  float h = uSize.y, l = uSet.x;
  float g = l - k * (l * 1.32 + 12.) - k * (1. - k) * l * 1.5 * exp(-sqr((p.x - uMove.y) / (h * .34)))
    + (rip(vec2(p.x / h * .6, .13)).b - .5) * h * .30 + (rip(vec2(p.x / h * 3.3, p.y / h * .22)).b - .5) * h * .12
    + (rip(vec2(p.x / h * 13., p.y / h * .6)).b - .5) * h * .055;
  return (p.y - g) / h;
}
vec3 wall(vec2 p, vec3 lit, vec3 mid, vec3 edge) {
  float k = max(uSize.x, uSize.y * .95);
  vec2 q = (p - vec2(uSize.x * (uPage.w > 0. ? .36 : .64), uSize.y * .24)) / k;
  float foot = uSet.y + (uSet.x - uSet.y) / uSet.z;
  float a = exp(-dot(q, q) * 5.2) + exp(-sqr((p.y - foot) / (uSize.y * .15))) * (.26 + .16 * sin(p.x / k * 3. - uTime * .21));
  return mix(mix(edge, mid, smoothstep(-.05, .52, a)), lit, smoothstep(.42, 1.12, a));
}
vec3 back(vec2 p) {
  vec3 c = wall(p, uA0, uA1, uA2);
  if (uMove.x <= 0.) return c;
  float k = drunk(p), wash = smoothstep(-.034, .004, k), full = smoothstep(.002, .034, k);
  c = mix(c, c * (uN0 * .95 + .22) / max(vec3(.22), (uN0 * .95 + .22) * .82 + .18), wash * .85);
  return mix(c, wall(p, uN0, uN1, uN2), full) * (1. - .10 * full * smoothstep(.10, .02, k));
}
vec4 garment(vec2 p, float k) {
  vec4 a = vec4(0.), b = vec4(0.);
  if (k < 1. && uCut.z > 0.) { vec2 g = (p - uCut.xy) / uCut.zw; if (inside(g)) a = px(texture(tCut, g)); }
  if (k > 0. && uNext.z > 0.) { vec2 g = (p - uNext.xy) / uNext.zw; if (inside(g)) b = px(texture(tNext, g)); }
  return mix(a, b, k);
}
float letters(vec2 p, float k) {
  if (uWord.z <= 0.) return 0.;
  vec2 w = (p - uWord.xy) / uWord.zw;
  if (!inside(w)) return 0.;
  return mix(texture(tWord, w).a, k > 0. ? texture(tWordNext, w).a : 0., k);
}
/// The word before the garment, both in air; line: where they touch the pool.
vec4 stand(vec2 p, float line) {
  float up = (line - p.y) / uSize.y, k = uMove.x > 0. ? smoothstep(0., .02, drunk(p)) : 0.;
  vec4 a = garment(p, k);
  if (up < uMove.z + .06) {
    float e = uMove.z + (rip(vec2(p.x / uSize.y * 1.3, .3)).b - .5) * .07 + (rip(vec2(p.x / uSize.y * 5.1, .7)).b - .5) * .016;
    a.rgb *= mix(vec3(1.), mix(vec3(.62), mix(uA1, uN1, k) * .5 + .34, .5), smoothstep(e + .012, e - .02, up));
  }
  a.rgb *= mix(.80, 1., smoothstep(-.02, .16, up));
  vec3 w = mix(uA3, uN3, k);
  w = mix(w, w * (mix(uA0, uN0, k) * .75 + .34), exp(-max(0., up) / .05) * .55) * mix(.86, 1., smoothstep(0., .3, up));
  float t = letters(p, k);
  return vec4(w, 1.) * t + a * (1. - t);
}
float shade(vec2 p) {
  if (uCut.z <= 0.) return 0.;
  float s = 0., turn = fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))) * 6.2831853;
  for (int i = 0; i < 12; i++) {
    float t = float(i) * 2.3999632 + turn, r = sqrt((float(i) + .5) / 12.) * .055;
    vec2 g = (p - uSize.y * (vec2(uPage.w * .045, .042) + vec2(cos(t), sin(t)) * r) - uCut.xy) / uCut.zw;
    if (inside(g)) s += texture(tCut, g).a;
  }
  return s / 12.;
}
// The rings of a bead that fell.
vec2 ring(vec2 P, vec4 d) {
  if (d.w <= 0.) return vec2(0.);
  vec2 v = P - d.xy;
  float r = max(1., length(v)), h = uSize.y, front = d.z * h * .42, x = (r - front) / (h * .045);
  float a = d.w * exp(-d.z * 1.5) * exp(-x * x * .16) * smoothstep(0., .12, d.z);
  return v / r * cos(x * 2.4) * a * .20;
}
vec2 slopes(vec2 P, float d) {
  vec2 u = P / uSize.y;
  float t = uTime;
  vec2 a = rip(u * .82 + t * vec2(.0105, -.016)).rg - .5;
  vec2 b = rip(vec2(u.x * .8 + u.y * .6, u.y * .8 - u.x * .6) * 1.9 - t * vec2(.021, .012)).rg - .5;
  vec2 s = (a * .8 + b * .42 * smoothstep(1.5, .7, d)) * mix(.030, .14, smoothstep(1.02, .36, d)) * (1. + uMove.w);
  s += .012 * vec2(cos(u.x * 5. + u.y * 2. + t * .7), cos(u.x * 2. - u.y * 6. - t * .5));
  return s + ring(P, uDrop1) + ring(P, uDrop2);
}
float lamp(vec2 w) {
  float x = (w.x - uSize.x * .5) / uSize.y - .42 * uSize.x / uSize.y * sin(uTime * .13);
  float y = (uSet.y - w.y) / uSize.y - .155 - .035 * sin(uTime * .09) + x * .16;
  return smoothstep(.66, .12, abs(x)) * smoothstep(.10, .02, abs(y));
}
vec3 pool(vec2 p, float d, float line) {
  float F = uSize.y * 1.15, cx = uSize.x * .5;
  vec3 v = vec3((p.x - cx) / F, (uSet.y - p.y) / F, 1.), at = v * F * d;
  vec2 P = at.xz, s = slopes(P, d);
  vec3 vd = normalize(v), n = normalize(vec3(-s.x, 1., -s.y)), r = reflect(vd, n);
  r.y = max(r.y, .012); r.z = max(r.z, .2);
  float c = max(0., -dot(vd, n)), f = .10 + .82 * pow(1. - c, 6.);
  float t = max(0., F * (uSet.z - d)) / r.z;
  vec2 b = vec2(cx + (at.x + r.x * t) / uSet.z, uSet.y - (at.y + r.y * t) / uSet.z);
  vec3 m = back(b) * .94 + (uA0 * .55 + .42) * lamp(b) * smoothstep(1.35, .75, d);
  if (d < 1.) {
    t = F * (1. - d) / r.z;
    vec2 q = vec2(cx + at.x + r.x * t, uSet.y - (at.y + r.y * t));
    q.y = line + (q.y - line) * .95;
    float k = uSize.y * (1. - d) * .011;
    vec4 g = stand(q, line) * .5 + stand(q - vec2(0., k), line) * .3 + stand(q + vec2(k * .2, k * 1.1), line) * .2;
    m = g.rgb + m * (1. - g.a);
  }
  vec3 thin = uA4, body = uA5;
  float rim = 0.;
  if (uMove.x > 0.) {
    float reach = uMove.x * uSize.y * 2.2, near = length(P - uDrop1.xy) - reach;
    near += ((rip(P / uSize.y * .7 + .3).b - .5) * 1.1 + (rip(P / uSize.y * 2.3).b - .5) * .45) * min(reach * .62, uSize.y * .34);
    float k = smoothstep(uSize.y * .05, -uSize.y * .05, near);
    thin = mix(thin, uN4, k); body = mix(body, uN5, k);
    rim = exp(-sqr(near / (uSize.y * .035))) * (1. - uMove.x);
  }
  body = mix(body, thin, clamp(.30 + s.x * 1.2 * uPage.w - s.y * 1.6 + .25 * smoothstep(.9, .4, d), 0., 1.)) * (1. - .35 * rim);
  vec3 h = normalize(vec3(-.32 * uPage.w, .62, .74) - vd);
  return mix(body, m, f) + (.55 + .45 * uA0) * pow(max(0., dot(n, h)), 420.) * 1.4;
}
void main() {
  vec2 p = FlutterFragCoord().xy;
  float line = uSet.x + sin(p.x / uSize.y * 9. + uTime * .9) * .8, dy = p.y - uSet.y, d = dy > .5 ? (uSet.x - uSet.y) / dy : 99.;
  vec3 c;
  if (p.y > line) c = pool(p, min(d, 1.), line);
  else {
    vec4 s = stand(p, line);
    c = s.rgb;
    if (s.a < .996) c += (d < uSet.z ? pool(p, max(d, 1.001), line) : back(p) * (1. - shade(p) * .42)) * (1. - s.a);
  }
  // The dye climbs a little wherever something stands in it: a bright line, a dark one under it.
  float touch = p.y - line;
  if (abs(touch) < 8.) {
    float a = stand(vec2(p.x, line - 1.5), line).a;
    c = mix(c, c * .45, a * exp(-sqr((touch - 3.4) / 2.2)) * .8);
    c += a * (uA0 * .5 + .5) * exp(-sqr((touch - .3) / .85)) * .8 * (.35 + .9 * rip(vec2(p.x / uSize.y * 1.7 + uTime * .01, .61)).b);
  }
  c = mix(c, .84 + .16 * tanh((c - .84) / .16), step(vec3(.84), c));
  c = sqrt(max(c, 0.));
  c += (fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))) - .5) / 255.;
  // The torn edge: the page's own cloth drinks the dye in threads.
  if (uSet.w > 0.) {
    float x = p.x / 300.;
    float n = (rip(vec2(x * .5, .21)).b - .5) * 1.1 + (rip(vec2(x * 2.7, .47)).b - .5) * .8 + (rip(vec2(x * 11., .83)).b - .5) * .7 + (rip(vec2(x * 31., .09)).b - .5) * .45;
    float e = uSize.y - uSet.w * (.52 + n * .62);
    float a = smoothstep(-1.2, 1.2, p.y - e), wash = smoothstep(-uSet.w * .16, 0., p.y - e) * .20;
    c = mix(mix(c, uPage.rgb, wash), uPage.rgb, a);
  }
  o = vec4(c, 1.);
}

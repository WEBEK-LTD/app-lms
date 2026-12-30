#version 460 core
#include <flutter/runtime_effect.glsl>
// 311 The house (the look Bayt): a lime wall in the shade of a slab, and what
// the sun lets fall on it: letters cut through the slab, a window with bars
// and shutters, the open light under it. Whoever stands before the wall
// stands in the same light and throws a true shade. Lengths are logical
// pixels; colours are squared until the last line.
precision highp float;
uniform vec2 uSize;
uniform vec4 uKind;   // 0 the scene, 1..3 the tiles; the new pigment's edge x; how far it has come; the corner's x
uniform vec3 uShadeA; uniform vec3 uLitA; uniform vec3 uLowA;
uniform vec3 uShadeB; uniform vec3 uLitB; uniform vec3 uLowB;
uniform vec3 uSideShade; uniform vec3 uSideLit;
uniform vec4 uWord;   // the letters' box on the wall at the hour they are read (width 0: none)
uniform vec4 uSun;    // the slab's y, the slant, the stretch, softness a pixel
uniform vec2 uAway;   // where a shade goes for each pixel in front
uniform vec3 uWarm;   // the light's colour
uniform vec4 uDoor;   // the window: middle, half sizes (width 0: none)
uniform vec4 uPane;   // its lean, 1 with bars, the crossbar from the middle, half a bar
uniform vec4 uHouse;  // the open light's y, the low wall's y (0: none), how far the shutters are down, the slit of the door
uniform vec4 uBench;  // a bench: its back y, its front y (0: none), the light's lean on it, the low wall's lip
uniform vec4 uGo;     // the patch of light on the low wall: middle, half sizes
uniform vec4 uManA; uniform vec4 uManB;   // the picture's box, before and after (width 0: none)
uniform vec4 uBody;   // how far it stands before the wall, a print's border (0: a cut-out), the change of picture, how far it is lit anyway
uniform sampler2D tWall;
uniform sampler2D tWord;
uniform sampler2D tManA;
uniform sampler2D tManB;
out vec4 o;

float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float grain(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
float cov(float x) { x = clamp(x, -1., 1.); return .5 + x * (.75 - .25 * x * x); }

// ---- The tiles, once: noise that closes on itself after n cells.
float pn(vec2 p, vec2 n) {
  vec2 i = floor(p), f = p - i; f = f * f * (3. - 2. * f);
  float a = hash(mod(i, n)), b = hash(mod(i + vec2(1., 0.), n)), c = hash(mod(i + vec2(0., 1.), n)), d = hash(mod(i + 1., n));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
float rough(vec2 u) {
  float a = pn(u * 7., vec2(7.)) * .5 + pn(u * 17. + 3., vec2(17.)) * .3 + pn(u * 37. + 7., vec2(37.)) * .2;
  float fine = pn(u * 83. + 1., vec2(83.)) * .5 + pn(u * 171. + 5., vec2(171.)) * .5;
  float crumbs = smoothstep(.80, .97, pn(u * 59. + 2., vec2(59.))) * smoothstep(.45, .62, a);
  float drag = smoothstep(.55, .9, pn(vec2(u.x * 14. + u.y * 5., u.y * 46.) + 5., vec2(14., 46.)));
  return a * .50 + fine * .085 - crumbs * .11 - drag * .035;
}
vec4 tile(vec2 u, float kind) {
  float e = 1. / 512., h = rough(u), x = rough(fract(u + vec2(e, 0.))) - h, y = rough(fract(u + vec2(0., e))) - h;
  float broad = pn(u * 3. + 9., vec2(3.)) * .6 + pn(u * 7. + 1., vec2(7.)) * .4;
  if (kind < 1.5) return vec4(clamp(vec2(x, y) * 14. + .5, 0., 1.), h * .5 + broad * .5, 1.);
  if (kind < 2.5) {
    float pit = pn(u * 47., vec2(47.)) * .55 + pn(u * 113., vec2(113.)) * .45, where = pn(u * 6. + 4., vec2(6.));
    return vec4(1. - .42 * smoothstep(.70, .84, pit + (where - .5) * .34));
  }
  return vec4(vec3(clamp(.5 + (broad - .5) * .34 - (x + y) * 5., 0., 1.)), 1.);
}

// Slope and tone of the plaster, two hands over each other.
vec3 plaster(vec2 p) {
  vec3 a = texture(tWall, fract(p / 330.)).rgb - .5, b = texture(tWall, fract(vec2(p.x * .8 - p.y * .6, p.x * .6 + p.y * .8) / 870. + .37)).rgb - .5;
  return vec3(a.xy + b.xy * .6, a.z * .5 + b.z * .8);
}

float window(vec2 p, float soft) {
  if (uDoor.z <= 0.) return 0.;
  vec2 q = p - uDoor.xy; float lean = uPane.x, bend = 0., base = 0.;
  if (uBench.y > 0. && p.y > uBench.x) { base = uBench.x - uDoor.y; bend = uBench.z; q.x -= base * lean + (p.y - uBench.x) * bend; q.y = base; }
  else q.x -= q.y * lean;
  float k = 1. / length(vec2(1., bend != 0. ? bend : lean)), d = (uDoor.z - abs(q.x)) * k;
  d = min(d, uDoor.w - abs(q.y));
  if (uPane.y > .5) d = min(d, abs(q.x) * k - uPane.w);
  if (uPane.y > .5 && bend == 0.) d = min(d, abs(q.y - uPane.z) - uPane.w);
  if (uHouse.z > .001) d = min(d, mix(21., -6., uHouse.z) - abs(fract(q.y / 30.) - .5) * 30.);
  return cov(d / soft);
}

// How much sun reaches the wall at p.
float light(vec2 p, float turn) {
  float under = max(0., p.y - uSun.x), r = under * uSun.w + .5;
  vec2 w = vec2(p.x + under * uSun.y, uSun.x + under / uSun.z);
  float l = max(uHouse.x > 0. ? cov((w.y - uHouse.x) / (r * 1.3)) : 0., window(p, max(r, 1.5)));
  if (l > .99 || uWord.z <= 0.) return l;
  vec2 u = (w - uWord.xy) / uWord.zw, far = vec2(14.) / uWord.zw;
  if (u.x < -far.x || u.y < -far.y || u.x > 1. + far.x || u.y > 1. + far.y) return l;
  float s = 0.;
  for (int i = 0; i < 9; i++) {
    float f = float(i), g = turn + f * 2.399963;
    vec2 v = u + vec2(cos(g), sin(g)) * sqrt((f + .5) / 9.) * r / uWord.zw;
    vec2 in_ = step(vec2(0.), v) * step(v, vec2(1.));
    s += texture(tWord, v).a * in_.x * in_.y;
  }
  return max(l, s / 9.);
}

vec4 picture(vec2 p) {
  vec4 a = vec4(0.), b = vec4(0.); float k = uBody.z;
  if (k < 1. && uManA.z > 0.) { vec2 u = (p - uManA.xy) / uManA.zw; if (u.x > 0. && u.x < 1. && u.y > 0. && u.y < 1.) a = texture(tManA, u); }
  if (k > 0. && uManB.z > 0.) { vec2 u = (p - uManB.xy) / uManB.zw; if (u.x > 0. && u.x < 1. && u.y > 0. && u.y < 1.) b = texture(tManB, u); }
  if (uBody.y > 0.) {      // a photograph hangs as a print, with a pale border
    vec4 m = k > .5 ? uManB : uManA; vec2 q = min(p - m.xy, m.xy + m.zw - p); float e = min(q.x, q.y);
    if (m.z > 0. && e > -uBody.y && e <= .5) return vec4(.95, .92, .87, 1.);
  }
  return mix(a, b, k);
}
float solid(vec2 p) { return picture(p).a; }

void main() {
  vec2 p = FlutterFragCoord().xy;
  if (uKind.x > .5) { o = tile(p / uSize, uKind.x); return; }
  float g = grain(p * 2.), turn = g * 6.2832;
  bool fresh = p.x < uKind.y;
  vec3 shade = fresh ? uShadeB : uShadeA, lit = fresh ? uLitB : uLitA, low = fresh ? uLowB : uLowA, col;
  bool front = uHouse.y > 0. && p.y > uHouse.y;
  vec3 pl = plaster(front ? p * 1.2 + 190. : p);
  if (front) {
    float d = p.y - uHouse.y;
    vec2 q = p - uGo.xy; q.x -= q.y * .42;
    float s = uGo.z > 0. ? cov(min((uGo.z - abs(q.x)) * .92, uGo.w - abs(q.y)) / 1.6) : 0.;
    float lip = (1. - smoothstep(uBench.w * .72, uBench.w, d)) * smoothstep(-1., 1.5, d);
    col = low * (1. + pl.z * .9) + .5 * lit * exp(-d / 5.) * .3;
    col = mix(col, lit * uWarm * 1.06 * (1. + pl.z * .30 - (pl.x + pl.y) * .55), max(s, lip));
  } else {
    float corner = uKind.w, l;
    vec4 m = picture(p);
    // Behind the piece nothing of the wall is seen, and none is worked out.
    if (m.a > .9) col = vec3(0.);
    else if (corner > 0. && p.x > corner) {
      float e = p.x - corner, under = max(0., p.y - uSun.x), y = uSun.x + under / uSun.z;
      l = uHouse.w > 0. ? 0. : cov((y - uHouse.x + e * 15.7) / 26.);
      col = mix(uSideShade * (.25 + .5 * smoothstep(0., 12., e)), uSideLit * uWarm * (.86 + pl.z * .3), l * smoothstep(0., 1.5, e));
      if (uHouse.w > 0.) col = mix(col, vec3(1., .86, .62), 1. - smoothstep(uHouse.w - 1., uHouse.w, abs(e - 4.)));
    } else {
      l = light(p, turn);
      float shadow = 0.;
      if (l > .003 && (uManA.z > 0. || uManB.z > 0.)) {
        vec4 a = uManA.z > 0. ? uManA : uManB, b = uManB.z > 0. ? uManB : uManA;
        vec2 lo = min(a.xy, b.xy) - 10., hi = max(a.xy + a.zw, b.xy + b.zw) + uBody.x * 1.35 * uAway + 10.;
        if (p.x > lo.x && p.x < hi.x && p.y > lo.y && p.y < hi.y) {
          for (int i = 0; i < 10; i++) {
            float f = float(i), z = uBody.x * (.84 + .32 * fract(f * .618 + g)), t = turn + f * 2.399963;
            shadow += solid(p - uAway * z + vec2(cos(t), sin(t)) * sqrt((f + .5) / 10.) * (z * .030 + .6));
          }
          shadow /= 10.;
        }
      }
      l *= 1. - shadow;
      float near = uBench.y > 0. && p.y > uBench.x ? (p.y < uBench.y ? .82 : .72) : 1.;
      if (uBench.y > 0. && p.y > uBench.y) l = 0.;
      vec3 dark = shade * (1. + pl.z * 1.05 - (pl.x + pl.y) * .25) * near;
      vec3 sun = lit * uWarm * (1. + pl.z * .30 - (pl.x + pl.y) * .34);
      // past an edge of light the lime glows deeper before it goes out
      col = mix(dark, sun, l);
      col *= mix(vec3(1.), vec3(1.12, .90, .86), 4. * l * (1. - l) * .55);
    }
    if (m.a > .004) {
      vec3 c = m.rgb / m.a; c *= c;
      float s = mix(light(p + uAway * uBody.x, turn), 1., uBody.w), form = 1.;
      if (uBody.y <= 0.) {   // its far side turns from the sun
        float k = (uManB.z > 0. ? uManB.w : uManA.w) * .024;
        float q = solid(p + vec2(k, k * .55)) + solid(p + vec2(k * 1.9, k)) + solid(p + vec2(k * 3., k * 1.7));
        form = .35 + .65 * smoothstep(.3, 2.8, q);
      }
      vec3 air = mix(vec3(.30), shade * 1.6 + .10, .55);
      c *= mix(air, uWarm * vec3(1.20, 1.10, .98), s * (.22 + .78 * form));
      col = mix(col, c, smoothstep(.1, .9, m.a));
    }
  }
  o = vec4(sqrt(clamp(col, 0., 1.)) + (g - .5) / 255., 1.);
}

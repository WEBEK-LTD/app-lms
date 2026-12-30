#version 460 core
#include <flutter/runtime_effect.glsl>
precision highp float;

// 311 What the wardrobe is made of, drawn once into a picture: plaster with
// the window's light on it (0), standing oak inside the case (1), a lying
// board (2), a fluted door (3), a rolled top seen from its end (4), a length
// of cloth on two clips (5). The two cloths are grey: the dye colours them.
uniform vec2 uSize;
uniform float uMode;
uniform vec3 uColor;
uniform vec3 uLit;
uniform float uSun;  // the window's light, 0 to 1
uniform float uSeed;
uniform vec2 uView;  // the room the window's light falls through
out vec4 o;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x),
             mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y);
}
float fbm(vec2 p) {
  return noise(p) * .5 + noise(p * 2.03 + 7.1) * .28 + noise(p * 4.1 + 3.7) * .14 + noise(p * 8.3) * .08;
}

// The grain runs along y: bands, fine dark lines and short pores.
float grain(vec2 p) {
  p += uSeed * vec2(173., 311.);
  float x = p.x + (fbm(vec2(p.x / 70., p.y / 210.)) - .5) * 26. + (noise(vec2(p.x / 14., p.y / 60.)) - .5) * 3.;
  float g = 1. - .16 * smoothstep(.35, .85, noise(vec2(x / 26., p.y / 1400.)));
  g -= .10 * smoothstep(.45, .9, noise(vec2(x / 7., p.y / 700. + 9.)));
  g -= .13 * smoothstep(.70, .97, noise(vec2(x / 2.1, p.y / 260. + 3.)));
  g -= .22 * smoothstep(.80, .95, noise(vec2(x / .95, p.y / 13.))) * smoothstep(.45, .8, noise(vec2(x / 9., p.y / 90.)));
  return g;
}

// The window on the wall: a leaning light with its two bars.
float window(vec2 p, vec2 at, vec2 half_, vec2 lean, float soft, float bars) {
  vec2 d = p - at;
  float det = 1. - lean.x * lean.y;
  vec2 q = vec2(d.x - lean.x * d.y, d.y - lean.y * d.x) / det;
  vec2 e = half_ - abs(q);
  float l = smoothstep(-soft, soft, e.x) * smoothstep(-soft, soft, e.y);
  float bar = max(1. - smoothstep(half_.x * .04 - soft * .3, half_.x * .04 + soft, abs(q.x)),
                  max(1. - smoothstep(half_.y * .034 - soft * .3, half_.y * .034 + soft, abs(q.y + half_.y * .33)),
                      1. - smoothstep(half_.y * .034 - soft * .3, half_.y * .034 + soft, abs(q.y - half_.y * .35))));
  return l * (1. - bar * bars);
}

void main() {
  vec2 p = FlutterFragCoord().xy;
  vec2 u = p / uSize;
  vec3 c = uColor;
  float a = 1.;
  if (uMode < .5) {
    vec2 v = uView;
    float w = window(p, vec2(v.x * .42, v.y * .47), vec2(v.x * .28, v.y * .59), vec2(.445, .0875), 9., .86);
    c = mix(uColor, uLit, w * uSun);
    c *= .925 + .13 * fbm(p / 62. + uSeed) - .035 * noise(p / 9.);
  } else if (uMode < 1.5) {
    c *= grain(p);
    float panel = mod(p.x + 1., 208.);
    c = mix(c, vec3(.06, .035, .015), .6 * (1. - smoothstep(.6, 1.2, abs(panel - .6))));
    c += vec3(1., .94, .84) * .07 * (1. - smoothstep(.5, 1.2, abs(panel - 2.)));
    float beam = window(p, vec2(uSize.x * .3, uSize.y * .5), vec2(uSize.x * .2, uSize.y * .9), vec2(.445, .0875), 16., 0.);
    c = mix(c, sqrt(c) * vec3(1., .94, .82), beam * uSun * .36);
    float lamp = length((u - vec2(.2, 0.)) / vec2(.62, 1.04));
    c += vec3(1., .82, .55) * (1. - uSun) * .16 * (1. - smoothstep(0., .82, lamp));
    float r = length((u - vec2(.17, .02)) / vec2(1.12, 1.5));
    float dark = mix(.3 * smoothstep(.14, .5, r), .74, smoothstep(.5, .98, r));
    c = mix(c, vec3(.07, .04, .018), dark);
    c = mix(c, vec3(.05, .027, .012), .55 * (1. - smoothstep(0., .17, u.y)));
  } else if (uMode < 2.5) {
    c *= grain(p.yx * vec2(1., .8));
    c *= mix(1.05, .86, smoothstep(.2, 1., u.y));
  } else if (uMode < 3.5) {
    c *= grain(p);
    float k = fract(p.x / 17.);
    float d = .56 * (1. - smoothstep(0., .2, k)) + .5 * smoothstep(.6, 1., k);
    c = mix(c, vec3(.1, .055, .024), d);
    c += vec3(1., .95, .87) * .13 * smoothstep(.2, .35, k) * (1. - smoothstep(.35, .58, k));
    c *= .84 + .3 * uSun * window(p, vec2(uView.x * .43, uView.y * .5), vec2(uView.x * .27, uView.y * .6), vec2(.445, .0875), 9., .8);
    c = mix(c, vec3(.09, .05, .02), .5 * (1. - smoothstep(.5, 1.6, min(p.x, uSize.x - p.x))));
  } else if (uMode < 4.5) {
    // A knit rolled up and stood in the drawer: a round shoulder, deep ribs.
    vec2 q = vec2(abs(u.x - .5) * 2., u.y);
    float top = .19 * pow(q.x, 4.5) + .012 * sin(u.x * 9.);
    a = smoothstep(top - .012, top + .012, u.y) * (1. - smoothstep(.965, 1., q.x));
    float s = u.x + .022 * sin(u.y * 3. + u.x * 7.) * u.y;
    float l = .9 - .16 * smoothstep(.75, 1., q.x) + .06 * sin(u.x * 5.);
    float m = 0.;
    for (int i = 0; i < 7; i++) {
      float f = float(i), at = .06 + f * .145 + .03 * sin(f * 2.7);
      float e = s - at;
      m = max(m, exp(-e * e * 5200.) * (.55 + .3 * hash(vec2(f, 3.))));
      l += .05 * exp(-(e - .03) * (e - .03) * 2600.);
    }
    l -= m * .62;
    l *= 1. - .05 * step(.5, fract(p.x / uSize.x * 44.));
    l *= mix(1.04, .7, smoothstep(.25, 1., u.y));
    l *= mix(.72, 1., smoothstep(0., .1, u.y - top));
    c = vec3(clamp(l, 0., 1.)) * vec3(1., .99, .975);
  } else {
    // Hung from two clips: it sags between them and falls in long folds.
    float d1 = u.x - .24, d2 = u.x - .76;
    float mid = smoothstep(.0, .16, d1) * smoothstep(.0, .16, -d2);
    float sag = .045 * (1. - pow(abs((u.x - .5) / .26), 2.));
    float top = mix(.05 * smoothstep(.0, .24, max(-d1, d2)), max(sag, 0.), step(.24, u.x) * step(u.x, .76));
    float hem = .985 - .012 * sin(u.x * 19. + 1.);
    a = smoothstep(top, top + .005, u.y) * (1. - smoothstep(hem - .004, hem, u.y)) *
        smoothstep(0., .012, u.x - .01) * smoothstep(0., .012, .99 - u.x);
    float l = .95, fall = smoothstep(.0, .3, u.y);
    for (int i = 0; i < 5; i++) {
      float f = float(i) - 2.;
      float x1 = d1 - f * .055 * u.y - .004 * f, x2 = d2 - f * .055 * u.y - .004 * f;
      float w = .010 + .028 * u.y;
      l -= .17 * (exp(-x1 * x1 / (w * w)) + exp(-x2 * x2 / (w * w))) * (1. - .55 * u.y);
      x1 -= w * 1.4; x2 -= w * 1.4;
      l += .07 * (exp(-x1 * x1 / (w * w)) + exp(-x2 * x2 / (w * w)));
    }
    float swag = u.y - .22 + .55 * (u.x - .5) * (u.x - .5) * 2.4;
    l -= .10 * mid * (1. - smoothstep(.1, .42, u.y)) * pow(.5 + .5 * sin(swag * 78.), 3.);
    l += .035 * sin(u.x * 41. + sin(u.y * 3.) * 1.4) * fall;
    l -= .28 * (1. - smoothstep(.0012, .0036, abs(u.y - hem + .035)));
    l *= mix(1., .82, u.x * u.y);
    c = vec3(clamp(l, 0., 1.)) * vec3(1., .995, .985);
  }
  c += (hash(p * 1.7 + 11.) - .5) / 160.;
  o = vec4(clamp(c, 0., 1.) * a, a);
}

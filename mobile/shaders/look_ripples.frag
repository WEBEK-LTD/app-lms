#version 460 core
#include <flutter/runtime_effect.glsl>
// 311 The small waves of the dye bath, drawn once into a tile: the slopes
// (r, g) and the height (b). Repeats at its edges.
precision highp float;
uniform vec2 uSize;
out vec4 o;
float hash(vec2 p) {
  p = fract(p * vec2(.1031, .11369));
  p += dot(p, p.yx + 19.19);
  return fract((p.x + p.y) * p.x * 7.31);
}
vec2 grad(vec2 i, float per) {
  float a = hash(mod(i, per) + 3.7) * 6.2831853;
  return vec2(cos(a), sin(a));
}
float pn(vec2 p, float per) {
  vec2 i = floor(p), f = p - i, u = f * f * f * (f * (f * 6. - 15.) + 10.);
  return mix(mix(dot(grad(i, per), f), dot(grad(i + vec2(1, 0), per), f - vec2(1, 0)), u.x),
             mix(dot(grad(i + vec2(0, 1), per), f - vec2(0, 1)), dot(grad(i + vec2(1), per), f - vec2(1)), u.x), u.y);
}
float waves(vec2 u) {
  vec2 w = u + .035 * vec2(pn(u * 6. + 2., 6.), pn(u * 6. + 9., 6.));
  return pn(w * 5., 5.) + .5 * pn(w * 10. + 3., 10.) + .22 * pn(w * 20. + 7., 20.);
}
void main() {
  vec2 u = FlutterFragCoord().xy / uSize;
  float e = 1. / 256.;
  vec2 s = vec2(waves(u + vec2(e, 0)) - waves(u - vec2(e, 0)), waves(u + vec2(0, e)) - waves(u - vec2(0, e))) / (2. * e);
  o = vec4(clamp(s * .055 + .5, 0., 1.), clamp(waves(u) * .5 + .5, 0., 1.), 1.);
}

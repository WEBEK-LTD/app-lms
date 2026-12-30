#version 460 core
#include <flutter/runtime_effect.glsl>
// 311 A bead of dye floating in the bath, its picture under it, and the
// ring round the chosen one.
precision highp float;
uniform vec4 uAt;    // middle x, middle y, radius, how far it stands over the surface (in radii; 9: in the air)
uniform vec4 uHow;   // stretch, the surface's tilt, the ring, how much of it shows
uniform vec3 uDye;
uniform vec3 uLit;
uniform vec3 uMark;
uniform vec2 uTimeSide;
out vec4 o;
// pow() of a negative is undefined: a square is a product.
float sqr(float x) { return x * x; }
vec4 ball(vec2 u, float aa) {
  float r = length(u), a = smoothstep(1. + aa, 1. - aa, r);
  if (a <= 0.) return vec4(0.);
  float z = sqrt(max(0., 1. - r * r));
  vec3 n = vec3(u.x * uTimeSide.y, -u.y, z);
  float gather = pow(max(0., dot(n, normalize(vec3(.42, -.62, .55)))), 2.6), edge = pow(1. - z, 2.4);
  vec3 c = uDye * (.42 + .34 * z) + uLit * gather * .85;
  c = mix(c, uLit * .9 + .05, edge * .42);
  vec2 q = n.xy - vec2(-.36, .44), w = vec2(.94 * q.x - .34 * q.y, .34 * q.x + .94 * q.y);
  c += .95 * smoothstep(.24, .13, abs(w.x)) * smoothstep(.17, .08, abs(w.y));
  c += .30 * smoothstep(.10, .02, length((n.xy - vec2(.50, -.52)) * vec2(1., 1.6)));
  return vec4(c, 1.) * a;
}
void main() {
  vec2 q = (FlutterFragCoord().xy - uAt.xy) / uAt.z;
  float aa = .8 / uAt.z, e = uAt.w, tilt = uHow.y;
  vec4 c;
  if (e > 5.) c = ball(vec2(q.x * sqrt(uHow.x), q.y / uHow.x), aa * max(1., uHow.x));
  else {
    float w = sqrt(max(0., 1. - e * e)), rim = length(vec2(q.x, (q.y - e) / tilt));
    float dry = max(smoothstep(e + aa, e - aa, q.y), smoothstep(w + aa * 2.4, w - aa * 2.4, rim));
    vec4 b = ball(q, aa) * dry;
    vec2 m = vec2(q.x, 2. * e + w * tilt * .9 - q.y);
    vec4 g = q.y > e ? ball(vec2(m.x + sin(q.y * 7. + uTimeSide.x * 1.7) * .035 * (q.y - e), m.y), aa * 4.) * .46 * smoothstep(2.5, .7, q.y) : vec4(0.);
    float dark = w > .02 ? smoothstep(w * 1.65, w * .9, rim) * .38 * min(1., w * 3.) : 0.;
    c = g + vec4(0., 0., 0., dark) * (1. - g.a);
    float neck = exp(-sqr((rim - w * 1.04) / .075)) * step(e - .02, q.y) * .75;
    c += vec4((uLit * .5 + .5) * neck, 0.);
    c = b + c * (1. - b.a);
    if (uHow.z > 0.) {
      float d = abs(rim - 1.86) / max(.35, length(vec2(q.x, (q.y - e) / (tilt * tilt))) / max(rim, .01));
      float a = smoothstep(aa * 1.5 + .055, .055 - aa * .5, d) * uHow.z * (1. - b.a);
      c = mix(c, vec4(uMark, 1.), a);
    }
  }
  c *= uHow.w;
  float a = min(c.a, 1.);
  o = vec4(sqrt(max(c.rgb / max(c.a, .001), 0.)) * a, a);
}

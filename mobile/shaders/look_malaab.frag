#version 460 core
// 311 The look Malaab: the night stadium. Mowed turf, painted lines, a stand of
// people who each hold a card, four floodlights in the haze; or (uCam.w > 0) the
// turf alone seen from above, with what is painted on it.
#include <flutter/runtime_effect.glsl>
precision highp float;

uniform vec2 uSize;
uniform vec4 uTime;     // seconds, exposure, how much light is on, pixels a point
uniform vec4 uCam;      // eye height and distance, zoom, metres a point from above
uniform vec4 uDir;      // where it looks (y, z), the picture's shift, the stand's slope
uniform vec4 uGrid;     // columns, rows, seat width, seat height
uniform vec4 uWave;     // where the wave starts, its age, its speed
uniform vec4 uFall;     // the picture's dark foot (two), the page's fade (from, to)
uniform vec3 uPage;
uniform vec4 uL0, uL1, uL2, uL3;   // lamps: place, power
uniform vec3 uZ0, uZ1, uZ2, uZ3;   // their pools on the grass
uniform vec3 uS0, uS1;             // the two lamps seen: place, size
uniform sampler2D uNoise;
uniform sampler2D uCards;          // cards held now (above) and their glow (below); or the paint
uniform sampler2D uNext;
out vec4 o;

const vec3 warm = vec3(1., .915, .78), cool = vec3(.34, .60, .70);
float h1(vec2 p) { p = fract(p*vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x*p.y); }
float line(float d, float w, float px) { return clamp((w - abs(d))/px + .5, 0., 1.); }
vec3 sq(vec3 c) { return pow(c, vec3(2.2)); }
vec3 noise(vec2 p) { return texture(uNoise, fract(p)).rgb; }
float pool(vec4 l, vec3 z, vec2 g) { vec2 d = (g - z.xy)/z.z; float q = dot(d, d); return l.w*(exp(-q*.75) + .05/(1. + q)); }

// A pitch of 44 by 60 metres, its lines 14 centimetres wide.
float marks(vec2 p, vec2 px) {
  float w = .07, m = 0., a = max(px.x, px.y); vec2 q = abs(p);
  if (q.x > 22.6 || q.y > 30.6) return 0.;
  m = max(line(q.x - 22., w, px.x), max(line(q.y - 30., w, px.y), line(p.y, w, px.y)));
  float r = length(p), by = 30. - q.y;
  m = max(m, max(line(r - 6., w, a), clamp((.18 - r)/a + .5, 0., 1.)));
  if (by < 9.1) m = max(m, line(q.x - 10., w, px.x));
  if (q.x < 10.1) m = max(m, line(by - 9., w, px.y));
  if (by < 3.6) m = max(m, line(q.x - 5., w, px.x));
  if (q.x < 5.1) m = max(m, line(by - 3.5, w, px.y));
  float rd = length(vec2(q.x, by - 6.5));
  if (by > 9.) m = max(m, line(rd - 4.6, w, a));
  m = max(m, clamp((.15 - rd)/a + .5, 0., 1.));
  return max(m, line(length(vec2(22. - q.x, by)) - 1., w, a));
}

// How much lit haze the eye meets on its way past a beam.
float beam(vec4 light, vec3 z, vec3 c, vec3 rd, float far) {
  vec3 l = light.xyz, a = vec3(z.x, 0., z.y) - l; float len = length(a); a /= len;
  vec3 w = c - l; float b = dot(rd, a), s = clamp((dot(a, w) - b*dot(rd, w))/max(1. - b*b, 1e-3), 0., len);
  float t = clamp(dot(l + a*s - c, rd), 0., far), r = distance(c + rd*t, l + a*s), k = 1.2 + s*.15;
  return light.w*exp(-r*r/(k*k)*1.5)/(1. + s*.05);
}

// A lamp the camera sees: its bulbs, and what film makes of them.
vec3 lamp(vec3 col, vec2 uv, vec3 s, float pw, float smoke, float n) {
  if (s.z <= 0. || pw <= 0.) return col;
  vec2 d = uv - s.xy; float z = s.z, r = length(d), rr = r/z; vec2 q = d/vec2(z*1.15, z*.72);
  if (abs(q.x) < 1. && abs(q.y) < 1.) {
    vec2 gq = (q*.5 + .5)*vec2(7., 4.);
    col = mix(col, vec3(.006), .8) + smoothstep(.48, .20, length(fract(gq) - .5))*(3. + 9.*h1(floor(gq) + n*7.) + 26.*exp(-dot(q, q)*1.6))*mix(vec3(1.), warm, .45)*pw;
  }
  col += pw*mix(vec3(1.), warm, .6)*(2.4*exp(-rr*rr*2.6) + .42*exp(-rr*1.35)) + pw*warm*.050/(1. + rr*rr*.12);
  col += pw*vec3(1., .42, .16)*.045*exp(-rr*.95);
  return col + pw*mix(vec3(1.), warm, .5)*.16*exp(-abs(d.y)/z*11.)*exp(-abs(d.x)/z*.34);
}

vec3 film(vec3 col, vec2 p) {
  col = clamp((col*(2.51*col + .03))/(col*(2.43*col + .59) + .14), 0., 1.);
  col = pow(col, vec3(.4545));
  float l = dot(col, vec3(.3, .59, .11));
  col = mix(col, col*vec3(.80, .98, 1.06), (1. - l)*(1. - l)*.7);
  return col + (h1(floor(p*uTime.w) + fract(uTime.x)*61.) - .5)*.042*(1. - .6*l);
}

vec3 above(vec2 p) {
  vec2 g = p*uCam.w;
  vec3 na = noise(g*.017), nb = noise(g*vec2(.21, .055) + na.rg*.05), nc = noise(g*vec2(.62, .16) + .37), nd = noise(g*vec2(1.7, .52));
  float stripe = smoothstep(-.12, .12, sin(g.y*1.15 + .6))*2. - 1.;
  float grain = (nb.g - .5)*1.1 + (nc.b - .5)*1.0 + (nd.g - .5)*.9;
  vec3 alb = mix(vec3(.013, .021, .013), vec3(.056, .068, .035), clamp(.42 + stripe*.13 + grain*.50 + (na.r - .5)*.7, 0., 1.));
  float w = texture(uCards, p/uSize).a;
  float worn = smoothstep(-.34, .12, grain*1.15 + (na.g - .5)*.7 + .08);
  alb = mix(alb, vec3(.95, .93, .80), w*mix(.36, 1., worn)*.96);
  vec2 a = (p - vec2(uL0.x, uL0.y)*uSize)/uL0.z, b = (p - vec2(uL1.x, uL1.y)*uSize)/uL1.z;
  float side = abs(p.x/uSize.x - .5)*2.;
  float e = .36 + uL0.w*.85*exp(-dot(a, a)*1.6) + uL1.w*.40*exp(-dot(b, b)*1.6);
  e *= 1. - .52*side*side;
  return alb*warm*e*1.15*uTime.z;
}

void main() {
  vec2 p = FlutterFragCoord().xy;
  float foot = smoothstep(uFall.z, uFall.w, p.y);
  if (uCam.w > 0.) {
    o = vec4(mix(film(above(p)*uTime.y, p), uPage, foot), 1.);
    return;
  }
  vec2 frag = vec2(p.x, uSize.y - p.y), uv = (frag*2. - uSize)/uSize.y;
  float asp = uSize.x/uSize.y, F = uCam.z, T = uTime.x;
  vec3 C = vec3(0., uCam.x, uCam.y); vec2 q0 = uv - vec2(0., uDir.z);
  vec3 rd = normalize(vec3(q0.x, q0.y*-uDir.y + F*uDir.x, q0.y*uDir.x + F*uDir.y));
  float px1 = 2./(uSize.y*uTime.w)/F, lit = uTime.z;
  float smoke = noise(uv*.15 + vec2(T*.0035, -T*.0015)).r*.62 + noise(uv*.39 - vec2(T*.006, 0.)).g*.38;
  vec3 haze = vec3(.0021, .0042, .0047)*(lit*.94 + .06), col = haze*(.2 + 1.5*smoke)*mix(1.8, .22, clamp(rd.y*2.4, 0., 1.));
  float sa = sin(uDir.w), ca = cos(uDir.w), far = 200.;
  vec3 p0 = vec3(0., 1.3, -39.);
  float ds = dot(vec3(0., ca, sa), p0 - C)/(rd.y*ca + rd.z*sa), tg = rd.y < 0. ? -C.y/rd.y : 1e5;
  bool stand = false;
  // ---- the stand: one seat, one person, one card
  if (ds > 0. && ds < tg) {
    vec3 at = C + rd*ds; float s = (at.y - p0.y)/sa, top = uGrid.y*uGrid.w;
    if (s > 0. && s < top) {
      stand = true; far = ds;
      vec2 g = vec2(at.x/uGrid.z, s/uGrid.w), id = floor(g), f = fract(g), t = (id + .5 + vec2(uGrid.x*.5, 0.))/uGrid.xy;
      float rnd = h1(id + 3.7), rn2 = h1(id*1.7 + 11.3), rn3 = h1(id*2.3 + 5.1), in_ = step(0., t.x)*step(t.x, 1.);
      vec2 card0 = vec2(t.x, (1. - t.y)*.5);
      vec4 c0 = texture(uCards, card0)*in_, c1 = texture(uNext, card0)*in_;
      // the wave runs from where it was started; a few people are late
      float dl = distance(id*uGrid.zw, uWave.xy)/uWave.w + rnd*.14 + step(.955, rn3)*(.35 + rn2*.8), ph = clamp((uWave.z - dl)/.30, 0., 1.);
      ph = ph*ph*(3. - 2.*ph);
      vec4 c = ph < .5 ? c0 : c1; c.rgb /= max(c.a, .01);
      float tall = max(abs(cos(ph*3.14159)), .05), soft = .09 + .55*px1*ds/uGrid.z;
      vec2 q = vec2(f.x - .5, f.y - .5 + (rnd - .5)*.16*(f.x - .5) + (rn3 - .5)*.10);
      float card = smoothstep(.5, .5 - soft, abs(q.x))*smoothstep(.45*tall + soft*.5, .45*tall - soft*.5, abs(q.y));
      card = mix(card, .76*tall, smoothstep(.17, .40, px1*ds/uGrid.z))*step(rn2, .995);
      float hgt = s/top, side = at.x/(ds*asp/F);
      float e = uL0.w*.10 + uL1.w*.10 + uL2.w*(.62 - .30*side) + uL3.w*(.62 + .30*side);
      e *= (1.12 - .58*hgt)*(1. - .42*side*side);
      vec3 paper = sq(c.rgb)*warm*(.80 + .24*rnd)*(1. - .35*sin(ph*3.14159))*(.86 + .28*f.y);
      vec2 hp = f - vec2(.5 + (rnd - .5)*.34, .50 + (rn2 - .5)*.3);
      float hd = smoothstep(.24, .14, length(hp*vec2(1., .82))), bd = smoothstep(.46, .30, length((hp + vec2(0., .46))*vec2(.95, 1.2)));
      vec3 crowd = vec3(.0010, .0016, .0018) + bd*mix(vec3(.004, .006, .008), vec3(.016, .014, .012), step(.82, rn2))*(.5 + rnd) + hd*vec3(.014, .0098, .0072)*(.3 + rnd)*smoothstep(-.22, .16, hp.y);
      col = mix(crowd*(e*.8 + .05), paper*e*.92 + paper*.010, card*c.a);
      // the word lights the air around it
      vec4 gl = mix(texture(uCards, card0 + vec2(0., .5)), texture(uNext, card0 + vec2(0., .5)), smoothstep(0., .6, uWave.z - distance(id*uGrid.zw, uWave.xy)/uWave.w));
      col += sq(gl.rgb)*warm*e*.030;
      // before the lights: telephones
      col += step(.93, rn2)*smoothstep(.17, .02, length(f - vec2(.5 + (rnd - .5)*.4, .45)))*vec3(.62, .80, 1.)*(.35 + .65*sin(T*(.6 + rnd) + rnd*40.)*sin(T*.31 + rnd*9.))*max(0., 1. - (uL2.w + uL3.w)*1.2)*.5;
      col += haze*(.5 + 1.2*smoke);
    } else if (s >= top && s < top + 2.4) { far = ds; col = vec3(.0012, .0022, .0026) + haze*.3; }
  }
  { // the boards at the foot of the stand
    float t = (-37.6 - C.z)/rd.z, y = C.y + rd.y*t;
    if (t > 0. && t < tg && y > 0. && y < 1.2) { stand = true; col = vec3(.0014, .0026, .0028) + haze*.4 + warm*.02*lit*smoothstep(.10, .0, abs(y - 1.14)); }
  }
  // ---- the turf
  if (tg < 1e4 && !stand) {
    vec2 g = (C + rd*tg).xz; far = tg;
    if (g.y > -38.) {
      vec2 ft = max(vec2(px1*tg, px1*tg/max(-rd.y, .02)), vec2(1e-3));
      float n1 = noise(g*.021).r, n2 = noise(g*vec2(.075, .061)).g, n3 = noise(g*vec2(.33, .21)).b, n4 = noise(g*vec2(.86, .47)).g;
      float edge = abs(fract(g.x/5.5) - .5)*2., dir = mod(floor(g.x/5.5 + 100.), 2.)*2. - 1.;
      vec2 vd = normalize(rd.xz);
      float sheen = (dir*-vd.y*.34 + (mod(floor(g.y/6. + 100.), 2.) - .5)*.12)*smoothstep(1., .985, edge);
      float grain = (n2 - .5)*.55 + (n3 - .5)*1.1 + (n4 - .5)*1.3;
      vec3 alb = mix(vec3(.0105, .0190, .0135), vec3(.041, .062, .032), clamp(.5 + sheen + grain*.6 + (n1 - .5)*.6, 0., 1.));
      alb = mix(alb, vec3(.062, .062, .036), smoothstep(.60, .85, n1)*.35);
      float paint = marks(g, ft)*smoothstep(-.40, .22, grain + .42 + (n1 - .5)*.7);
      alb = mix(alb, vec3(.60, .61, .54), paint*.93);
      float e = pool(uL0, uZ0, g) + pool(uL1, uZ1, g) + pool(uL2, uZ2, g) + pool(uL3, uZ3, g);
      col = alb*(e*1.75*warm + cool*(.016 + .05*lit*exp(-dot(g, g)*.0009)));
      col = mix(col, haze*(2. + 7.*smoke*smoke), 1. - exp(-tg*.0085));
    }
  }
  float air = .010 + .30*smoke*smoke*smoke;
  col += warm*air*(beam(uL0, uZ0, C, rd, far) + beam(uL1, uZ1, C, rd, far) + .35*beam(uL2, uZ2, C, rd, far) + .35*beam(uL3, uZ3, C, rd, far));
  col = lamp(lamp(col, uv, uS0, uL0.w, smoke, 0.), uv, uS1, uL1.w, smoke, 1.);
  vec2 v = p/uSize - .5; float dv = dot(v, v);
  col *= uTime.y*mix(uFall.x, 1., smoothstep(-1., uFall.y, uv.y))*(1. - dv*1.5*step(dot(col, vec3(1.)), 2.4));
  o = vec4(mix(film(col, p), uPage, foot), 1.);
}

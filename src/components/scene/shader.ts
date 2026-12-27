export const vertex = `#version 300 es
in vec2 p; out vec2 uv;
void main(){ uv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;

/** Colours are linear light; the last step maps them to the screen. RAYS is set per device. */
export const fragment = (rays: number) => `#version 300 es
precision highp float;
#define RAYS ${rays}
in vec2 uv; out vec4 o;
uniform vec2 uRes, uSun, uMoon, uPtr;
uniform float uT, uHor, uAsp, uSink, uName, uSunP, uMoonP, uStars, uLights, uFore;
uniform vec3 cZen, cMid, cLow, cHor, cSun;
uniform sampler2D tFar, tNear, tFore;

float grain(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
}
float fbm(vec2 p, int n){
  float a = .5, s = 0.;
  for (int i = 0; i < n; i++) { s += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.1; a *= .5; }
  return s;
}

/* q.x across the view 0..1, q.y above the horizon 0..1 */
vec3 sky(vec2 q, int detail){
  float e = q.y;
  vec3 c = mix(cHor, cLow, smoothstep(0., .26, e));
  c = mix(c, cMid, smoothstep(.16, .62, e));
  c = mix(c, cZen, smoothstep(.5, 1.12, e));
  vec2 d = vec2((q.x - uSun.x) * uAsp, e - uSun.y);
  float r = length(d);
  float below = smoothstep(-.22, .06, uSun.y);
  c += cSun * uSunP * (exp(-r * 4.6) * .5 + exp(-r * 1.5) * .12 + exp(-abs(d.y) * 9. - abs(d.x) * .9) * .22) * mix(.6, 1., below);

  if (uStars > .01 && detail > 2) {
    vec2 g = vec2(q.x * uAsp, e) * 62.; vec2 id = floor(g); float h = hash(id);
    vec2 off = vec2(hash(id + 7.), hash(id + 13.)) * .7 + .15;
    float tw = .7 + .3 * sin(uT * (1. + h * 2.5) + h * 40.);
    c += vec3(1., .92, .88) * smoothstep(.075, .0, length(fract(g) - off)) * step(.84, h) * tw * uStars * 1.5 * smoothstep(.08, .5, e) * (h - .84) * 7.;
  }

  vec2 cp = vec2(q.x * uAsp * 1.15 - uT * .0045, e * 4.6);
  float warp = noise(cp * 1.4 + 9.);
  float n = fbm(cp + vec2(warp * .55, warp * .3), detail);
  float dens = smoothstep(.47, .8, n) * smoothstep(.03, .2, e) * smoothstep(1.15, .55, e);

  float disc = smoothstep(.118, .112, r);
  c = mix(c, cSun * vec3(2.5, 1.42, 1.9) + vec3(.7, .12, .04), disc * uSunP * (1. - dens * .75));

  vec2 ld = normalize(d + 1e-4);
  float lit = clamp((n - fbm(cp - ld * vec2(.16, .5) + vec2(warp * .55, warp * .3), min(detail, 3))) * 4. + .45, 0., 1.);
  vec3 dark = mix(cMid * .62, cLow * .5, .35);
  vec3 lite = mix(cLow * 1.15 + cHor * .25, cSun * 1.35, exp(-r * 1.7) * uSunP);
  c = mix(c, mix(dark, lite, lit), dens * .86);

  float mr = length(vec2((q.x - uMoon.x) * uAsp, e - uMoon.y));
  float moon = smoothstep(.041, .038, mr);
  float seas = .78 + .3 * noise(vec2((q.x - uMoon.x) * uAsp, e - uMoon.y) * 46.);
  c += uMoonP * (vec3(1., .88, .78) * moon * seas * (1. - dens * .7) + vec3(.55, .36, .62) * (exp(-mr * 9.) * .22 + exp(-mr * 2.6) * .05));
  return c;
}

float nameDim = 1.;
float nameAt(vec2 q, float lod){
  q.y += uSink; q.x += uPtr.x * .0045;
  return q.y > .998 ? 0. : textureLod(tNear, q, lod).r * uName * nameDim;
}

vec3 world(vec2 q, float lod, int detail){
  vec3 c = sky(q, detail);
  vec3 haze = mix(cHor, cLow, .45), ink = mix(cZen, cMid, .3) * .26;
  float nearSun = exp(-abs(q.x - uSun.x) * uAsp * 1.9) * uSunP;

  vec4 f = textureLod(tFar, vec2(q.x + uPtr.x * .0018, q.y), lod);
  c = mix(c, mix(ink, haze, .56 + .2 * nearSun), f.r);
  c = mix(c, mix(ink, haze, .3 + .22 * nearSun), f.g);
  float tw = .82 + .18 * sin(uT * .7 + hash(floor(q * vec2(180., 90.))) * 50.);
  c += vec3(1., .56, .2) * f.b * uLights * 1.05 * tw;

  float n = nameAt(q, lod), halo = nameAt(q, lod + 4.6), wide = nameAt(q, lod + 6.4);
  float dusk = clamp(1. - uSunP, 0., 1.);
  c *= 1. - .56 * halo * (1. - n);
  c += (vec3(1., .2, .38) * wide * .5 + vec3(1., .45, .25) * halo * .16) * (.35 + dusk);
  if (n > .002) {
    float ny = clamp((q.y + uSink) * 1.12, 0., 1.);
    vec3 face = mix(vec3(1.95, .92, .6), vec3(1.95, 1.62, 1.28), smoothstep(.1, .66, ny));
    vec2 toSun = normalize(vec2((uSun.x - q.x) * uAsp, uSun.y - q.y) + 1e-4);
    float rim = clamp(n - nameAt(q + toSun * vec2(.0042 / uAsp, .0042), lod + .6), 0., 1.);
    face += cSun * rim * 2.2 * uSunP;
    face *= mix(1.02, .86, dusk) * (1. - .16 * smoothstep(.12, 0., q.y));
    c = mix(c, face, n);
  }

  vec4 s = textureLod(tNear, vec2(q.x + uPtr.x * .0075, q.y), lod);
  vec3 stone = mix(ink * .8, vec3(.42, .1, .09) * (cLow + cHor) * .55, .5) + cSun * nearSun * .05;
  c = mix(c, stone, s.g);
  c += vec3(1., .5, .16) * s.b * (uLights * 1.35 + .12) * (.9 + .1 * tw);
  c += vec3(1., .42, .14) * textureLod(tNear, vec2(q.x + uPtr.x * .0075, q.y), lod + 4.).b * uLights * .7;

  vec2 sp = vec2(q.x + uPtr.x * .0018, uHor + q.y * (1. - uHor));
  float buzz = .9 + .1 * step(.08, fract(sin(floor(uT * 9.)) * 43.7));
  c += (vec3(1., .09, .32) * textureLod(tFore, sp, lod).b * 2.6 + vec3(1., .06, .3) * textureLod(tFore, sp, lod + 4.).b * 1.4) * (uLights * .9 + .25) * buzz;
  return c;
}

float block(vec2 q){
  return max(max(nameAt(q, 1.6), textureLod(tNear, q, 1.6).g), max(textureLod(tFar, q, 1.6).r * .85, textureLod(tFar, q, 1.6).g));
}

void main(){
  vec3 c;
  float y = (uv.y - uHor) / (1. - uHor);
  if (y >= 0.) {
    vec2 q = vec2(uv.x, y);
    c = world(q, 0., 5);
    if (uSunP > .03 && uSun.y > -.2) {
      vec2 st = (uSun - q) / float(RAYS) * .92, k = q + st * grain(gl_FragCoord.xy);
      float w = 1., sum = 0.;
      for (int i = 0; i < RAYS; i++) {
        float far = length(vec2((k.x - uSun.x) * uAsp, k.y - uSun.y));
        sum += (k.y < 0. ? 0. : 1. - block(k)) * w * exp(-far * 3.4); w *= .955; k += st;
      }
      c += cSun * sum / float(RAYS) * .62 * uSunP * smoothstep(-.2, .1, uSun.y);
    }
  } else {
    float d = -y * (1. - uHor) / uHor;
    float z = 1. / (d * 1.2 + .035);
    vec2 w = vec2((uv.x - .5) * uRes.x / uRes.y * z * 1.1, z);
    float n1 = noise(w * vec2(1.3, 2.6) + vec2(uT * .1, uT * .55));
    float n2 = noise(w * vec2(3.4, 8.) + vec2(-uT * .16, uT * 1.05));
    float n3 = noise(w * vec2(9., 24.) + vec2(uT * .3, uT * 1.7));
    float amp = mix(.0025, .06, d);
    float slope = (n1 - .5) * .9 + (n2 - .5) * .75 + (n3 - .5) * .35;
    vec2 q = vec2(uv.x + slope * amp * .34, max(.002, d * uHor / (1. - uHor) * .94 + slope * amp * 1.5));
    float lod = .8 + d * 2.6;
    nameDim = .62;
    c = world(q, lod, 2);
    c += .5 * vec3(1., .5, .2) * uLights * (textureLod(tNear, q + vec2(0., amp * 1.4), lod + 1.6).b + textureLod(tFar, q + vec2(0., amp * 1.4), lod + 1.6).b);
    c *= mix(.86, .4, smoothstep(0., .95, d));
    c = mix(c, cZen * .55 + cMid * .06, smoothstep(.1, 1.1, d) * .5);
    float path = exp(-pow(abs(uv.x - uSun.x) * uRes.x / uRes.y / (.075 + d * .27), 2.));
    float spark = smoothstep(.62, .9, n2 * .55 + n3 * .55) + smoothstep(.5, .85, n1) * .16;
    c += cSun * path * spark * uSunP * smoothstep(-.16, .08, uSun.y) * mix(1.5, .75, d);
    float mp = exp(-pow(abs(uv.x - uMoon.x) * uRes.x / uRes.y / (.04 + d * .16), 2.));
    c += vec3(.85, .68, .78) * mp * spark * uMoonP * .5;
    c += cHor * exp(-d * 34.) * .3;
  }

  /* foreground palms: nearest layer, moving in the wind */
  if (uFore > 0.) {
    float lift = clamp(uv.y, 0., 1.);
    float s1 = sin(uT * .8 + uv.y * 3.) * .0036 * lift * lift, s2 = sin(uT * .67 + 2. + uv.y * 2.6) * .0036 * lift * lift;
    float flut = (noise(uv * vec2(26., 20.) + uT * 1.4) - .5) * .0022 * smoothstep(.45, .9, uv.y);
    float drop = (1. - uFore) * .16;
    float l = texture(tFore, vec2(uv.x + s1 + flut + uPtr.x * .017 + drop, uv.y + uPtr.y * .006)).r;
    float r = texture(tFore, vec2(uv.x + s2 + flut + uPtr.x * .017 - drop, uv.y + uPtr.y * .006)).g;
    vec3 leaf = cZen * .1 + vec3(.004, .001, .008) + cSun * .035 * uSunP * exp(-abs(uv.x - uSun.x) * 2.4);
    c = mix(c, leaf, max(l, r));
  }

  vec2 v = uv - .5;
  c *= 1. - dot(v, v) * .62;
  c = c * (1. + c * .12) / (1. + c * .62);
  c = pow(max(c, 0.), vec3(1. / 2.2));
  c = mix(vec3(dot(c, vec3(.3, .59, .11))), c, 1.2);
  float g = fract(sin(dot(gl_FragCoord.xy + floor(mod(uT * 24., 64.)) * 7.3, vec2(12.9898, 78.233))) * 43758.5453);
  o = vec4(c + (g - .5) * .034, 1.);
}`;

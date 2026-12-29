export const vertex = /* glsl */ `
attribute vec4 aFrom;   // xyz, accent
attribute vec4 aTo;
attribute vec4 aRand;   // delay, size, phase, ring (0 for none)
uniform float uT, uTime, uPixel, uDist, uReverse;
uniform mat3 uRotFrom, uRotTo;
uniform vec4 uSlotFrom, uSlotTo;   // x, y, scale, 1 when the shape is the gyroscope
uniform vec3 uPointer;             // x, y, strength
varying float vHue, vAccent, vDepth, vFlight, vGlint;

mat3 turnX(float a){ float s=sin(a),c=cos(a); return mat3(1.,0.,0., 0.,c,s, 0.,-s,c); }
mat3 turnY(float a){ float s=sin(a),c=cos(a); return mat3(c,0.,-s, 0.,1.,0., s,0.,c); }

// Each gyroscope ring turns on its own axis and carries the rings inside it.
vec3 spin(vec3 p, float on){
  if (on < .5 || aRand.w < .5) return p;
  mat3 a = turnY(uTime * .32 + .5);
  if (aRand.w < 1.5) return a * p;
  mat3 b = a * turnX(uTime * .47 + 1.1);
  if (aRand.w < 2.5) return b * p;
  return b * turnY(uTime * .7 + .8) * p;
}

void main(){
  float delay = mix(aRand.x, 1. - aRand.x, uReverse) * .45;
  float t = clamp((uT - delay) / .55, 0., 1.);
  t = t * t * (3. - 2. * t);
  vec3 a = uRotFrom * spin(aFrom.xyz, uSlotFrom.w) * uSlotFrom.z + vec3(uSlotFrom.xy, 0.);
  vec3 b = uRotTo * spin(aTo.xyz, uSlotTo.w) * uSlotTo.z + vec3(uSlotTo.xy, 0.);
  vec3 p = mix(a, b, t);

  // In flight, particles swirl instead of travelling in straight lines.
  float flight = sin(3.14159 * t), ph = aRand.z * 6.2832;
  p += flight * vec3(sin(p.y * .9 + ph + uTime), cos(p.x * .8 + ph * 1.7), 1.6 * sin(p.x * .6 + ph)) * (.35 + .75 * aRand.x);
  p += .011 * vec3(sin(uTime * 1.3 + ph), cos(uTime * 1.1 + ph * 2.), sin(uTime + ph * 3.));

  vec2 away = p.xy - uPointer.xy;
  float push = exp(-dot(away, away) / .55) * uPointer.z;
  p.xy += normalize(away + 1e-4) * push * .42;
  p.z += push * (.5 + aRand.x);

  vec3 local = mix(aFrom.xyz, aTo.xyz, t);
  vAccent = mix(aFrom.w, aTo.w, t);
  vHue = local.x * .32 + local.y * .42 + p.z * .14 + aRand.z * .16 + uTime * .035;
  // A band of light that crosses the shape every few seconds.
  float band = local.x * .6 + local.y * .8 - (mod(uTime * .55, 4.2) - 2.1);
  vGlint = exp(-band * band * 16.);
  vDepth = (p.z) / max(mix(uSlotFrom.z, uSlotTo.z, t), .5) * 1.5;
  vFlight = flight;
  vec4 mv = modelViewMatrix * vec4(p, 1.);
  gl_Position = projectionMatrix * mv;
  float grow = clamp(sqrt(mix(uSlotFrom.z, uSlotTo.z, t) / 1.6), .85, 1.45);
  gl_PointSize = uPixel * grow * (.75 + aRand.y * 1.25 + vAccent * .8 + vGlint * .7) * uDist / max(-mv.z, .1);
}`;

export const fragment = /* glsl */ `
precision highp float;
uniform vec3 uStops[4];
uniform float uAlpha, uCap;
uniform vec3 uShine;
varying float vHue, vAccent, vDepth, vFlight, vGlint;

// Colour runs round the four stops, like light on heat-tinted titanium.
vec3 tint(float h){
  h = fract(h) * 4.;
  float f = smoothstep(0., 1., fract(h));
  if (h < 1.) return mix(uStops[0], uStops[1], f);
  if (h < 2.) return mix(uStops[1], uStops[2], f);
  if (h < 3.) return mix(uStops[2], uStops[3], f);
  return mix(uStops[3], uStops[0], f);
}

void main(){
  float d = length(gl_PointCoord - .5);
  float disc = smoothstep(.5, .12, d);
  if (disc < .01) discard;
  vec3 c = mix(tint(vHue), uShine, clamp(vAccent * .3 + vGlint * .5, 0., .8));
  float depth = clamp(.78 + vDepth * .28, .22, 1.15);
  float a = disc * depth * (.42 + vAccent * .55 + vGlint * .5) * (1. - vFlight * .55) * uAlpha;
  a = min(a, uCap); // on a light page, going past 1 would wash the colour out
  gl_FragColor = vec4(c * a, a);
}`;

// Fine dust behind everything. It drifts at a different speed from the page, which gives the scene depth.
export const dustVertex = /* glsl */ `
attribute vec4 aRand;
uniform float uTime, uScroll, uPixel;
uniform vec2 uView;
varying float vLight;
void main(){
  float near = .25 + aRand.z * .75;
  vec2 p = vec2(aRand.x, fract(aRand.y + uScroll * near * .35 + uTime * .004 * near)) - .5;
  vLight = near * (.55 + .45 * sin(uTime * (.4 + aRand.w) + aRand.w * 40.));
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p * uView * 1.05, 0., 1.);
  gl_PointSize = uPixel * (.6 + near * .9);
}`;

export const dustFragment = /* glsl */ `
precision mediump float;
uniform vec3 uStops[4];
varying float vLight;
void main(){
  float a = smoothstep(.5, .1, length(gl_PointCoord - .5)) * vLight * .34;
  gl_FragColor = vec4(uStops[1] * a, a);
}`;

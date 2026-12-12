/**
 * Ray-marched "liquid chrome" metaballs for the hero.
 * Four blobs drift on their own; a fifth follows the cursor (uMouse, world space).
 */

export const vertexShader = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";

export const fragmentShader = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;
uniform vec2 uShift;

float smin(float a, float b, float k) {
  float h = clamp(.5 + .5 * (b - a) / k, 0., 1.);
  return mix(b, a, h) - k * h * (1. - h);
}

float map(vec3 p) {
  float t = uTime * .35;
  float d = length(p - vec3(sin(t) * .45, cos(t * .8) * .3, 0.)) - .66;
  d = smin(d, length(p - vec3(cos(t * .9) * .85, sin(t * 1.1) * .55, sin(t) * .35)) - .4, .5);
  d = smin(d, length(p - vec3(-sin(t * 1.3) * .75, -sin(t * .7) * .6, cos(t) * .3)) - .34, .5);
  d = smin(d, length(p - vec3(sin(t * .6 + 2.) * .3, .9 + sin(t * 1.7) * .15, -.2)) - .22, .45);
  d = smin(d, length(p - vec3(uMouse, .35)) - .26, .55);
  return d;
}

vec3 nrm(vec3 p) {
  vec2 e = vec2(.0015, 0.);
  return normalize(vec3(
    map(p + e.xyy) - map(p - e.xyy),
    map(p + e.yxy) - map(p - e.yxy),
    map(p + e.yyx) - map(p - e.yyx)));
}

vec3 env(vec3 r) {
  float y = r.y * .5 + .5;
  vec3 c = mix(vec3(.012, .02, .05), vec3(.32, .38, .5), smoothstep(.3, 1., y));
  c += vec3(1., 1., 1.04) * smoothstep(.85, .985, dot(r, normalize(vec3(.6, .7, .45))));
  c += vec3(.45, .6, 1.) * .75 * smoothstep(.78, .97, dot(r, normalize(vec3(-.9, .15, .35))));
  c += vec3(.6, .7, .9) * .3 * exp(-abs(r.y) * 10.);
  return c;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - .5 * uRes) / uRes.y;
  uv -= uShift;
  vec3 ro = vec3(0., 0., 3.3);
  vec3 rd = normalize(vec3(uv, -1.55));
  float t = 0.;
  float d = 1.;
  bool hit = false;
  for (int i = 0; i < 64; i++) {
    vec3 q = ro + rd * t;
    d = map(q);
    if (d < .0012) { hit = true; break; }
    t += d;
    if (t > 8.) break;
  }
  vec2 bu = (gl_FragCoord.xy - .5 * uRes) / uRes.y;
  vec3 col = vec3(.016, .027, .06) + vec3(.05, .08, .17) * smoothstep(1.1, 0., length(uv));
  if (hit) {
    vec3 q = ro + rd * t;
    vec3 n = nrm(q);
    vec3 r = reflect(rd, n);
    float fr = pow(1. - max(dot(n, -rd), 0.), 3.);
    col = env(r) * .95 + fr * vec3(.45, .55, .85);
    col *= .82 + .18 * n.y;
  }
  col *= 1. - .28 * dot(bu, bu);
  // Film grain. The time term is kept small (it wraps every ~9 s) so sin() stays
  // precise; a growing value turns the grain into streaks after a few minutes.
  float g = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233)) + mod(uTime, 9.) * 7.) * 43758.5453);
  col += (g - .5) * .035;
  gl_FragColor = vec4(pow(max(col, 0.), vec3(.92)), 1.);
}
`;

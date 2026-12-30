export const vert = `#version 300 es
void main() { gl_Position = vec4(vec2((gl_VertexID << 1) & 2, gl_VertexID & 2)*2. - 1., 0., 1.); }`

/** Céu inteiro num triângulo: cortinas da aurora em camadas de altitude, estrelas, serra e lago. */
export const frag = `#version 300 es
precision highp float;
uniform vec2 size; uniform float time, pitch, power;
uniform vec3 low, high; uniform vec3 hits[6]; // x (-1..1), idade em segundos, força
out vec4 color;

float hash(vec2 p) { p = fract(p*vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x*p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
// Uma cortina é a crista de um campo suave dobrado sobre si mesmo.
float curtain(vec2 p) {
  p += vec2(noise(p*.8 + time*.035), noise(p*.8 + 17. - time*.028))*1.5;
  float a = 1. - abs(2.*noise(p*.95 + time*.012) - 1.);
  float b = 1. - abs(2.*noise(p*1.9 + 31. - time*.02) - 1.);
  // Raios: brilho que muda rápido ao longo da cortina e não com a altura.
  float rays = .25 + 1.1*noise(p*11. + time*.12)*(.5 + noise(p*27. - time*.2));
  float sheet = .55 + .9*noise(p*.6 - time*.03);
  return (pow(a, 26.)*1.5 + .7*pow(b, 30.))*rays*sheet + .035*pow(a, 5.);
}
float hitAt(float x) {
  float s = 0.;
  for (int i = 0; i < 6; i++) {
    float age = hits[i].y;
    if (age > 9.) continue;
    float d = x - hits[i].x, wave = abs(d) - age*.32;
    s += hits[i].z*(exp(-d*d*22.)*exp(-age*1.1)*3.2 + exp(-wave*wave*90.)*exp(-age*.75)*1.7);
  }
  return s;
}
vec3 aurora(vec3 ray, float x) {
  vec3 sum = vec3(0.); float jitter = hash(gl_FragCoord.xy), blow = hitAt(x);
  for (int i = 0; i < 30; i++) {
    float k = (float(i) + jitter)/30.;
    vec2 p = ray.xz*((1. + k*.95)/(ray.y + .2))*.95;
    float body = smoothstep(0., .07, k)*exp(-k*2.5);
    vec3 tone = mix(low, high, smoothstep(.08, .62, k));
    sum += (tone + vec3(1., .35, .6)*blow*.35*k)*curtain(p + vec2(0., .4))*body*(1. + blow*4.5);
  }
  return sum*.62*smoothstep(-.02, .22, ray.y);
}
vec3 stars(vec3 ray) {
  vec2 p = ray.xy/(ray.z + .35)*95., i = floor(p), f = fract(p) - .5;
  float h = hash(i); vec2 o = vec2(hash(i + 3.), hash(i + 7.)) - .5;
  return vec3(.8, .9, 1.)*step(.93, h)*exp(-dot(f - o*.7, f - o*.7)*(60. + 260.*hash(i + 5.)))*(.35 + .65*noise(vec2(time*1.3 + h*90., h*50.)));
}
vec3 sky(vec3 ray, float x) {
  vec3 c = mix(vec3(.012, .035, .062), vec3(.003, .006, .018), smoothstep(0., .6, ray.y));
  c += low*.05*exp(-max(ray.y, 0.)*9.);
  return c + stars(ray)*smoothstep(.02, .2, ray.y) + aurora(ray, x)*power;
}
float ridge(float x, float s) { return .035 + .085*noise(vec2(x*1.7 + s, s)) + .045*noise(vec2(x*5. + s, 2.)) + .012*noise(vec2(x*19. + s, 4.)); }

void main() {
  vec2 q = (gl_FragCoord.xy*2. - size)/size.y;
  float x = q.x*size.y/size.x, up = q.y*.52 + pitch;
  bool lake = up < 0.;
  float ripple = lake ? (noise(vec2(q.x*7., 1./(.02 - up)*2.2 + time*.7)) - .5)*.09*smoothstep(0., -.12, up) : 0.;
  float h = lake ? -up*.92 + ripple : up;
  vec3 ray = normalize(vec3(q.x*.62 + ripple*.6, max(h, .0), 1.));
  vec3 c = sky(ray, x + ripple);
  float far = ridge(q.x, 3.), near = ridge(q.x*.8, 11.)*.62;
  c = mix(c, vec3(.006, .02, .03) + low*.018, smoothstep(.003, -.003, h - far));
  c = mix(c, vec3(.002, .006, .009), smoothstep(.003, -.003, h - near));
  if (lake) c *= .62*smoothstep(0., -.015, up)*.9 + .05;
  c = 1. - exp(-c*1.55);
  c += (hash(gl_FragCoord.xy + fract(time)) - .5)/200.;
  color = vec4(pow(c, vec3(.86)), 1.);
}`

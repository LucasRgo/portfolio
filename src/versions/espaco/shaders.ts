import { planets } from './forms'

const N = planets.length

export const vert = `#version 300 es
precision highp float;
layout(location=0) in vec4 p0; layout(location=1) in vec4 p1; layout(location=2) in vec4 p2;
layout(location=3) in vec4 p3; layout(location=4) in vec4 p4; layout(location=5) in vec4 p5;
layout(location=6) in vec4 p6;
layout(location=7) in vec4 c0; layout(location=8) in vec4 c1; layout(location=9) in vec4 c2;
layout(location=10) in vec4 c3; layout(location=11) in vec4 c4; layout(location=12) in vec4 c5;
layout(location=13) in vec4 c6; layout(location=14) in float seed;
uniform int from, to; uniform float blend, time, lean, tilt, sway, aspect, px, dense, travel;
uniform vec2 mouse;
uniform float pane; // largura sobre altura da janela onde pousar
uniform float heat[${N}]; uniform vec3 orb[${N}]; uniform float core; // planetas: reação (-1 some) e centro
uniform vec3 place[7]; // deslocamento na tela e escala de cada forma
out vec3 tint; flat out float glyph; // -1 = ponto de luz; 0..15 = caractere do atlas

vec3 spin(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(p.x*c - p.z*s, p.y, p.x*s + p.z*c); }
vec3 tip(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(p.x, p.y*c - p.z*s, p.y*s + p.z*c); }

// Os guardrails: buraco negro com o anel da trava. Serve a cena dele e, em miniatura, o centro das órbitas.
vec3 hole(vec3 p, out float light) {
  if (p.y > 50.) { light = .75 + .25*sin(time*2.); return vec3(p.x, p.y - 100., p.z); }
  float r = length(p.xz);
  p = spin(p, -time*.9/pow(r, 1.5) - seed);
  light = 1.25 - .75*p.x/r;           // o lado que vem na nossa direção brilha mais
  p = tip(p, .17 + mouse.y*.1);
  float d = max(length(p.xy), .001), behind = max(-p.z, 0.);
  // A gravidade dobra a luz de trás: o disco reaparece em arco por cima e, mais fraco, por baixo.
  float bent = sqrt(d*d + 2.5*behind);
  if (p.z < 0. && fract(seed*37.) < .3) { p.xy *= -(d + bent)/(2.*d)*.97; light *= .6; }
  else p.xy *= (d + bent)/(2.*d);
  return p;
}

// A galáxia, com um giro a mais sobre o próprio eixo.
vec3 galaxy(float turn) {
  vec3 p = tip(spin(p0.xyz, -time*.035 - turn), .95);
  p.xy = mat2(.94,.34,-.34,.94)*p.xy;
  return p;
}

vec3 form(int i, out float size, out float light) {
  light = 1.; vec3 p;
  if (i == 0) { size = p0.w; return galaxy(0.); }
  if (i == 1) { size = .8; light = .9 + .1*sin(time*2. + seed*90.); return p1.xyz; }
  if (i == 2) {
    size = p2.w; p = p2.xyz;
    int tag = int(c2.a*25.5 + .5);
    float lit = max(core, 0.);
    if (tag == ${2 * N + 1}) { // no centro, o mesmo buraco negro da cena dos guardrails; no mapa ele some
      p = hole(p, light);
      light *= (1. + .7*lit)*clamp(1. + core, 0., 1.);
      return p*(aspect < 1. ? .42 : .34)*(1. + .12*lit);
    }
    if (tag > ${N}) { float hot = heat[tag - ${N + 1}]; light = hot < 0. ? max(1. + hot, 0.) : 1. + 3.2*hot; }
    else if (tag > 0) {
      float hot = heat[tag - 1]; vec3 mid = orb[tag - 1];
      vec3 n = spin(p - mid, time*(.35 + float(tag)*.05)) ;
      float day = clamp(dot(normalize(n), -normalize(mid))*.75 + .42, 0., 1.);
      light = mix(.08 + day, .75 + day*.6, clamp(hot, 0., 1.))*(1. + max(hot - 1., 0.)*1.5)*clamp(1. + hot, 0., 1.);
      p = mid + n*(1. + .42*hot)*clamp(1. + hot, 0., 1.);
    }
    return tip(spin(p, -lean), tilt);
  }
  if (i == 3) {
    size = p3.w;
    return hole(p3.xyz, light);
  }
  if (i == 4) { // o voo: os caracteres vêm na direção da câmera e recomeçam lá no fundo
    size = p4.w; p = p4.xyz; p.z = mod(p.z + 5. + travel*2.4 + time*.12, 9.) - 5.;
    light = smoothstep(-5., -2.5, p.z)*smoothstep(4., 2.6, p.z); return p;
  }
  if (i == 6) { // a janela da página, desenhada em caracteres: moldura, imagem e linhas de texto
    size = p6.w; p = p6.xyz;
    int part = int(c6.a*25.5 + .5);
    if (part == 0) return p;
    light = .75 + .25*sin(time*2. + seed*90.);
    vec2 uv = p.xy;
    if (part == 2) uv.y = .8;
    if (part == 3) uv = vec2(mix(-.95, .12, p.x), mix(-.9, .68, p.y));
    if (part == 4) uv = vec2(mix(.24, .92, p.x), .5 - p.y*1.1);
    return vec3(uv.x*pane*1.5, uv.y*1.5, p.z);
  }
  size = p5.w; p = tip(spin(p5.xyz, -time*.035), .7); return p;
}

void main() {
  float w = smoothstep(0., 1., clamp(blend*1.7 - seed*.7, 0., 1.)), dusk = 1., whirl = 0.;
  float sa, sb, la, lb;
  vec3 a = form(from, sa, la), b = form(to, sb, lb);
  vec4 ca[7] = vec4[7](c0, c1, c2, c3, c4, c5, c6);
  float arc = sin(w*3.14159);
  vec3 p = mix(a, b, w);
  p += arc*.55*vec3(sin(seed*61. + p.y*2.), cos(seed*47. + p.x*2.), sin(seed*83.))*(.3 + seed);
  p = tip(spin(p, mouse.x*.06*sway), mouse.y*.05*sway);
  vec3 at = mix(place[from], place[to], w);
  int tag = int(c1.a*25.5 + .5); // no retrato: 1 é céu, 2 é a letra de uma célula
  if (from == 0 && to == 1 && tag != 1) {
    // A própria galáxia acelera o giro, mais no centro, e cada caractere se solta dela na sua hora até a letra dele.
    float turn = smoothstep(0., 1., blend);
    w = smoothstep(0., 1., clamp((blend - .16 - .42*fract(seed*7.7))/.4, 0., 1.));
    whirl = sin(turn*3.14159)*(1. - w);
    a = galaxy(turn*(2.6 + 2.6/(.6 + length(p0.xz))))*(1. - .3*turn);
    dusk = 1. - .35*whirl;
    p = mix(a, b, w);
    p.z += .5*sin(w*3.14159)*(fract(seed*43.7) - .3);
    at = mix(place[from], place[to], max(turn*.8, w));
  }
  if (from == 1 && to == 2 && tag != 1) {
    // O retrato se desfaz da beirada para dentro: cada letra se solta, flutua e entra em órbita até virar planeta.
    float turn = 1. - clamp(length(p1.xy)/1.9, 0., 1.);
    w = smoothstep(0., 1., clamp((blend - .12 - .28*turn - .18*fract(seed*7.7))/.42, 0., 1.));
    whirl = sin(w*3.14159);
    float off = smoothstep(0., 1., clamp((blend - .28*turn)/.4, 0., 1.))*(1. - w);
    a += off*vec3(p1.xy*.12 + .22*vec2(sin(seed*61. + time*.8), cos(seed*47. + time*.7)), .9*(fract(seed*43.7) - .35));
    b = tip(spin(tip(b, -tilt), (1. - w)*2.4), tilt);
    p = mix(a, b, w);
    at = mix(place[from], place[to], w);
  }
  if (from == 6 && to == 5) {
    // A janela dos projetos se desfaz de baixo para cima, e os caracteres entram girando na galáxia do fim.
    float turn = clamp(a.y/3. + .5, 0., 1.);
    w = smoothstep(0., 1., clamp((blend - .12 - .26*turn - .2*fract(seed*7.7))/.42, 0., 1.));
    float off = smoothstep(0., 1., clamp((blend - .26*turn)/.35, 0., 1.))*(1. - w);
    a += off*vec3(.26*sin(seed*61. + time*.8), .26*cos(seed*47. + time*.7) - .12, .9*(fract(seed*43.7) - .35));
    b = tip(spin(tip(b, -.7), (1. - w)*2.6), .7);
    p = mix(a, b, w);
    at = mix(place[from], place[to], w);
  }
  float depth = max(4.4 - p.z*at.z, .05);
  vec2 q = p.xy*at.z*2.35/depth;
  gl_Position = vec4(q.x/aspect + at.x, q.y + at.y, 0., 1.);
  float size = mix(sa, sb, w)*px*4.4/depth, pick = fract(seed*91.7);
  bool letter = pick < .3 + .3*whirl && max(sa, sb) < 8.;
  glyph = letter ? floor(fract(seed*531.3 + floor(time*.4 + seed*20.)*.37)*16.) : -1.;
  gl_PointSize = clamp(size*(letter ? 11. : 2.9), letter ? 7. : 1.5, 150.);
  // Assentada no retrato, a letra da célula fica do tamanho dela, e as outras viram só brilho.
  float still = from == 1 ? 1. - w : to == 1 ? w : 0., hush = 1.;
  if (tag == 2 && still > 0.) {
    if (still > .5) { letter = true; glyph = floor(fract(seed*531.3)*16.); }
    gl_PointSize = mix(gl_PointSize, p1.w*at.z*240.*px*1.25, still);
  } else if (letter && tag == 0) hush = 1. - .75*still;
  tint = mix(ca[from].rgb*la, ca[to].rgb*lb, w)*2.*dense*(1. + arc*.4)*(letter ? 1.25 : 1.)*hush*dusk;
}`

export const frag = `#version 300 es
precision mediump float;
uniform sampler2D atlas;
in vec3 tint; flat in float glyph; out vec4 color;
void main() {
  float a;
  if (glyph >= 0.) a = texture(atlas, vec2((gl_PointCoord.x + glyph)/16., gl_PointCoord.y)).r;
  else { float d = length(gl_PointCoord - .5)*2.; a = exp(-d*d*9.) + .1*max(0., 1. - d); }
  color = vec4(tint*a, 1.);
}`

export const GLYPHS = '01<>/_{}$#;=+*()'

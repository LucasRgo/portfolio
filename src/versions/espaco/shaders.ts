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

vec3 form(int i, out float size, out float light) {
  light = 1.; vec3 p;
  if (i == 0) { size = p0.w; p = tip(spin(p0.xyz, -time*.035), .95); p.xy = mat2(.94,.34,-.34,.94)*p.xy; return p; }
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

// O tornado de ponta para cima, na caixa do retrato: funil curvo e solto, que gira mais depressa no pescoço.
vec3 tornado() {
  float h = pow(fract(seed*71.31), 1.35), loose = fract(seed*43.7), u = fract(seed*317.);
  float r = (.035 + .22*(1. - h) + 1.05*pow(1. - h, 2.2))*(.55 + .75*sqrt(loose)) + .1*(1. - h)*fract(seed*97.);
  float a = floor(fract(seed*11.9)*2.)*3.1416 + (loose < .5 ? (u + fract(seed*571.) - 1.)*1.3 : u*6.283);
  a += h*4.2 + time*(1. + 2.4*h) + blend*8.;
  vec3 p = vec3(cos(a)*r, mix(-1.35, 1.75, h) + .1*(1. - h)*sin(a*2. + seed*50.), sin(a)*r);
  p.x += .3*sin(time*.9 + h*2.6)*h + .12*sin(h*5. - time*1.7);
  return tip(p, .22);
}

void main() {
  float w = smoothstep(0., 1., clamp(blend*1.7 - seed*.7, 0., 1.)), dusk = 1.;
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
    // Galáxia, tornado, retrato: cada caractere sai do giro e encaixa na sua célula, de baixo para cima.
    float up = smoothstep(0., 1., clamp((blend - seed*.1)/.3, 0., 1.));
    float seat = .43 + .27*clamp(b.y/3. + .5, 0., 1.) + .07*fract(seed*19.3);
    w = smoothstep(0., 1., clamp((blend - seat)/.15, 0., 1.));
    arc = 0.;
    dusk = 1. - .5*up*(1. - w); // o funil junta muitos caracteres: cada um brilha menos
    p = mix(mix(a, tornado(), up), b, w);
    at = mix(place[from], place[to], up);
  }
  float depth = max(4.4 - p.z*at.z, .05);
  vec2 q = p.xy*at.z*2.35/depth;
  gl_Position = vec4(q.x/aspect + at.x, q.y + at.y, 0., 1.);
  float size = mix(sa, sb, w)*px*4.4/depth, pick = fract(seed*91.7);
  bool letter = pick < .3 && max(sa, sb) < 8.;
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

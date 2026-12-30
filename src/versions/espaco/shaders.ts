import { planets } from './forms'
import { FADE, WAVES } from './gravity'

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
uniform vec4 goal; // para onde a janela vai na troca de projeto: lugar, escala e proporção
uniform vec3 place[7]; // deslocamento na tela e escala de cada forma
uniform vec4 hand, box, wave[${WAVES}]; uniform vec3 pull; // ponteiro e rastro; botão; ondas; lente, carga e moldura (gravity.ts)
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

// A janela do vídeo: um retângulo exato de caracteres, com a borda forte e nada no meio.
vec3 window(float wide) {
  float W = wide*1.5, H = 1.5, s = p6.x*4.*(W + H), o = p6.y;
  if (s < 2.*W) return vec3(s - W, H + o, p6.z);
  s -= 2.*W;
  if (s < 2.*H) return vec3(W + o, H - s, p6.z);
  s -= 2.*H;
  if (s < 2.*W) return vec3(W - s, -H - o, p6.z);
  return vec3(-W - o, s - 2.*W - H, p6.z);
}

float chance(float n) { return fract(sin(seed*n)*43758.5453); } // sorteios sem relação entre si
// O vento leva a janela de um lado ao outro. A borda da frente sai primeiro e chega primeiro no lado oposto: a moldura
// antiga some inteira antes de a nova começar. As rajadas fazem uma ampulheta: apertam no meio da tela e abrem do outro lado.
vec3 sweep(float k, bool whole, out vec3 at, out float w, out float whirl, out float glow) {
  float r1 = chance(12.9898), r2 = chance(78.233), r3 = chance(39.425), r4 = chance(93.989);
  vec3 a = window(pane), b = window(goal.w);
  float gap = goal.x - place[6].x, way = gap < -.01 ? -1. : 1.;
  float back = .5 - .5*way*clamp(b.x/(goal.w*1.5), -1., 1.); // 0 na borda da frente, 1 na de trás
  float e = clamp((k - .24*back - .08*r1)/(.44 + .24*r4*r4), 0., 1.);
  float go = e*e*(3. - 2.*e), arc = sin(go*3.14159);
  // Três correntes enroladas no eixo da ampulheta; um em cada cinco caracteres é solto. A volta depende do lugar na
  // tela, e não de quanto cada um andou: assim as correntes ficam inteiras e dá para ver o giro.
  float line = floor(r2*3.), neck = .15 + .85*pow(abs(2.*go - 1.), 1.35);
  float seen = mix(place[6].x, goal.x, go) + mix(a.x, b.x, go)*mix(place[6].z, goal.z, go)*.534/aspect;
  float turn = (r3 < .2 ? r2*6.283 : line*2.0944 + (chance(27.619) + r1 - 1.)*.62) - way*seen*6.5 + k*15.;
  float body = 1.6*(.62 + .38*sqrt(r4)), lane = cos(turn)*body;
  float far = goal.w*4.5, x = way*(go*2. - 1.);
  if (!whole) a = vec3(-way*(goal.w*1.7 + 2.5*r4), lane, 0.); // vindo da estrada, a rajada entra por fora
  vec3 p = mix(a, b, go);
  float loose = smoothstep(0., .5, arc);
  p.y = mix(p.y, lane, loose)*neck + arc*.12*sin(x*2.4 - k*7.);
  p.z += loose*sin(turn)*body*neck;
  // No celular a janela não muda de lado: o vento a leva para fora da tela e traz a outra pelo lado oposto.
  if (whole && abs(gap) < .01) p.x += go < .5 ? far*4.*go*go : -far*4.*(1. - go)*(1. - go);
  glow = (.16 + 1.25*smoothstep(-.7, 1., sin(turn)))*(.45 + .55*neck); // o que passa na frente brilha, o de trás escurece
  w = go;
  whirl = smoothstep(0., .5, arc);
  at = mix(place[6], goal.xyz, go);
  return p;
}

mat2 turned(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }

// A gravidade do ponteiro, já na tela (meia altura = 1). \`near\` diz quanto o caractere foi tocado: ele vira letra e acende.
// \`own\`: 1 para quem saiu do céu e agora pertence ao ponteiro. \`firm\`: 1 no anel da trava, que não cede.
vec2 touched(vec2 s, float firm, bool free, out float near, out float own, out float dim, out float trim) {
  trim = 0.; near = 0.; own = 0.; dim = 1.;
  float r1 = chance(51.317), r2 = chance(17.771), r3 = chance(33.913), r4 = chance(71.137), hold = pull.y;
  vec2 tow = hand.xy - hand.zw, d = s - hand.xy;
  float r = max(length(d), .001);
  if (pull.x > .01 && firm < .5) {
    // Lente gravitacional: o que está atrás do ponteiro aparece em anel em volta dele.
    float e = .035*pull.x, ring = (r + sqrt(r*r + 4.*e*e))*.5, fall = smoothstep(.5, .08, r);
    near = .6*pull.x*smoothstep(.24, .04, r);
    s = hand.xy + turned(near*(.5 + .25*sin(time*1.7 + r1*6.283)))*d/r*mix(r, ring + .018*(r2 - .5)*near, fall);
    // Quem o ponteiro atravessa é arrastado e volta balançando.
    float along = clamp(dot(s - hand.zw, tow)/max(dot(tow, tow), 1e-4), 0., 1.);
    vec2 off = s - hand.zw - tow*along;
    float drag = exp(-dot(off, off)*60.)*pull.x*min(1., .3/max(length(tow), .01));
    s += tow*drag*(.15 + .4*r3);
    near = max(near, drag*min(.6, length(tow)*3.));
  }
  if (hold > .001 && firm < .5) {
    // Segurar: um buraco negro no ponteiro. Cai primeiro quem está perto; quem foi pego gira no disco.
    // Uns poucos vêm de qualquer distância, para o gesto responder também onde o céu é vazio.
    float reach = r4 < .02 ? min(r, .2) : r;
    float got = smoothstep(0., 1., clamp((hold*.6 - reach*1.3 - .2*r1)/.3, 0., 1.));
    float a = r2*6.283 + time*(5. - 2.6*r3), wide = .056 + .022*r3*r3;
    vec2 disk = turned(.34)*vec2(cos(a), sin(a)*.8)*wide;
    d = s - hand.xy;
    s = hand.xy + mix(turned(got*(1. - got)*5.)*d*(1. - .08*hold*smoothstep(1., .1, r)), disk, got);
    // O lado que vem na nossa direção brilha, como no buraco negro dos guardrails.
    near = mix(near, .8, got); dim = mix(1., .014 - .01*cos(a), got);
    // O miolo fica vazio, do tamanho do cursor.
    dim *= mix(1., smoothstep(.028, .046, length(s - hand.xy)), min(1., hold*2.));
  }
  for (int i = 0; i < ${WAVES}; i++) {
    float age = wave[i].z, force = wave[i].w;
    if (age >= ${FADE.toFixed(2)}) continue;
    vec2 c = s - wave[i].xy; float m = max(length(c), .001);
    // A frente da onda corre e perde força; atrás dela fica um tremor curto.
    float front = (.2 + 1.1*force)*(1. - exp(-age*1.5)), gone = smoothstep(${FADE.toFixed(2)}, .5, age);
    float edge = (m - front)/(.09 + .05*force), hit = exp(-edge*edge)*gone;
    float shake = m < front ? sin((front - m)*26.)*exp(-(front - m)*6.)*gone*.15 : 0.;
    near = max(near, hit*min(.9, .08 + force*.6));
    if (firm > .5) continue; // a trava acende e fica no lugar
    s += c/m*(hit*(.6 + .8*r3) + shake)*.085*force + vec2(-c.y, c.x)/m*hit*.05*force*(r2 - .3);
    // As faíscas, só de quem segurou: uns poucos caracteres renascem no ponto, voam e voltam para o lugar deles.
    float slot = r1/.011 - float(i);
    if (free && slot > 0. && slot < min(.7, (force - .25)*.65)) {
      float fly = (.08 + .6*r4*r4)*force*(1. - exp(-age*2.6)), a = r2*6.283 + age*(.5 + r3);
      float home = smoothstep(.55 + .5*r3, 1.7 + .9*r3, age);
      s = mix(wave[i].xy + vec2(cos(a), sin(a))*fly, s, home);
      own = max(own, 1. - home); dim = mix(smoothstep(0., .07, age), 1., home); near = max(near, 1. - home);
    }
  }
  // Sobre um botão, uns poucos caracteres deixam o céu e fecham a moldura dele.
  float shut = free && r1 > .9978 ? smoothstep(0., 1., clamp((pull.z - .4*r3)/.6, 0., 1.)) : 0.;
  if (shut > 0.) {
    float P = 2.*(box.z + box.w), u = fract(r2 + time*.035)*P*2.; // P: meia volta
    vec2 rim = u < 2.*box.z ? vec2(u - box.z, box.w)
      : u < P ? vec2(box.z, box.w - (u - 2.*box.z))
      : u < P + 2.*box.z ? vec2(box.z - (u - P), -box.w)
      : vec2(-box.z, u - P - 2.*box.z - box.w);
    s = box.xy + rim*(1.5 - .5*shut);
    own = near = trim = 1.; dim = .8*shut;
  }
  return s;
}

// O voo: os caracteres vêm na direção da câmera e recomeçam lá no fundo.
vec3 fly(out float light) {
  vec3 p = p4.xyz; p.z = mod(p.z + 5. + travel*2.4 + time*.12, 9.) - 5.;
  light = smoothstep(-5., -2.5, p.z)*smoothstep(4., 2.6, p.z); return p;
}
// Na cena da janela, um em cada seis caracteres fica no fundo, voando.
bool adrift() { return c6.a > .02; }
vec3 spot(int i) { return i == 6 && adrift() ? place[4] : place[i]; }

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
  if (i == 4) { size = p4.w; return fly(light); }
  if (i == 6 && adrift()) { size = p6.w; return fly(light); }
  if (i == 6) { size = p6.w; light = .75 + .25*sin(time*2. + seed*90.); return window(pane); }
  size = p5.w; p = tip(spin(p5.xyz, -time*.035), .7); return p;
}

void main() {
  float w = smoothstep(0., 1., clamp(blend*1.7 - seed*.7, 0., 1.)), dusk = 1., whirl = 0., dance = 0.; vec3 hue = vec3(1.);
  float sa, sb, la, lb;
  vec3 a = form(from, sa, la), b = form(to, sb, lb);
  vec4 ca[7] = vec4[7](c0, c1, c2, c3, c4, c5, c6);
  float arc = sin(w*3.14159);
  vec3 p = mix(a, b, w);
  p += arc*.55*vec3(sin(seed*61. + p.y*2.), cos(seed*47. + p.x*2.), sin(seed*83.))*(.3 + seed);
  p = tip(spin(p, mouse.x*.06*sway), mouse.y*.05*sway);
  vec3 at = mix(spot(from), spot(to), w);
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
    at = mix(spot(from), place[to], w);
  }
  if (goal.z > 0. && to == 6 && !adrift()) {
    // De um projeto para o outro. Vindos da estrada, os caracteres entram direto no redemoinho.
    bool whole = from == 6;
    float open, gather = whole ? 1. : smoothstep(0., 1., clamp((blend*2.4 - .5*fract(seed*7.7))/.8, 0., 1.)), landed;
    vec3 near, dest = sweep(whole ? blend : .2 + .8*blend, whole, near, landed, whirl, open);
    whirl *= gather;
    p = mix(a, dest, gather);
    at = mix(place[from], near, gather);
    w = whole ? landed : gather;
    arc = 0.;
    dusk = mix(1., open*(aspect < 1. ? .8 : 1.25), whirl);
    hue = mix(vec3(1.), vec3(.4, 1., .5), whirl);
    dance = whirl;
  }
  float depth = max(4.4 - p.z*at.z, .05);
  vec2 q = p.xy*at.z*2.35/depth;
  float firm = p3.y > 50. ? (to == 3 ? w : from == 3 ? 1. - w : 0.) : 0., near, own, dim, trim;
  q = touched(vec2(q.x + at.x*aspect, q.y + at.y), firm, tag != 2, near, own, dim, trim);
  gl_Position = vec4(q.x/aspect, q.y, 0., 1.);
  float size = mix(sa, sb, w)*(1. + .35*dance)*px*4.4/depth, pick = fract(seed*91.7);
  bool letter = pick < .3 + .3*whirl + .35*dance + .6*near && max(sa, sb) < 8.;
  glyph = letter ? floor(fract(seed*531.3 + floor(time*.4 + seed*20.)*.37)*16.) : -1.;
  gl_PointSize = clamp(size*(letter ? 11. : 2.9), letter ? 7. : 1.5, 150.);
  // Assentada no retrato, a letra da célula fica do tamanho dela, e as outras viram só brilho.
  float still = from == 1 ? 1. - w : to == 1 ? w : 0., hush = 1.;
  if (tag == 2 && still > 0.) {
    if (still > .5) { letter = true; glyph = floor(fract(seed*531.3)*16.); }
    gl_PointSize = mix(gl_PointSize, p1.w*at.z*240.*px*1.25, still);
  } else if (letter && tag == 0) hush = 1. - .75*still;
  // Quem é do ponteiro tem tamanho e cor próprios, venha de onde vier.
  if (own > 0.) {
    glyph = floor(fract(seed*531.3 + floor(time*1.5 + seed*20.)*.37)*16.);
    gl_PointSize = mix(gl_PointSize, mix(12. + 7.*fract(seed*43.7), 7.5, trim)*px*1.5, own);
    hush = mix(hush, 1., own);
  }
  tint = mix(ca[from].rgb*la, ca[to].rgb*lb, w)*2.*dense*(1. + arc*.4)*(letter ? 1.25 : 1.)*hush*dusk*hue*(1. + .25*near)*dim*mix(vec3(1.), vec3(.3, 1., .4), min(near, 1.)*.85);
  tint = mix(tint, vec3(.17, 1., .29)*.8*dim, own);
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

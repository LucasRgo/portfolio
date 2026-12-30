const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/build-CExqOF_I.js","assets/photo-BvHYXtI2.js","assets/preload-helper-HAdMZFT3.js","assets/vendor-r7TVciU2.js","assets/useLocale-sh-Qwq5O.js","assets/LocaleContext-B8wvnnDI.js","assets/gl-ByXa00LB.js","assets/gravity-CZ7G0nmu.js"])))=>i.map(i=>d[i]);
import{_ as ue}from"./preload-helper-HAdMZFT3.js";import{r as E,j as he}from"./vendor-r7TVciU2.js";import{a as ge}from"./useLocale-sh-Qwq5O.js";import{a as xe,b as ve,c as we,l as F}from"./gl-ByXa00LB.js";import{W as G,F as U,g as ye}from"./gravity-CZ7G0nmu.js";const P=7,[Ie,$e,j,He,Ce,Ge,Ue]=[0,1,2,3,4,5,6],D=[.1,1,.2],Y=[.78,1,.82],Ye=[.02,.42,.2],ee=.72,ae=e=>Math.sin(e*.14)*.16,R=[{radius:1.78,angle:5.49,size:.14,color:Y},{radius:1.34,angle:1.95,size:.15,color:D},{radius:2.1,angle:4.71,size:.14,color:[.65,1,.25]},{radius:1.67,angle:.79,size:.17,color:D},{radius:1.24,angle:.01,size:.15,color:[.1,.95,.7]},{radius:1.43,angle:3.11,size:.16,color:Y},{radius:1.87,angle:2.23,size:.16,color:D},{radius:1.68,angle:1.46,size:.14,color:[.1,.95,.7]},{radius:.95,angle:3.58,size:.14,color:[.65,1,.25]},{radius:2.2,angle:3.95,size:.14,color:D}],be={radius:0,angle:0,size:.31},ze=R.map(e=>[Math.cos(e.angle)*e.radius,0,Math.sin(e.angle)*e.radius]),te=[{share:1,sharp:1,glow:1},{share:.7,sharp:.85,glow:1.12},{share:.48,sharp:.7,glow:1.28},{share:.3,sharp:.55,glow:1.5}],Ee=1/42,Ae=40;function Re(e){const a=e.getExtension("WEBGL_debug_renderer_info");return/swiftshader|llvmpipe|softpipe|software|basic render/i.test(String(e.getParameter(a?a.UNMASKED_RENDERER_WEBGL:e.RENDERER)))}const V=te.length-1;function X(e=t=>{document.documentElement.dataset.power=String(t)},a=!1){let t=a?V:0,n=a;a&&e(t);let c=0,i=0,r=0;const u=l=>{t=l,e(t),c=-12,i=0};return{step(l,p=!1){if(n||p||!l||(c++,c<=0)||(i+=l,c<Ae))return t;const s=i/c;return s<=Ee?(c=i=0,t):(t||(r=s),t<V?u(t+1):(n=!0,s>r*.85&&u(0)),t)}}}const k=R.length,Se=`#version 300 es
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
uniform float heat[${k}]; uniform vec3 orb[${k}]; uniform float core; // planetas: reação (-1 some) e centro
uniform vec4 goal; // para onde a janela vai na troca de projeto: lugar, escala e proporção
uniform vec3 place[7]; // deslocamento na tela e escala de cada forma
uniform vec4 hand, box, wave[${G}]; uniform vec3 pull; // ponteiro e rastro; botão; ondas; lente, carga e moldura (gravity.ts)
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
  for (int i = 0; i < ${G}; i++) {
    float age = wave[i].z, force = wave[i].w;
    if (age >= ${U.toFixed(2)}) continue;
    vec2 c = s - wave[i].xy; float m = max(length(c), .001);
    // A frente da onda corre e perde força; atrás dela fica um tremor curto.
    float front = (.2 + 1.1*force)*(1. - exp(-age*1.5)), gone = smoothstep(${U.toFixed(2)}, .5, age);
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
    if (tag == ${2*k+1}) { // no centro, o mesmo buraco negro da cena dos guardrails; no mapa ele some
      p = hole(p, light);
      light *= (1. + .7*lit)*clamp(1. + core, 0., 1.);
      return p*(aspect < 1. ? .42 : .34)*(1. + .12*lit);
    }
    if (tag > ${k}) { float hot = heat[tag - ${k+1}]; light = hot < 0. ? max(1. + hot, 0.) : 1. + 3.2*hot; }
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
}`,_e=`#version 300 es
precision mediump float;
uniform sampler2D atlas;
in vec3 tint; flat in float glyph; out vec4 color;
void main() {
  float a;
  if (glyph >= 0.) a = texture(atlas, vec2((gl_PointCoord.x + glyph)/16., gl_PointCoord.y)).r;
  else { float d = length(gl_PointCoord - .5)*2.; a = exp(-d*d*9.) + .1*max(0., 1. - d); }
  color = vec4(tint*a, 1.);
}`,J="01<>/_{}$#;=+*()",Le=[0,0,0,0],Q=R.map(()=>0),Te=ze.flat();function K(e){const a=document.createElement("canvas");a.width=64*J.length,a.height=64;const t=a.getContext("2d");t&&(t.fillRect(0,0,a.width,a.height),t.fillStyle="#fff",t.font="700 58px 'JetBrains Mono Variable', monospace",t.textAlign="center",t.textBaseline="middle",[...J].forEach((n,c)=>t.fillText(n,c*64+32,34)),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,a),e.generateMipmap(e.TEXTURE_2D))}const Z=new Map;function ke(e,a,t){const n=Z.get(e);if((n==null?void 0:n.length)===P+1){const p=s=>s.form===void 0?-1:a.indexOf(s.form);return t({awake:!0}),[...n].sort((s,g)=>p(s)-p(g)).forEach(t),()=>{}}const c=[];Z.set(e,c);const i=p=>{p.awake||c.push(p),t(p)};let r=!0;const u=async()=>{i({awake:!0});const{build:p}=await ue(async()=>{const{build:s}=await import("./build-CExqOF_I.js");return{build:s}},__vite__mapDeps([0,1,2,3,4,5,6,7]));i({seed:Float32Array.from({length:e},()=>Math.random())});for(const s of a){if(!r)return;i({form:s,...p(s,e)}),await new Promise(g=>setTimeout(g,30))}};let l;try{l=new Worker(new URL("/assets/forms.worker-CRXEp8fj.js",import.meta.url),{type:"module"}),l.onmessage=p=>r&&i(p.data),l.onerror=()=>{l==null||l.terminate(),r&&u()},l.postMessage({count:e,order:a})}catch{u()}return()=>{r=!1,l==null||l.terminate()}}function Ve({pose:e}){const a=E.useRef(null),t=E.useRef(e),n=ge(),[c,i]=E.useState(0);return E.useEffect(()=>{t.current=e},[e]),E.useEffect(()=>{const r=a.current;let u=null;const l={x:0,y:0,tx:0,ty:0},p=m=>{m.pointerType!=="mouse"||n||(l.tx=m.clientX/window.innerWidth*2-1,l.ty=m.clientY/window.innerHeight*2-1)};window.addEventListener("pointermove",p);const s=n?null:ye();let g=!0,x=!1;const S=m=>{m.preventDefault(),x=!0},_=()=>i(m=>m+1);r==null||r.addEventListener("webglcontextlost",S),r==null||r.addEventListener("webglcontextrestored",_);const A=window.innerWidth<768?34e3:9e4,L=[],v=new Set;let B=!1,T,f=null,I=X();const $=m=>{const h=L.shift();if(!h)return;const w=(y,d,o,O,M)=>{m.bindBuffer(m.ARRAY_BUFFER,m.createBuffer()),m.bufferData(m.ARRAY_BUFFER,d,m.STATIC_DRAW),m.enableVertexAttribArray(y),m.vertexAttribPointer(y,o,O,M,0,0)};h.seed&&(w(P*2,h.seed,1,m.FLOAT,!1),B=!0),h.form!==void 0&&(w(h.form,h.place,4,m.FLOAT,!1),w(h.form+P,h.color,4,m.UNSIGNED_BYTE,!0),v.add(h.form))},ne=xe((m,h)=>{var C;const w=window.innerWidth,y=window.innerHeight,d=t.current({width:w,height:y,time:n?0:m,delta:h});if(s==null||s.step(h,w,y),!r||x)return;if(!T){const b=[...new Set([d.from,d.to,...Array.from({length:P},(z,N)=>N)])];T=ke(A,b,z=>z.awake?u=ve(r,Se,_e):L.push(z))}if(!u)return;const{gl:o}=u;if(!f){if(f=u.poll(),!f)return;Re(o)&&(I=X(void 0,!0)),o.bindTexture(o.TEXTURE_2D,o.createTexture()),K(o),(C=document.fonts)==null||C.load("700 58px 'JetBrains Mono Variable'").then(()=>g&&!x&&K(o)),o.enable(o.BLEND),o.blendFunc(o.ONE,o.ONE),o.clearColor(.022,.034,.027,1)}if($(o),v.size<2)for(let b=0;b<2;b++)$(o);const O=v.has(d.from)?d.from:d.to,M=v.has(d.to)?d.to:d.from;if(!B||!v.has(O)||!v.has(M))return;r.style.opacity="1";const ie=w<768,{share:se,sharp:le,glow:ce}=te[I.step(h,L.length>0||v.size<P)],H=Math.min(window.devicePixelRatio||1,ie?2:1.5)*le,q=Math.round(w*H),W=Math.round(y*H);if((r.width!==q||r.height!==W)&&(r.width=q,r.height=W,o.viewport(0,0,q,W)),l.x+=(l.tx-l.x)*.05,l.y+=(l.ty-l.y)*.05,o.uniform1i(f("from"),O),o.uniform1i(f("to"),M),o.uniform1f(f("blend"),d.blend),o.uniform1f(f("pane"),d.pane??1),o.uniform4f(f("goal"),...d.goal??Le),o.uniform1f(f("travel"),d.travel??0),o.uniform1f(f("time"),n?0:m),o.uniform1f(f("lean"),ae(n?0:m)),o.uniform1f(f("tilt"),d.tilt??ee),o.uniform1f(f("sway"),d.sway??1),o.uniform1fv(f("heat"),d.heat?Q.map((b,z)=>d.heat[z]??-1):Q),o.uniform1f(f("core"),d.heat?d.heat[R.length]??0:0),o.uniform3fv(f("orb"),Te),o.uniform1f(f("aspect"),w/y),o.uniform1f(f("px"),W/900),o.uniform1f(f("dense"),.88*(d.light??1)*ce),o.uniform2f(f("mouse"),l.x,l.y),o.uniform3fv(f("place"),d.place),s){const{hand:b,tail:z,lens:N,charge:fe,box:me,snug:de,waves:pe}=s.now;o.uniform4f(f("hand"),...b,...z),o.uniform3f(f("pull"),N,fe,de),o.uniform4f(f("box"),...me),o.uniform4fv(f("wave"),pe)}o.clear(o.COLOR_BUFFER_BIT),o.drawArrays(o.POINTS,0,Math.round(A*se))});return()=>{g=!1,ne(),T==null||T(),window.removeEventListener("pointermove",p),s==null||s.stop(),r==null||r.removeEventListener("webglcontextlost",S),r==null||r.removeEventListener("webglcontextrestored",_)}},[n,c]),he.jsx("canvas",{ref:a,"aria-hidden":"true",className:"es-sky"})}const oe=[.42,.04,1,.42,0,1,.37,0,.84,.34,.02,.98,0,0,1,.6,0,1.06,0,0,1],Pe=[0,.5,.4,0,.36,.56,-.05,.58,.33,0,.66,.3,0,0,1,0,.6,.31,0,0,1],Oe=oe.map((e,a)=>a===6?.3:a===8?.68:e),re=[0,.6,.28,0,.36,.56,-.05,.7,.26,0,.77,.19,0,0,1,0,.78,.2,0,0,1],Me=re.map((e,a)=>a===6?-.25:a===7?.76:a===8?.2:a===10?.82:a===11?.14:e),We=[.5,0,.9,0,.36,.56,-.58,0,.72,-.6,0,.62,0,0,1,.5,.3,.7,0,0,1],Xe=(e,a)=>[...e<900&&a<500&&e>a?We:e/a<.9||e<900?a<620?Me:a<760?re:Pe:e<1200?Oe:oe];function Je({width:e,height:a},t,n){const[c,i,r]=[t[n*3],t[n*3+1],t[n*3+2]];return{x:e*(.5+c/2),y:a*(.5-i/2),side:Math.max(48,Math.min(a,e*1.2)*r*.17)}}function Qe({width:e,height:a}){const t=e>900?84:62,n=e>900?28:14;return{x:e-n-t/2,y:a-n-t/2,side:t}}const Ke=(e,a,t)=>({x:F(e.x,a.x,t),y:F(e.y,a.y,t),side:F(e.side,a.side,t)});function Ze(e,a,t=1){e&&(e.style.opacity=String(t),e.style.width=`${a.side}px`,e.style.transform=`translate(${a.x-a.side/2}px, ${a.y-a.side/2}px)`)}function ea(e,{width:a,height:t,time:n},c,i,r=ee){const[u,l,p]=[c[j*3],c[j*3+1],c[j*3+2]];e.forEach((s,g)=>{const x=R[g]??(g===R.length?be:void 0);if(!s||!x||(s.style.opacity=String(we(i)),s.style.visibility=i>.02?"visible":"hidden",i<=.02))return;const S=x.angle-ae(n),_=Math.sin(S)*x.radius,A=p*2.35/(4.4-_*Math.cos(r)*p),L=Math.cos(S)*x.radius*A+u*(a/t),v=-_*Math.sin(r)*A+l;s.style.setProperty("--r",`${(x.size*A*t/2).toFixed(1)}px`),s.style.transform=`translate(${L*t/2+a/2}px, ${t/2-v*t/2}px)`})}function aa(e,a,t,n){let c=n,i=1/0;return e.forEach((r,u)=>{if(!r||r.style.visibility==="hidden")return;const{e:l,f:p}=new DOMMatrix(getComputedStyle(r).transform),s=Math.hypot(l-a,p-t)-parseFloat(r.style.getPropertyValue("--r"));s<i&&([i,c]=[s,u])}),c}function ta(e,a,t,n){const c=Math.min(n,.033);for(let i=0;i<e.length;i++)a[i]=a[i]+((t(i)-e[i])*190-a[i]*13)*c,e[i]=e[i]+a[i]*c}function oa(e,a){const t=[];return De(t,0,e,a),[t[0],t[1],t[2],e.width/e.height]}function De(e,a,t,{width:n,height:c}){e[a*3]=(t.left+t.width/2)/n*2-1,e[a*3+1]=1-(t.top+t.height/2)/c*2,e[a*3+2]=t.height/c/.8}function ra(){const[e,a]=E.useState(!1),t=E.useCallback(n=>{/^((neo|fast)fetch|cat mission)\b/.test(n)&&a(!0)},[]);return{revealed:e,onCommand:t}}export{Ye as D,Ge as E,Ce as F,Ie as G,He as H,$e as P,j as S,ee as T,Ue as W,De as a,ea as b,be as c,Je as d,Ze as e,ta as f,oa as g,Ve as h,Xe as i,Ke as j,Y as k,D as l,ze as m,aa as n,R as p,Qe as s,ra as u};

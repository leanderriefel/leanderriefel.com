#version 300 es
precision highp float;
in vec2 uv;
uniform float time;
uniform bool portrait;
uniform int current;
uniform int previous;
uniform float blend;
out vec4 color;

// Smooth, luminous bands. Distances are measured in fractions of the frame.
float bell(float x) { return exp(-x*x); }
float band(float distance, float width) { return bell(distance / width); }
float spot(vec2 p, vec2 center, vec2 radius) {
  vec2 d = (p-center)/radius;
  return exp(-dot(d,d));
}

vec3 ember(vec2 p) {
  float x=p.x, y=p.y;
  float arch = length((p-vec2(.55,.34))/vec2(.48,.37))-1.;
  float red = band(arch,.19)*spot(p,vec2(.16,.08),vec2(.48,.35));
  float beam = band(y-.58+.17*x*x, .16-.11*x)*band(x-.84,.46);
  float flare = band(x-.25+.68*(y-.8)*(y-.8),.12)*band(y-.85,.35);
  float haze = spot(p,vec2(.2,.6),vec2(.23,.27));
  vec3 rgb = vec3(.034,.009,.014) + vec3(.74,.04,.05)*red;
  rgb += vec3(1.,.11,.09)*(beam+flare) + vec3(.46,.036,.008)*haze;
  return rgb + vec3(.2,.68,.55)*smoothstep(.42,.99,flare)
             + vec3(.08,.46,.42)*beam*beam;
}

vec3 sunset(vec2 p) {
  float x=p.x, y=p.y;
  float left = band(y-.42+.64*x-.30*x*x,.172-.13*x)*band(x,.38);
  float right = band(y-.34-.37*x*x,.20-.08*x)*band(x-.94,.40);
  float light = left + right + .12*spot(p,vec2(.48,.32),vec2(.5,.3));
  vec3 rgb = mix(vec3(.021,.008,.055),vec3(.23,.035,.35),smoothstep(0.,.27,light));
  rgb = mix(rgb,vec3(.89,.115,.39),smoothstep(.22,.57,light));
  rgb = mix(rgb,vec3(1.,.54,.15),smoothstep(.50,.81,light));
  return mix(rgb,vec3(1.,.956,.78),smoothstep(.70,1.02,light));
}

vec3 ultraviolet(vec2 p) {
  float x=p.x, y=p.y;
  float arc = length((p-vec2(.64,.54))/vec2(.60,.48))-1.;
  float rim = band(arc,.14)*band(y-.18,.38);
  float streak = band(y-.37-.50*x*x,.055-.033*x)*band(x-.83,.37);
  float flare = band(x-.065-.63*(y-.53),.14)*band(y-.59,.33);
  float violet = spot(p,vec2(.18,.37),vec2(.25,.28));
  vec3 rgb = vec3(.022,.007,.063) + vec3(.29,.048,.53)*rim
           + vec3(.65,.12,.87)*streak + vec3(.36,.03,.77)*violet;
  return rgb + vec3(.55,.14,1.)*flare + vec3(.38,.55,.09)*flare*flare;
}

vec3 cobalt(vec2 p) {
  float x=p.x, y=p.y;
  float rise = band(y-.62+.69*x*x,.18-.15*x)*band(x-.55,.42);
  float fall = band(y-.61-.29*x-.24*x*x,.08+.04*x)*band(x-.61,.5);
  float blue = rise+fall;
  vec3 rgb = vec3(.004,.012,.05) + vec3(.0,.16,1.05)*blue;
  rgb += vec3(.015,.07,.45)*spot(p,vec2(.03,.07),vec2(.16,.12));
  return rgb + vec3(.31,.44,.55)*rise*rise + vec3(.73,.76,.58)*fall*fall*fall;
}

vec3 ice(vec2 p) {
  float x=p.x, y=p.y;
  float arc = band(y-.28-1.22*(x-.5)*(x-.5),.087-.04*x);
  float lower = band(y-.46-.88*(x-.24)*(x-.24),.135-.115*x);
  float crest = arc*band(x-.84,.29);
  float cyan = lower*band(x-.18,.61) + .58*band(y-.25+.42*x,.067)*band(x,.29);
  return vec3(.006,.03,.044) + vec3(.07,.53,.66)*cyan
         + vec3(.05,.29,.45)*arc + vec3(.7,.82,.86)*crest*crest;
}

vec3 field(int index, vec2 p) {
  if(index == 0) return ember(p);
  if(index == 1) return sunset(p);
  if(index == 2) return ultraviolet(p);
  if(index == 3) return cobalt(p);
  return ice(p);
}

float noiseAt(vec2 cell) {
  vec3 p = fract(cell.xyx * .1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}

void main() {
  vec2 p = portrait ? vec2(1.-uv.y,1.-uv.x) : vec2(uv.x,1.-uv.y);
  float t = time*.17;
  p += vec2(.065*sin(t)*cos(p.y*4.+t*.37),
            .074*sin(t*.83)*sin(p.x*5.-t*.56)+.035*sin(t*.57));
  vec3 rgb = min(vec3(1.),field(current,p));
  if (blend < 1.) rgb = mix(min(vec3(1.),field(previous,p)),rgb,blend);

  vec2 cell = floor(gl_FragCoord.xy);
  float grain = noiseAt(cell+17.) + noiseAt(cell+251.) - 1.;
  float luma = dot(rgb,vec3(.2126,.7152,.0722));
  color = vec4(rgb + grain*(.05+.14*sqrt(luma)),1.);
}

struct Params {
  time: f32,
  current: i32,
  previous: i32,
  blend: f32,
  portrait: i32,
}
@group(0) @binding(0) var<uniform> params: Params;

// Smooth, luminous bands. Distances are measured in fractions of the frame.
fn bell(x: f32) -> f32 { return exp(-x*x); }
fn band(distance: f32, width: f32) -> f32 { return bell(distance / width); }
fn spot(p: vec2f, center: vec2f, radius: vec2f) -> f32 {
  let d = (p-center)/radius;
  return exp(-dot(d,d));
}

fn ember(p: vec2f) -> vec3f {
  let x = p.x;
  let y = p.y;
  let arch = length((p-vec2f(.55,.34))/vec2f(.48,.37))-1.;
  let red = band(arch,.19)*spot(p,vec2f(.16,.08),vec2f(.48,.35));
  let beam = band(y-.58+.17*x*x, .16-.11*x)*band(x-.84,.46);
  let flare = band(x-.25+.68*(y-.8)*(y-.8),.12)*band(y-.85,.35);
  let haze = spot(p,vec2f(.2,.6),vec2f(.23,.27));
  var rgb = vec3f(.034,.009,.014) + vec3f(.74,.04,.05)*red;
  rgb += vec3f(1.,.11,.09)*(beam+flare) + vec3f(.46,.036,.008)*haze;
  return rgb + vec3f(.2,.68,.55)*smoothstep(.42,.99,flare)
             + vec3f(.08,.46,.42)*beam*beam;
}

fn sunset(p: vec2f) -> vec3f {
  let x = p.x;
  let y = p.y;
  let left = band(y-.42+.64*x-.30*x*x,.172-.13*x)*band(x,.38);
  let right = band(y-.34-.37*x*x,.20-.08*x)*band(x-.94,.40);
  let light = left + right + .12*spot(p,vec2f(.48,.32),vec2f(.5,.3));
  var rgb = mix(vec3f(.021,.008,.055),vec3f(.23,.035,.35),smoothstep(0.,.27,light));
  rgb = mix(rgb,vec3f(.89,.115,.39),smoothstep(.22,.57,light));
  rgb = mix(rgb,vec3f(1.,.54,.15),smoothstep(.50,.81,light));
  return mix(rgb,vec3f(1.,.956,.78),smoothstep(.70,1.02,light));
}

fn ultraviolet(p: vec2f) -> vec3f {
  let x = p.x;
  let y = p.y;
  let arc = length((p-vec2f(.64,.54))/vec2f(.60,.48))-1.;
  let rim = band(arc,.14)*band(y-.18,.38);
  let streak = band(y-.37-.50*x*x,.055-.033*x)*band(x-.83,.37);
  let flare = band(x-.065-.63*(y-.53),.14)*band(y-.59,.33);
  let violet = spot(p,vec2f(.18,.37),vec2f(.25,.28));
  var rgb = vec3f(.022,.007,.063) + vec3f(.29,.048,.53)*rim
           + vec3f(.65,.12,.87)*streak + vec3f(.36,.03,.77)*violet;
  return rgb + vec3f(.55,.14,1.)*flare + vec3f(.38,.55,.09)*flare*flare;
}

fn cobalt(p: vec2f) -> vec3f {
  let x = p.x;
  let y = p.y;
  let rise = band(y-.62+.69*x*x,.18-.15*x)*band(x-.55,.42);
  let fall = band(y-.61-.29*x-.24*x*x,.08+.04*x)*band(x-.61,.5);
  let blue = rise+fall;
  var rgb = vec3f(.004,.012,.05) + vec3f(.0,.16,1.05)*blue;
  rgb += vec3f(.015,.07,.45)*spot(p,vec2f(.03,.07),vec2f(.16,.12));
  return rgb + vec3f(.31,.44,.55)*rise*rise + vec3f(.73,.76,.58)*fall*fall*fall;
}

fn ice(p: vec2f) -> vec3f {
  let x = p.x;
  let y = p.y;
  let arc = band(y-.28-1.22*(x-.5)*(x-.5),.087-.04*x);
  let lower = band(y-.46-.88*(x-.24)*(x-.24),.135-.115*x);
  let crest = arc*band(x-.84,.29);
  let cyan = lower*band(x-.18,.61) + .58*band(y-.25+.42*x,.067)*band(x,.29);
  return vec3f(.006,.03,.044) + vec3f(.07,.53,.66)*cyan
         + vec3f(.05,.29,.45)*arc + vec3f(.7,.82,.86)*crest*crest;
}

fn field(index: i32, p: vec2f) -> vec3f {
  if index == 0 { return ember(p); }
  if index == 1 { return sunset(p); }
  if index == 2 { return ultraviolet(p); }
  if index == 3 { return cobalt(p); }
  return ice(p);
}

fn noiseAt(cell: vec2f) -> f32 {
  var p = fract(cell.xyx * .1031);
  p += vec3f(dot(p, p.yzx + vec3f(33.33)));
  return fract((p.x + p.y) * p.z);
}

@fragment fn fs_main(@location(0) uv: vec2f, @builtin(position) pos: vec4f) -> @location(0) vec4f {
  var p = select(uv, vec2f(uv.y, 1.-uv.x), params.portrait != 0);
  let t = params.time*.17;
  p += vec2f(.065*sin(t)*cos(p.y*4.+t*.37),
             .074*sin(t*.83)*sin(p.x*5.-t*.56)+.035*sin(t*.57));
  var rgb = min(vec3f(1.), field(params.current,p));
  if params.blend < 1. {
    rgb = mix(min(vec3f(1.), field(params.previous,p)), rgb, params.blend);
  }

  let cell = floor(pos.xy);
  let grain = noiseAt(cell+vec2f(17.)) + noiseAt(cell+vec2f(251.)) - 1.;
  let luma = dot(rgb,vec3f(.2126,.7152,.0722));
  return vec4f(rgb + vec3f(grain*(.05+.14*sqrt(luma))),1.);
}

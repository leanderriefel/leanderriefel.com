import { createSignal, onCleanup, onMount, Show } from "solid-js"
import { Pause, Play } from "lucide-solid"

const vertex = `#version 300 es
out vec2 uv;
void main(){
  uv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(uv * 2. - 1., 0., 1.);
}`

// WebGL adaptation of quieter.email's landing shader (see quieter-LICENSE).
// shaders.quieter.email · seed 33, five ribbons, 53° ± 16°, softness .245, spacing .47, variation .45.
// Bake the studio composition into GLSL to avoid regenerating it at runtime.
const fragment = `#version 300 es
precision highp float;
in vec2 uv;
uniform float time;
uniform float aspect;
out vec4 color;

float noiseAt(vec2 cell) {
  vec3 p = fract(cell.xyx * .1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}

vec3 gradient(float x) {
  vec3 c = mix(vec3(.016,.016,.043), vec3(.071,.067,.180), min(x/.24, 1.));
  c = mix(c, vec3(.318,.286,.565), clamp((x-.24)/.22,0.,1.));
  c = mix(c, vec3(.647,.620,.910), clamp((x-.46)/.28,0.,1.));
  return mix(c, vec3(.906,.980,1.), max(0.,(x-.74)/.26));
}

float glow(vec2 p) {
  return exp(-dot(p,p));
}

// Each ribbon has its own offset, width, gain and peak along the axis.
float ribbon(vec2 p, float spread, vec4 shape, vec2 phase) {
  float center = shape.x * spread + .1365 * sin(p.x*2.3 + phase.x);
  float width = shape.y * (1. + .49*sin(p.x*1.6 + phase.y));
  float along = (p.x-shape.w)/.75;
  float across = (p.y-center)/max(width,.08);
  return min(.98, shape.z * (.18+.82*exp(-along*along)) * exp(-across*across));
}

void main() {
  float wide = smoothstep(.6,1.3,aspect);
  vec2 center = uv-.5;
  vec2 p = aspect < .85 ? vec2(center.y,-center.x)*vec2(1.8,1.6) : center*vec2(mix(1.15,1.7,wide),2.1);
  p.x = -p.x;
  float t = time * 1.6;
  vec4 phase = vec4(4.23509,2.88347,2.65129,1.9403) + t*vec4(.05,-.07,.06,-.04);
  vec2 q = p + .19*vec2(
    sin(p.y*2.1+phase.x) + .5*sin(p.x*1.7-p.y*1.1+phase.y),
    sin(p.x*1.9+phase.z) + .5*sin(p.y*1.6+p.x*1.3+phase.w)
  );
  vec2 axis = mat2(.64361,-.76535,.76535,.64361)*q;
  axis.y -= .39*sin(axis.x*1.7+phase.x);
  float spread = mix(.38,1.,smoothstep(-1.1,1.,axis.x));
  vec2 drift = t*vec2(.08,-.06);
  float a = ribbon(axis,spread,vec4(-.96583,.29757,.67051,-.58864),vec2(4.73858,2.41342)+drift);
  float b = ribbon(axis,spread,vec4(-.48483,.31016,.72296,.68977),vec2(.7461,3.79973)-drift);
  float c = ribbon(axis,spread,vec4(.01377,.1936,1.,-.83932),vec2(5.70057,5.37171)+drift);
  float d = ribbon(axis,spread,vec4(.44741,.29151,.60002,.72215),vec2(3.54775,5.11174)-drift);
  float e = ribbon(axis,spread,vec4(1.03354,.23148,.50878,-.49162),vec2(5.61559,5.44565)+drift);
  float light = 1.-(1.-a)*(1.-b)*(1.-c)*(1.-d)*(1.-e);
  light += .06*(glow((p-vec2(.5,-.1))/vec2(.9,.6))+glow((p-vec2(-.6,.3))/vec2(.7,.5)));

  float shade = glow(p/vec2(.65,.8));
  light = pow(clamp(light*(1.-.88*shade)*1.08,0.,1.),1.42);
  vec3 rgb = gradient(light);
  vec3 hue = mix(vec3(.275,.796,.851),vec3(.502,.404,.933),(b+d)/(a+b+c+d+e+.001));
  vec3 weights = vec3(.2126,.7152,.0722);
  rgb = mix(rgb, hue*dot(rgb,weights)/dot(hue,weights), .48*(1.-.7*smoothstep(.6,1.,light)));

  // Keep the film grain fixed as the light moves through it.
  vec2 cell = floor(gl_FragCoord.xy);
  float grain = noiseAt(cell+17.) + noiseAt(cell+251.) - 1.;
  float strength = .17 * pow(max(dot(rgb,weights),.002),-.49);
  color = vec4(rgb * max(0.,1.+grain*strength*(1.-.3*shade)),1.);
}`

function createRenderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, depth: false, powerPreference: "low-power" })
  if (!gl) return
  const program = gl.createProgram()
  if (!program) return
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)
    if (!shader) {
      gl.deleteProgram(program)
      return
    }
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program)
    return
  }
  gl.useProgram(program)
  const aspect = gl.getUniformLocation(program, "aspect")
  const time = gl.getUniformLocation(program, "time")
  return {
    draw(seconds: number) {
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform1f(time, seconds)
      gl.uniform1f(aspect, canvas.width / canvas.height)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    dispose() {
      gl.deleteProgram(program)
    },
  }
}

export function Atmosphere() {
  let canvas!: HTMLCanvasElement
  const [active, setActive] = createSignal(false)
  const [paused, setPaused] = createSignal(false)
  let sync = () => {}
  onMount(() => {
    const motion = matchMedia("(prefers-reduced-motion: no-preference)")
    let renderer: ReturnType<typeof createRenderer>
    let visible = false,
      lost = false,
      frame = 0,
      last = 0,
      seconds = 0
    function tick(now: number) {
      if (now - last >= 1000 / (canvas.width < 761 ? 15 : 24)) {
        seconds += Math.min(now - last, 250) / 1000
        last = now
        renderer?.draw(seconds)
      }
      frame = requestAnimationFrame(tick)
    }
    sync = () => {
      cancelAnimationFrame(frame)
      if (!motion.matches || lost) {
        setActive(false)
        return
      }
      if (!visible || document.hidden) return
      renderer ??= createRenderer(canvas)
      if (!renderer) return
      const scale = Math.min(1, Math.sqrt(1400000 / (canvas.clientWidth * canvas.clientHeight)))
      canvas.width = Math.round(canvas.clientWidth * scale)
      canvas.height = Math.round(canvas.clientHeight * scale)
      renderer.draw(seconds)
      setActive(true)
      last = performance.now()
      if (!paused()) frame = requestAnimationFrame(tick)
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    observer.observe(canvas)
    const resize = new ResizeObserver(sync)
    resize.observe(canvas)
    const lose = (event: Event) => {
      event.preventDefault()
      lost = true
      renderer = undefined
      sync()
    }
    const restore = () => {
      lost = false
      sync()
    }
    canvas.addEventListener("webglcontextlost", lose)
    canvas.addEventListener("webglcontextrestored", restore)
    motion.addEventListener("change", sync)
    document.addEventListener("visibilitychange", sync)
    onCleanup(() => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      resize.disconnect()
      motion.removeEventListener("change", sync)
      document.removeEventListener("visibilitychange", sync)
      canvas.removeEventListener("webglcontextlost", lose)
      canvas.removeEventListener("webglcontextrestored", restore)
      renderer?.dispose()
    })
  })
  return (
    <>
      <div class="atmosphere" aria-hidden="true">
        <canvas
          ref={(element) => {
            canvas = element
          }}
          style={{ opacity: active() ? 1 : 0 }}
        />
      </div>
      <Show when={active()}>
        <button
          class="motion"
          aria-label={paused() ? "Play background" : "Pause background"}
          onClick={() => {
            setPaused(!paused())
            sync()
          }}
        >
          {paused() ? <Play /> : <Pause />}
        </button>
      </Show>
    </>
  )
}

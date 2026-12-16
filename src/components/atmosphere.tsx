import { createSignal, onCleanup, onMount, Show } from "solid-js"
import { Pause, Play } from "lucide-solid"

const vertex = `#version 300 es
out vec2 uv;
void main(){
  uv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(uv * 2. - 1., 0., 1.);
}`

// Asymmetric falloff gives each fold a lit face and a narrow shadow edge.
const fragment = `#version 300 es
precision highp float;
in vec2 uv;
uniform float time;
out vec4 color;

float fold(float d, float width) {
  return exp(-abs(d) * (d > 0. ? 1. : 6.) / width);
}

void main(){
  float x = uv.x, y = uv.y;
  float t = time * .095;
  float a = x - .72 + .04 * sin(t);
  float ridge = .44 + 1.15*a + .13*sin(8.*a+t*.7) + .035*cos(12.*x+t);
  float d = y - ridge;
  float glow = exp(-10.*d*d);
  float light = .19*glow + .62*fold(d,.14);
  light += .34*fold(d-.085-.09*sin(8.*x+t),.18);
  light += .46*fold(d+.24+.19*cos(x*8.-t*.8),.085);
  light += .24*fold(d+.31+.21*cos(x*8.-t*.8),.12);
  light += .22*fold(d-.38+.28*cos(x*6.+t*.4),.16);
  light *= smoothstep(.27,.83,x) * (.77+.23*cos(10.*x+3.*y+t));
  vec3 blue = vec3(.32,.54,.88);
  vec3 rgb = vec3(.019,.023,.035) + light*mix(blue,vec3(.94,.98,1.),smoothstep(.2,1.1,light));
  float grain = fract(52.9829189 * fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
  color = vec4(rgb+grain*(.017+.19*sqrt(light)),1.);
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
  const time = gl.getUniformLocation(program, "time")
  return {
    draw(seconds: number) {
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform1f(time, seconds)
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
    const motion = matchMedia("(min-width: 761px) and (prefers-reduced-motion: no-preference)")
    let renderer: ReturnType<typeof createRenderer>
    let visible = false,
      lost = false,
      frame = 0,
      last = 0,
      seconds = 0
    function tick(now: number) {
      if (now - last >= 1000 / 24) {
        seconds += Math.min(now - last, 100) / 1000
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

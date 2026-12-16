import { createSignal, onCleanup, onMount, Show } from "solid-js"
import { ChevronRight, Pause, Play } from "lucide-solid"

import fragment from "./atmosphere.frag?raw"

const vertex = `#version 300 es
out vec2 uv;
void main(){
  uv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(uv * 2. - 1., 0., 1.);
}`

// Order matches field() in the shader. Still frames also work without WebGL.
const presets = ["Ember", "Sunset", "Ultraviolet", "Cobalt", "Ice"]
const cycleSeconds = 28
const fadeSeconds = 2.5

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
  const portrait = gl.getUniformLocation(program, "portrait")
  const current = gl.getUniformLocation(program, "current")
  const previous = gl.getUniformLocation(program, "previous")
  const blend = gl.getUniformLocation(program, "blend")
  const time = gl.getUniformLocation(program, "time")
  return {
    draw(seconds: number, index: number, from: number, progress: number) {
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform1f(time, seconds)
      gl.uniform1i(portrait, canvas.width / canvas.height < 0.85 ? 1 : 0)
      gl.uniform1i(current, index)
      gl.uniform1i(previous, from)
      gl.uniform1f(blend, progress * progress * (3 - 2 * progress))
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
  const [index, setIndex] = createSignal(0)
  const [fallback, setFallback] = createSignal(false)
  let sync = () => {}
  let next = () => {}
  onMount(() => {
    setIndex(Math.floor(Math.random() * presets.length))
    const motion = matchMedia("(prefers-reduced-motion: no-preference)")
    let renderer: ReturnType<typeof createRenderer>
    let visible = false,
      lost = false,
      frame = 0,
      last = 0,
      seconds = 0
    let from = index(),
      changedAt = 0,
      fade = 0
    function advance(duration: number) {
      from = index()
      changedAt = seconds
      fade = duration
      setIndex((from + 1) % presets.length)
    }
    function draw() {
      const elapsed = seconds - changedAt
      renderer?.draw(seconds, index(), from, fade ? Math.min(1, elapsed / fade) : 1)
    }
    next = () => {
      advance(active() && !paused() ? 0.55 : 0)
      if (active()) draw()
    }
    function tick(now: number) {
      if (now - last >= 1000 / (canvas.width < 761 ? 15 : 24)) {
        seconds += Math.min(now - last, 250) / 1000
        last = now
        if (seconds - changedAt >= cycleSeconds) advance(fadeSeconds)
        draw()
      }
      frame = requestAnimationFrame(tick)
    }
    sync = () => {
      cancelAnimationFrame(frame)
      if (!motion.matches || lost) {
        setFallback(true)
        setActive(false)
        return
      }
      if (!visible || document.hidden) return
      renderer ??= createRenderer(canvas)
      if (!renderer) {
        setFallback(true)
        return
      }
      const scale = Math.min(1, Math.sqrt(1400000 / (canvas.clientWidth * canvas.clientHeight)))
      const width = Math.round(canvas.clientWidth * scale)
      const height = Math.round(canvas.clientHeight * scale)
      if (canvas.width !== width) canvas.width = width
      if (canvas.height !== height) canvas.height = height
      draw()
      setFallback(false)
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
        <Show when={fallback()}>
          <img alt="" src={`/atmosphere/${presets[index()].toLowerCase()}.webp`} />
        </Show>
        <canvas
          ref={(element) => {
            canvas = element
          }}
          style={{ opacity: active() ? 1 : 0 }}
        />
      </div>
      <div class="background-controls">
        <button
          class="next-background"
          aria-label={`Next background, currently ${presets[index()]}`}
          onClick={() => next()}
        >
          {presets[index()]} <ChevronRight />
        </button>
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
      </div>
    </>
  )
}

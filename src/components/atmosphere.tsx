import { createSignal, onCleanup, onMount, Show } from "solid-js"
import { ChevronRight, Pause, Play } from "lucide-solid"

import type { createRenderer } from "./atmosphere-renderer"

// Order matches field() in the shader.
const presets = ["Ember", "Sunset", "Ultraviolet", "Cobalt", "Ice"]
const cycleSeconds = 28
const fadeSeconds = 2.5

export function Atmosphere() {
  let canvas!: HTMLCanvasElement
  const [active, setActive] = createSignal(false)
  const [paused, setPaused] = createSignal(false)
  const [index, setIndex] = createSignal(0)
  const [animate, setAnimate] = createSignal(false)
  let sync = () => {}
  let next = () => {}
  onMount(() => {
    setIndex(Math.floor(Math.random() * presets.length))
    const motion = matchMedia("(prefers-reduced-motion: no-preference)")
    let renderer: Awaited<ReturnType<typeof createRenderer>> | undefined
    let disposed = false
    let started = false
    let visible = false,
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
      advance(animate() && !paused() ? 0.55 : 0)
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
    function stop() {
      cancelAnimationFrame(frame)
      renderer?.dispose()
      renderer = undefined
      setActive(false)
    }
    async function start() {
      if (!navigator.gpu) return
      try {
        const { createRenderer } = await import("./atmosphere-renderer")
        if (disposed) return
        const ready = await createRenderer(canvas)
        if (disposed) return ready.dispose()
        renderer = ready
        void ready.lost.then(() => {
          if (!disposed && renderer === ready) stop()
        })
        sync()
      } catch (error) {
        if (disposed) return
        console.warn("Background animation unavailable", error)
        stop()
      }
    }
    sync = () => {
      cancelAnimationFrame(frame)
      setAnimate(motion.matches)
      if (!motion.matches) fade = 0
      if (!visible || document.hidden) return
      if (!renderer) {
        if (!started) {
          started = true
          void start()
        }
        return
      }
      const scale = Math.min(1, Math.sqrt(1400000 / (canvas.clientWidth * canvas.clientHeight)))
      const width = Math.round(canvas.clientWidth * scale)
      const height = Math.round(canvas.clientHeight * scale)
      renderer.resize(width, height)
      draw()
      setActive(true)
      last = performance.now()
      if (animate() && !paused()) frame = requestAnimationFrame(tick)
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      sync()
    })
    observer.observe(canvas)
    const resize = new ResizeObserver(sync)
    resize.observe(canvas)
    motion.addEventListener("change", sync)
    document.addEventListener("visibilitychange", sync)
    onCleanup(() => {
      disposed = true
      cancelAnimationFrame(frame)
      observer.disconnect()
      resize.disconnect()
      motion.removeEventListener("change", sync)
      document.removeEventListener("visibilitychange", sync)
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
        <div class="background-controls">
          <button
            class="next-background"
            aria-label={`Next background, currently ${presets[index()]}`}
            onClick={() => next()}
          >
            {presets[index()]} <ChevronRight />
          </button>
          <Show when={animate()}>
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
      </Show>
    </>
  )
}

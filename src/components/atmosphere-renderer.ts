import { effect, frame, init, surface } from "vgpu"
import shader from "./atmosphere.wgsl"

export async function createRenderer(canvas: HTMLCanvasElement) {
  const gpu = await init({ powerPreference: "low-power" })
  try {
    const target = surface(gpu, canvas, { autoResize: false, size: [1, 1], alphaMode: "opaque" })
    const background = effect(gpu, shader)
    await background.compile(target)
    return {
      lost: gpu.lost,
      resize(width: number, height: number) {
        if (canvas.width !== width || canvas.height !== height) target.resize([width, height])
      },
      draw(time: number, current: number, previous: number, progress: number) {
        const portrait = canvas.width / canvas.height < 0.85 ? 1 : 0
        const blend = progress * progress * (3 - 2 * progress)
        background.set({ params: { time, current, previous, blend, portrait } })
        frame(gpu, (f) => f.pass(target, background))
      },
      dispose: () => gpu.dispose(),
    }
  } catch (error) {
    gpu.dispose()
    throw error
  }
}

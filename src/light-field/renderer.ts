/// <reference types="vgpu/client" />

import { effect, frame, init, surface } from "vgpu"
import type { Effect } from "vgpu"

import shaderSource from "./light-field.wgsl"
import { composeLightField, MAX_STOPS, MAX_TINTS } from "./settings"
import type { LightFieldColors, LightFieldSection, LightFieldSettings } from "./settings"

export type LightFieldScene = {
  colors: LightFieldColors
  section: LightFieldSection
  seed: number
  settings: LightFieldSettings
}

const toRgb = (hex: string) => [1, 3, 5].map((start) => Number.parseInt(hex.slice(start, start + 2), 16) / 255)

const toOklab = (hex: string) => {
  const [r, g, b] = toRgb(hex).map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4))
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ]
}

const createParams = (
  { colors, section, seed, settings }: LightFieldScene,
  time: number,
  resolution: readonly [number, number],
  pixelRatio: number,
) => {
  const composition = composeLightField(seed, settings)
  const stops = colors.stops
    .toSorted((first, second) => first.at - second.at)
    .map(({ at, color }) => [...toOklab(color), at])
  const tints = colors.tints.map((tint) => [...toRgb(tint), 0])
  const [bendPhase, crossPhase, risePhase, rollPhase] = composition.phase
  return {
    axis: composition.axis,
    bend: settings.bend,
    brightness: settings.brightness,
    contrast: settings.contrast,
    count: settings.ribbons,
    // Keeps the hero light between the navigation and the inbox at any aspect ratio.
    focusY: section === "hero" ? [0.35, 0.53] : [0.5, 0.5],
    glow: settings.glow,
    // Grain is one device pixel, so dense screens need more of it to look the same.
    grain: settings.grain * pixelRatio,
    grainShadows: settings.grainShadows,
    mirror: composition.mirror,
    phase: [bendPhase + time * 0.05, crossPhase - time * 0.07, risePhase + time * 0.06, rollPhase - time * 0.04],
    pinch: settings.pinch,
    resolution,
    ribbonPhases: composition.ribbonPhases.map(([ripple, swell, tint, unused], index) => {
      const direction = index % 2 === 0 ? 1 : -1
      return [ripple + time * 0.08 * direction, swell - time * 0.06 * direction, tint, unused]
    }),
    ribbons: composition.ribbons,
    stopCount: stops.length,
    stops: Array.from({ length: MAX_STOPS }, (_, index) => stops[index] ?? [0, 0, 0, 1]),
    swell: settings.swell,
    textShade: settings.textShade,
    tintAmount: tints.length === 0 ? 0 : colors.tintAmount,
    tintCount: tints.length,
    tints: Array.from({ length: MAX_TINTS }, (_, index) => tints[index] ?? [0, 0, 0, 0]),
    warp: settings.warp,
  }
}

/** Follows the canvas layout unless given a fixed pixel size. */
export const createLightFieldRenderer = async (
  canvas: HTMLCanvasElement,
  scene: LightFieldScene,
  size?: readonly [number, number],
) => {
  const gpu = await init({ powerPreference: "high-performance" })
  try {
    const target = surface(gpu, canvas, {
      alphaMode: "opaque",
      clearColor: [0, 0, 0, 1],
      dpr: [1, 2],
      label: "light-field",
      size,
    })
    const pixelRatio = () => (size ? 1 : target.size[0] / Math.max(canvas.clientWidth, 1))
    const field = effect(gpu, shaderSource, {
      label: "light-field",
      set: { params: createParams(scene, 0, target.size, pixelRatio()) },
    })
    let compilation: ReturnType<Effect["compile"]> | undefined
    frame(gpu, () => {
      compilation = field.compile(target)
    })
    await compilation
    return {
      dispose: () => {
        target.dispose()
        gpu.dispose()
      },
      draw: async (nextScene: LightFieldScene, time: number) => {
        await frame(gpu, (currentFrame) => {
          // The surface updates its size at frame start, before this callback.
          field.set({ params: createParams(nextScene, time, target.size, pixelRatio()) })
          currentFrame.pass(target, field)
        }).done
      },
    }
  } catch (error) {
    gpu.dispose()
    throw error
  }
}

export type LightFieldRenderer = Awaited<ReturnType<typeof createLightFieldRenderer>>

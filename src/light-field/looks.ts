import { landingLightField } from "./settings"
import type { LightFieldColors, LightFieldSettings } from "./settings"

export type Look = {
  colors: LightFieldColors
  /** The composition picked in the shader lab. */
  seed: number
  settings: LightFieldSettings
}

const look = (
  seed: number,
  stops: readonly (readonly [at: number, color: string])[],
  tints: readonly string[],
  tintAmount: number,
  settings: Partial<LightFieldSettings>,
): Look => ({
  colors: { stops: stops.map(([at, color]) => ({ at, color })), tintAmount, tints },
  seed,
  // Keeps body text above a 4.5:1 contrast ratio wherever the light drifts.
  settings: { ...landingLightField, textShade: 0.65, ...settings },
})

/** Dark looks, which sit behind light text. */
export const darkLooks = {
  aurora: look(
    5,
    [
      [0, "#010506"],
      [0.22, "#06201e"],
      [0.46, "#12625a"],
      [0.74, "#5fd6b0"],
      [1, "#e6fff2"],
    ],
    ["#22c79a", "#3a6cf0", "#9a4fe0"],
    0.85,
    { angle: 72, bend: 0.5, ribbons: 5, spacing: 0.7, warp: 0.35, width: 0.34 },
  ),
  cobalt: look(
    5,
    [
      [0, "#01030c"],
      [0.22, "#04124a"],
      [0.45, "#0a3cf0"],
      [0.74, "#6fb0ff"],
      [1, "#fff6e6"],
    ],
    [],
    0,
    { angle: 80, bend: 0.6, swell: 0.7, width: 0.5 },
  ),
  copper: look(
    4,
    [
      [0, "#030506"],
      [0.24, "#101c20"],
      [0.48, "#4a5a58"],
      [0.76, "#d8a888"],
      [1, "#ffeede"],
    ],
    ["#ff7a2e", "#14a0a8"],
    0.95,
    { angle: 25, brightness: 1.05, ribbons: 4 },
  ),
  ember: look(
    5,
    [
      [0, "#060203"],
      [0.22, "#2a0608"],
      [0.45, "#8f1512"],
      [0.72, "#f0432a"],
      [1, "#ffc2a0"],
    ],
    ["#e0301c", "#b01238"],
    0.25,
    { angle: 38, bend: 0.4, brightness: 1.1, swell: 0.6 },
  ),
  ice: look(
    4,
    [
      [0, "#020608"],
      [0.22, "#05202a"],
      [0.46, "#0f6a80"],
      [0.74, "#6fe0e8"],
      [1, "#f0ffff"],
    ],
    ["#18b8d0", "#2a78d8"],
    0.3,
    { angle: 8, bend: 0.35, ribbons: 5, spacing: 0.45, warp: 0.3, width: 0.22 },
  ),
  silver: look(
    5,
    [
      [0, "#050505"],
      [0.25, "#141414"],
      [0.5, "#4a4a4c"],
      [0.78, "#b4b4b8"],
      [1, "#fafafa"],
    ],
    [],
    0,
    { angle: 62, grain: 0.13, pinch: 0.8, ribbons: 5, spacing: 0.6, width: 0.28 },
  ),
  spectrum: look(
    5,
    [
      [0, "#050308"],
      [0.24, "#1a1428"],
      [0.48, "#5c5078"],
      [0.76, "#c8b8d8"],
      [1, "#ffffff"],
    ],
    ["#ff4d3a", "#ffb02e", "#2ec8a0", "#3a6cff", "#b04aff"],
    1,
    { angle: 34, brightness: 1.1, pinch: 0.7, ribbons: 6, spacing: 0.5, width: 0.36 },
  ),
  sunset: look(
    4,
    [
      [0, "#07030f"],
      [0.2, "#2a0c45"],
      [0.42, "#9a1f6c"],
      [0.62, "#f2543d"],
      [0.82, "#ffa64a"],
      [1, "#fff0c0"],
    ],
    [],
    0,
    { angle: 12, brightness: 1.15, ribbons: 2, swell: 0.6, width: 0.65 },
  ),
  ultraviolet: look(
    4,
    [
      [0, "#04020c"],
      [0.22, "#1c0a4a"],
      [0.45, "#5a1fd0"],
      [0.7, "#e04ad8"],
      [1, "#ffe0f4"],
    ],
    ["#4a2cf0", "#ff3d9a"],
    0.4,
    { angle: 30, bend: 0.5, ribbons: 4, warp: 0.4 },
  ),
}

/** Light looks, which sit behind dark text. */
export const lightLooks = {
  peach: look(
    1,
    [
      [0, "#f6efe6"],
      [0.3, "#f8d3bd"],
      [0.55, "#f58f6c"],
      [0.8, "#d84a5a"],
      [1, "#6a1c50"],
    ],
    [],
    0,
    { angle: 22, brightness: 1, grain: 0.055, grainShadows: 0.2, width: 0.55 },
  ),
}

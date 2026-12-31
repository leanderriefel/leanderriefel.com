import { useEffect, useState } from "react"
import { LightField, LightFieldContext } from "./light-field/light-field"
import { darkLooks, lightLooks } from "./light-field/looks"
import type { Look } from "./light-field/looks"

const LOOK_DURATION_MS = 40_000
/** Seconds of drift a look can start at, so no two visits open on the same frame. */
const MAX_HEAD_START = 60

let layerCount = 0

const createLayer = (previous?: Look) => {
  const looks: Look[] = Object.values(document.documentElement.dataset.tone === "light" ? lightLooks : darkLooks)
  const others = looks.filter((look) => look !== previous)
  const look = others[Math.floor(Math.random() * others.length)] ?? looks[0]
  return {
    id: layerCount++,
    look,
    scene: {
      clock: { current: Math.random() * MAX_HEAD_START },
      colors: { closing: look.colors, hero: look.colors },
      seed: look.seed,
      settings: look.settings,
    },
  }
}

/** One look at a time. The next one fades in on top, then the one below is dropped. */
export const Backdrop = () => {
  const [layers, setLayers] = useState(() => [createLayer()])

  useEffect(() => {
    if (!navigator.gpu) return undefined
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)")
    const interval = setInterval(() => {
      if (document.hidden || reducedMotion.matches) return
      setLayers((current) => {
        const top = current[current.length - 1]
        return [top, createLayer(top.look)]
      })
    }, LOOK_DURATION_MS)
    return () => clearInterval(interval)
  }, [])

  return layers.map(({ id, scene }, index) => (
    <div className="layer" key={id} onTransitionEnd={() => setLayers((current) => current.slice(index))}>
      <LightFieldContext value={scene}>
        <LightField section="closing" />
      </LightFieldContext>
    </div>
  ))
}

import type { CSSProperties } from "react"

/** Position in a staggered entrance. Each step starts a little after the one before it. */
export const step = (index: number) => ({ "--step": index }) as CSSProperties

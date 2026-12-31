import { domAnimation, LazyMotion, useReducedMotion } from "motion/react"
import * as m from "motion/react-m"
import type { CSSProperties, ReactNode } from "react"

type IconLinkProps = {
  children: ReactNode
  className?: string
  href: string
  icon: ReactNode
  style?: CSSProperties
}

/** Icon plus the gap to the text. The icon takes its size from this width, so the two never overlap. */
const slot = { rest: { width: 0 }, active: { width: 24 } }

const spring = { type: "spring", visualDuration: 0.3, bounce: 0.5 } as const

/** A text link whose icon springs open on hover or keyboard focus and pushes the line apart. */
export const IconLink = ({ children, className, href, icon, style }: IconLinkProps) => {
  const transition = useReducedMotion() ? { duration: 0 } : spring
  const external = href.startsWith("http")
  return (
    <LazyMotion features={domAnimation} strict>
      <m.a
        className={className}
        href={href}
        style={style}
        target={external ? "_blank" : undefined}
        rel={external ? "noreferrer" : undefined}
        initial="rest"
        animate="rest"
        whileHover="active"
        whileFocus="active"
      >
        <m.span className="slot" variants={slot} transition={transition} aria-hidden="true">
          {icon}
        </m.span>
        {children}
      </m.a>
    </LazyMotion>
  )
}

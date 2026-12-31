import { lazy, Suspense, useSyncExternalStore } from "react"
import { IconLink } from "./icon-link"
import { GitHubIcon, MailIcon, QuieterIcon, XIcon } from "./icons"
import { Legal } from "./legal"
import { step } from "./step"

const Backdrop = lazy(() => import("./backdrop").then((module) => ({ default: module.Backdrop })))

const subscribe = () => () => {}

/** The background picks a random look, so it only renders in the browser. */
const LazyBackdrop = () => {
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  )
  return (
    hydrated && (
      <Suspense>
        <Backdrop />
      </Suspense>
    )
  )
}

export const Home = () => (
  <main className="home">
    <LazyBackdrop />
    <article>
      <h1>
        <span className="enter" style={step(0)}>
          Leander
        </span>{" "}
        <span className="enter" style={step(1)}>
          Riefel
        </span>
      </h1>
      <p className="role enter" style={step(2)}>
        Full-stack Software Developer
      </p>
      <p className="study enter" style={step(3)}>
        Currently studying Computer Science (B.Sc.) at TU Berlin in Germany.
      </p>
      <p className="building enter" style={step(4)}>
        Currently building{" "}
        <IconLink href="https://quieter.email" icon={<QuieterIcon />}>
          quieter.email
        </IconLink>
        , open source on{" "}
        <IconLink href="https://github.com/quieter-email/quieter" icon={<GitHubIcon />}>
          GitHub
        </IconLink>
        .
      </p>
      <nav aria-label="Contact and socials">
        <IconLink className="enter" style={step(5)} href="mailto:leander@quieter.email" icon={<MailIcon />}>
          leander@quieter.email
        </IconLink>
        <IconLink className="enter" style={step(6)} href="https://github.com/leanderriefel" icon={<GitHubIcon />}>
          GitHub
        </IconLink>
        <IconLink className="enter" style={step(7)} href="https://x.com/leanderriefel" icon={<XIcon />}>
          X
        </IconLink>
      </nav>
    </article>
    <Legal />
  </main>
)

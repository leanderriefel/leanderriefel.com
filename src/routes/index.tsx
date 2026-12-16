import { ArrowUpRight, Github, Mail } from "lucide-solid"
import { LegalInfo } from "~/components/legal-info"
import { Atmosphere } from "~/components/atmosphere"
import "~/home.css"

const Home = () => (
  <main class="profile">
    <script>{`document.documentElement.dataset.kbTheme = "dark";`}</script>
    <Atmosphere />
    <article>
      <img src="/leander.webp" alt="" width="80" height="80" />
      <h1>Leander Riefel</h1>
      <p class="role">Full-stack Software Developer</p>
      <p class="study">Currently studying Computer Science (B.Sc.) at TU Berlin in Germany.</p>
      <div class="stack">
        <a target="_blank" rel="noreferrer" href="https://react.dev">
          React
        </a>{" "}
        /{" "}
        <a target="_blank" rel="noreferrer" href="https://www.solidjs.com">
          Solid
        </a>
        <span />
        <a target="_blank" rel="noreferrer" href="https://kotlinlang.org">
          Kotlin
        </a>{" "}
        /{" "}
        <a target="_blank" rel="noreferrer" href="https://www.java.com">
          Java
        </a>
      </div>
      <div class="building">
        <span>Currently building</span>
        <a target="_blank" rel="noreferrer" class="project" href="https://quieter.email">
          <i />
          quieter.email <ArrowUpRight />
        </a>
        <a target="_blank" rel="noreferrer" href="https://github.com/quieter-email/quieter">
          GitHub <ArrowUpRight />
        </a>
      </div>
      <nav aria-label="Contact and socials">
        <a href="mailto:riefel.leander@gmail.com">
          <Mail />
          riefel.leander@gmail.com
        </a>
        <a target="_blank" rel="noreferrer" href="https://github.com/leanderriefel" aria-label="GitHub" title="GitHub">
          <Github />
        </a>
        <a
          target="_blank"
          rel="noreferrer"
          href="https://x.com/leanderriefel"
          aria-label="Twitter (X)"
          title="Twitter (X)"
        >
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M18.9 2H22l-7.2 8.3L23 22h-6.5l-5.2-7.4L4.9 22H1.7l8.1-9.3L2 2h6.7l4.7 6.6zm-1.3 18h1.8L7.7 3.9H5.8z" />
          </svg>
        </a>
      </nav>
    </article>
    <LegalInfo />
  </main>
)
export default Home

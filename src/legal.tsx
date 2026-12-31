import { useRef } from "react"
import { step } from "./step"

export const Legal = () => {
  const dialog = useRef<HTMLDialogElement>(null)

  return (
    <>
      <button type="button" className="corner enter" style={step(8)} onClick={() => dialog.current?.showModal()}>
        Legal
      </button>
      <dialog ref={dialog} aria-labelledby="legal-title" closedby="any">
        <div className="legal">
          <h2 id="legal-title">Legal & Privacy</h2>
          <section>
            <h3>Privacy</h3>
            <p>This website sets no cookies and stores nothing in your browser.</p>
          </section>
          <section>
            <h3>Contact</h3>
            <p>Leander Timon Riefel</p>
            <p>
              <a href="mailto:leander@quieter.email">leander@quieter.email</a>
            </p>
            <p>
              <a href="https://github.com/leanderriefel/leanderriefel.com/issues" target="_blank" rel="noreferrer">
                GitHub Issues
              </a>
            </p>
            <p>
              <a href="https://x.com/leanderriefel" target="_blank" rel="noreferrer">
                @leanderriefel on X
              </a>
            </p>
          </section>
          <form method="dialog">
            <button type="submit">Close</button>
          </form>
        </div>
      </dialog>
    </>
  )
}

import { InfoIcon } from "lucide-solid"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogBody, DialogTrigger } from "~/components/core"

export const LegalInfo = () => (
  <Dialog>
    <DialogTrigger
      class="fixed right-3 bottom-3 z-40 size-10 cursor-pointer items-center justify-center rounded-full bg-[#060c18a8] text-[#d2d5da] backdrop-blur-sm transition-colors hover:bg-[#1d2636] hover:text-white"
      aria-label="Legal & Privacy Information"
    >
      <InfoIcon class="size-5" />
    </DialogTrigger>
    <DialogContent size="md">
      <DialogHeader>
        <DialogTitle>Legal & Privacy</DialogTitle>
      </DialogHeader>
      <DialogBody class="space-y-4 text-sm text-muted-foreground">
        <section>
          <h3 class="mb-1.5 font-medium text-foreground">Privacy</h3>
          <p>
            This website does not collect or store any personalized data in cookies. The only preference stored is your
            color mode setting.
          </p>
          <p class="mt-2">
            Any files, documents, or data you create within the /os environment (such as files in the file explorer or
            app data) are stored locally in your browser's storage and are not transmitted to any server.
          </p>
        </section>

        <section>
          <h3 class="mb-1.5 font-medium text-foreground">Contact</h3>
          <p class="mb-2">Leander Timon Riefel</p>
          <ul class="space-y-1">
            <li>
              <a
                href="https://github.com/leanderriefel/leanderriefel.com/issues"
                target="_blank"
                rel="noopener noreferrer"
                class="text-primary hover:underline"
              >
                GitHub Issues
              </a>
            </li>
            <li>
              <a href="mailto:leander@quieter.email" class="text-primary hover:underline">
                leander@quieter.email
              </a>
            </li>
            <li>
              <a
                href="https://x.com/leanderriefel"
                target="_blank"
                rel="noopener noreferrer"
                class="text-primary hover:underline"
              >
                @leanderriefel on X
              </a>
            </li>
          </ul>
        </section>
      </DialogBody>
    </DialogContent>
  </Dialog>
)

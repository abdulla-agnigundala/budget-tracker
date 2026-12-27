import { useEffect, useId, useRef, type ReactNode } from 'react'
import { XIcon } from '../icons'
import { IconButton } from './IconButton'

interface DialogProps {
  open: boolean
  /** Called on Esc, the close button, or a click on the dimmed page behind. */
  onClose: () => void
  title: string
  /** A line under the title. */
  description?: string
  /**
   * The dialog's content. Only rendered while open, so a form inside starts fresh each time.
   * Mark the element to focus first with `data-autofocus`.
   */
  children: ReactNode
}

/**
 * A centred box over a dimmed page, built on the native <dialog>: Esc closes it, Tab stays inside
 * it, and the page behind can't be reached until it closes.
 */
export function Dialog({ open, onClose, title, description, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const descriptionId = useId()

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
      // Start in the field marked data-autofocus, such as a name box, instead of the close button.
      dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus()
    }
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      // Esc: let React decide, so `open` stays the single source of truth.
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      // A click on the dialog element itself, not its content, is a click on the backdrop.
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-[34rem] rounded-card border-0 bg-card p-0 text-ink shadow-[0_24px_60px_-16px_rgb(20_24_31/0.35)] backdrop:bg-strip/45"
    >
      {open && (
        <div className="p-5 tablet:p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <h2 id={titleId} className="font-display text-empty-title font-semibold text-ink">
                {title}
              </h2>
              {description && (
                <p id={descriptionId} className="mt-1 text-body text-ink-muted">
                  {description}
                </p>
              )}
            </div>
            <IconButton icon={XIcon} label="Close" onClick={onClose} className="-mt-0.5 -mr-1.5 shrink-0" />
          </div>
          {children}
        </div>
      )}
    </dialog>
  )
}

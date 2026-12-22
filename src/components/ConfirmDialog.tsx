import * as AlertDialog from '@radix-ui/react-alert-dialog'
import { useRef } from 'react'

type ConfirmDialogProps = {
  open: boolean
  title: string
  description: string
  confirmLabel: string
  cancelLabel: string
  onConfirm: () => void
  onClose: () => void
}

export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  const openerRef = useRef<Element>(null)

  function returnFocus(event: Event) {
    event.preventDefault()
    if (openerRef.current instanceof HTMLElement) openerRef.current.focus()
  }

  return (
    <AlertDialog.Root open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <AlertDialog.Portal>
        <AlertDialog.Overlay className="fixed inset-0 bg-ink/50" />
        <AlertDialog.Content
          onOpenAutoFocus={() => {
            openerRef.current = document.activeElement
          }}
          onCloseAutoFocus={returnFocus}
          className="fixed top-1/2 left-1/2 w-[calc(100%-2rem)] max-w-md -translate-1/2 rounded-lg bg-surface p-6 shadow-lg"
        >
          <AlertDialog.Title className="text-lg font-semibold text-primary">{title}</AlertDialog.Title>
          <AlertDialog.Description className="mt-2 text-muted">{description}</AlertDialog.Description>
          <div className="mt-6 flex flex-wrap justify-end gap-3">
            <AlertDialog.Cancel className="min-h-11 cursor-pointer rounded-md border border-muted px-4 font-medium">
              {cancelLabel}
            </AlertDialog.Cancel>
            <AlertDialog.Action
              onClick={onConfirm}
              className="min-h-11 cursor-pointer rounded-md bg-primary px-4 font-medium text-white hover:bg-primary-dark"
            >
              {confirmLabel}
            </AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}

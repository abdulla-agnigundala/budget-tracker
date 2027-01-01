import { useState } from 'react'
import { AlertCircleIcon } from '../../../components/icons'
import { Button } from '../../../components/ui/Button'
import { Dialog } from '../../../components/ui/Dialog'
import { useDeleteAlertMutation } from '../../../services/alertsApi'
import { getApiErrorMessage } from '../../../services/apiError'
import type { Alert } from '../../../types/alert'

interface DeleteAlertConfirmProps {
  alert: Alert
  onDeleted: (alert: Alert) => void
  onClose: () => void
}

/** The buttons inside the dialog; mounted only while it is open, so an old error doesn't linger. */
function DeleteAlertConfirm({ alert, onDeleted, onClose }: DeleteAlertConfirmProps) {
  const [deleteAlert, { isLoading: isDeleting }] = useDeleteAlertMutation()
  const [error, setError] = useState<string | null>(null)

  const handleDelete = async () => {
    if (isDeleting) return
    setError(null)
    try {
      await deleteAlert(alert.id).unwrap()
      onDeleted(alert)
    } catch (apiError) {
      // Includes a 409, when the level became the default meanwhile, for example in another tab
      setError(getApiErrorMessage(apiError))
    }
  }

  return (
    <div className="mt-6 flex flex-col gap-5">
      {error && (
        <p role="alert" className="flex items-start gap-2 rounded-control bg-danger-bg px-3.5 py-3 text-helper text-danger-text">
          <AlertCircleIcon className="mt-0.5 size-4 shrink-0" strokeWidth={2} />
          <span>{error}</span>
        </p>
      )}
      <div className="flex justify-end gap-3 border-t border-line pt-5">
        {/* Focused first, so Enter right after opening doesn't delete */}
        <Button variant="secondary" data-autofocus onClick={onClose}>
          Cancel
        </Button>
        <Button variant="danger" disabled={isDeleting} onClick={() => void handleDelete()}>
          {isDeleting ? 'Deleting…' : 'Delete level'}
        </Button>
      </div>
    </div>
  )
}

interface DeleteAlertDialogProps {
  /** The alert level to delete, or null while the dialog is closed. */
  alert: Alert | null
  onDeleted: (alert: Alert) => void
  onClose: () => void
}

/** Asks before deleting an alert level with DELETE /alert/{id}. The API refuses the default level. */
export function DeleteAlertDialog({ alert, onDeleted, onClose }: DeleteAlertDialogProps) {
  return (
    <Dialog
      open={alert !== null}
      onClose={onClose}
      title={alert ? `Delete the ${alert.percent}% level?` : 'Delete alert level?'}
      description="New budgets won’t be able to choose it. Budgets that already use it keep their alert."
    >
      {alert && <DeleteAlertConfirm alert={alert} onDeleted={onDeleted} onClose={onClose} />}
    </Dialog>
  )
}

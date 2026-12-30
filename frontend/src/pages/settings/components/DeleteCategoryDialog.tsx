import { useState } from 'react'
import { AlertCircleIcon } from '../../../components/icons'
import { Button } from '../../../components/ui/Button'
import { Dialog } from '../../../components/ui/Dialog'
import { getApiErrorMessage } from '../../../services/apiError'
import { useDeleteCategoryMutation } from '../../../services/categoriesApi'
import type { Category } from '../../../types/category'

interface DeleteCategoryConfirmProps {
  category: Category
  onDeleted: (category: Category) => void
  onClose: () => void
}

/** The buttons inside the dialog; mounted only while it is open, so an old error doesn't linger. */
function DeleteCategoryConfirm({ category, onDeleted, onClose }: DeleteCategoryConfirmProps) {
  const [deleteCategory, { isLoading: isDeleting }] = useDeleteCategoryMutation()
  const [error, setError] = useState<string | null>(null)

  const handleDelete = async () => {
    if (isDeleting) return
    setError(null)
    try {
      await deleteCategory(category.id).unwrap()
      onDeleted(category)
    } catch (apiError) {
      // A 409 says what still uses the category, such as a budget, so show the API's message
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
          {isDeleting ? 'Deleting…' : 'Delete category'}
        </Button>
      </div>
    </div>
  )
}

interface DeleteCategoryDialogProps {
  /** The category to delete, or null while the dialog is closed. */
  category: Category | null
  onDeleted: (category: Category) => void
  onClose: () => void
}

/** Asks before deleting a category with DELETE /category/{id}. The API refuses one that is still in use. */
export function DeleteCategoryDialog({ category, onDeleted, onClose }: DeleteCategoryDialogProps) {
  return (
    <Dialog
      open={category !== null}
      onClose={onClose}
      title={category ? `Delete “${category.name}”?` : 'Delete category?'}
      description="This can’t be undone. A category that a budget or transaction uses can’t be deleted."
    >
      {category && <DeleteCategoryConfirm category={category} onDeleted={onDeleted} onClose={onClose} />}
    </Dialog>
  )
}

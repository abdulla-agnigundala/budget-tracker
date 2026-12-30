import { useId, useRef, useState, type FormEvent } from 'react'
import { AlertCircleIcon } from '../../../components/icons'
import { Button } from '../../../components/ui/Button'
import { Dialog } from '../../../components/ui/Dialog'
import { Field } from '../../../components/ui/Field'
import { Input } from '../../../components/ui/Input'
import { RadioGroup } from '../../../components/ui/RadioGroup'
import { cn } from '../../../lib/cn'
import { getApiErrorMessage, getApiFieldErrors } from '../../../services/apiError'
import { useCreateCategoryMutation, useUpdateCategoryMutation } from '../../../services/categoriesApi'
import type { Category, CategoryColor, CategoryType } from '../../../types/category'
import { CATEGORY_COLOURS, CATEGORY_TYPE_OPTIONS, getCategoryColour } from '../constants'
import type { CategoryColour } from '../types'
import { validateCategoryName } from '../utils/categoryForm'

const CONFLICT_STATUS = 409

function isConflict(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'status' in error && error.status === CONFLICT_STATUS
}

interface ColourPickerProps {
  labelledBy: string
  value: CategoryColor
  onValueChange: (id: CategoryColor) => void
}

/** Round swatches built from native radio buttons, so arrow keys move the choice. */
function ColourPicker({ labelledBy, value, onValueChange }: ColourPickerProps) {
  const name = useId()
  return (
    <div role="radiogroup" aria-labelledby={labelledBy} className="flex flex-wrap gap-2.5">
      {CATEGORY_COLOURS.map((colour) => {
        const isChecked = colour.id === value
        return (
          <label
            key={colour.id}
            title={colour.label}
            className={cn(
              'size-9 cursor-pointer rounded-full transition-shadow',
              'has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-primary',
              colour.dotClass,
              isChecked && 'ring-2 ring-offset-2 ring-offset-card',
              isChecked && colour.ringClass,
            )}
          >
            <input
              type="radio"
              name={name}
              value={colour.id}
              checked={isChecked}
              onChange={() => onValueChange(colour.id)}
              className="sr-only"
            />
            <span className="sr-only">{colour.label}</span>
          </label>
        )
      })}
    </div>
  )
}

/** How the category will look in lists: its colour dot and name. */
function CategoryPreview({ name, colour }: { name: string; colour: CategoryColour }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <span className="shrink-0 text-body text-ink-muted">Preview</span>
      <span className="inline-flex min-w-0 items-center gap-2 rounded-full bg-background px-3 py-1">
        <span aria-hidden="true" className={cn('size-2.5 shrink-0 rounded-full', colour.dotClass)} />
        <span className={cn('truncate text-body font-medium', name ? 'text-ink' : 'text-ink-muted')}>
          {name || 'Category name'}
        </span>
      </span>
    </div>
  )
}

interface CategoryFormProps {
  /** The category to edit, or undefined to add a new one. */
  category?: Category
  /** Names of the other saved categories, to catch a duplicate before asking the API. */
  existingNames: readonly string[]
  onSaved: (category: Category) => void
  onClose: () => void
}

/**
 * The form inside the dialog; mounted only while it is open, so each opening starts fresh:
 * empty to add, or filled in with the category being edited.
 */
function CategoryForm({ category, existingNames, onSaved, onClose }: CategoryFormProps) {
  const nameRef = useRef<HTMLInputElement>(null)
  const [name, setName] = useState(category?.name ?? '')
  const [nameError, setNameError] = useState<string | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [type, setType] = useState<CategoryType>(category?.type ?? 'expense')
  const [colourId, setColourId] = useState<CategoryColor>(category?.color ?? CATEGORY_COLOURS[0].id)
  const [createCategory, { isLoading: isCreating }] = useCreateCategoryMutation()
  const [updateCategory, { isLoading: isUpdating }] = useUpdateCategoryMutation()
  const isSaving = isCreating || isUpdating
  const submitLabel = category ? 'Save changes' : 'Add category'
  const savingLabel = category ? 'Saving…' : 'Adding…'

  const showNameError = (message: string) => {
    setNameError(message)
    nameRef.current?.focus()
  }

  // Checked here rather than by the browser (noValidate), like Set a budget, so errors show under
  // the field in the app's style. The API checks again and may still report a duplicate (409).
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSaving) return
    setSubmitError(null)

    const error = validateCategoryName(name, existingNames)
    if (error) {
      showNameError(error)
      return
    }

    try {
      const values = { name: name.trim(), type, color: colourId }
      const saved = category
        ? await updateCategory({ id: category.id, ...values }).unwrap()
        : await createCategory(values).unwrap()
      onSaved(saved)
    } catch (apiError) {
      // Someone saved the same name first, for example in another tab.
      if (isConflict(apiError)) {
        showNameError(getApiErrorMessage(apiError))
        return
      }
      const fieldError = getApiFieldErrors(apiError).name
      if (fieldError) showNameError(fieldError)
      else setSubmitError(getApiErrorMessage(apiError))
    }
  }

  return (
    <form noValidate onSubmit={(event) => void handleSubmit(event)} className="mt-6 flex flex-col gap-5">
      <Field label="Name" error={nameError ?? undefined}>
        {(id, _labelId, describedBy) => (
          <Input
            ref={nameRef}
            id={id}
            data-autofocus
            value={name}
            onChange={(event) => {
              setName(event.target.value)
              setNameError(null)
              setSubmitError(null)
            }}
            aria-required
            aria-invalid={nameError ? true : undefined}
            aria-describedby={describedBy}
            maxLength={40}
            autoComplete="off"
            placeholder="e.g. Pets"
          />
        )}
      </Field>

      <Field label="Type" group>
        {(_id, labelId) => (
          <RadioGroup
            labelledBy={labelId}
            options={CATEGORY_TYPE_OPTIONS}
            value={type}
            onValueChange={setType}
            variant="segmented"
          />
        )}
      </Field>

      <Field label="Colour" group>
        {(_id, labelId) => <ColourPicker labelledBy={labelId} value={colourId} onValueChange={setColourId} />}
      </Field>

      <CategoryPreview name={name.trim()} colour={getCategoryColour(colourId)} />

      {submitError && (
        <p role="alert" className="flex items-start gap-2 rounded-control bg-danger-bg px-3.5 py-3 text-helper text-danger-text">
          <AlertCircleIcon className="mt-0.5 size-4 shrink-0" strokeWidth={2} />
          <span>{submitError}</span>
        </p>
      )}

      <div className="flex justify-end gap-3 border-t border-line pt-5">
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSaving}>
          {isSaving ? savingLabel : submitLabel}
        </Button>
      </div>
    </form>
  )
}

interface CategoryDialogProps extends CategoryFormProps {
  open: boolean
}

/**
 * Name, type and colour of a category: a new one, saved with POST /category, or the one passed
 * as `category`, saved with PUT /category/{id}.
 */
export function CategoryDialog({ open, category, existingNames, onSaved, onClose }: CategoryDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={category ? 'Edit category' : 'Add category'}
      description={
        category
          ? 'A new name also shows on its transactions and budgets.'
          : 'Use it to sort your transactions. Monthly limits live on Budgets.'
      }
    >
      <CategoryForm category={category} existingNames={existingNames} onSaved={onSaved} onClose={onClose} />
    </Dialog>
  )
}

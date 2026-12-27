import { useId, useRef, useState } from 'react'
import { Button } from '../../../components/ui/Button'
import { Dialog } from '../../../components/ui/Dialog'
import { Field } from '../../../components/ui/Field'
import { Input } from '../../../components/ui/Input'
import { RadioGroup } from '../../../components/ui/RadioGroup'
import { cn } from '../../../lib/cn'
import { CATEGORY_COLOURS, CATEGORY_TYPE_OPTIONS, SETTINGS_CATEGORIES } from '../constants'
import type { CategoryColour, CategoryType } from '../types'
import { validateCategoryName } from '../utils/categoryForm'

const EXISTING_NAMES = SETTINGS_CATEGORIES.map((category) => category.name)

interface ColourPickerProps {
  labelledBy: string
  value: string
  onValueChange: (id: string) => void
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

/** The form inside the dialog; mounted only while it is open, so each opening starts empty. */
function AddCategoryForm({ onClose }: { onClose: () => void }) {
  const nameRef = useRef<HTMLInputElement>(null)
  const [name, setName] = useState('')
  const [nameError, setNameError] = useState<string | null>(null)
  const [type, setType] = useState<CategoryType>('Expense')
  const [colourId, setColourId] = useState(CATEGORY_COLOURS[0].id)
  const colour = CATEGORY_COLOURS.find((option) => option.id === colourId) ?? CATEGORY_COLOURS[0]

  return (
    // Checked here rather than by the browser (noValidate), like Set a budget, so the error shows
    // under the field in the app's style. UI only: a valid name closes the dialog without saving.
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        const error = validateCategoryName(name, EXISTING_NAMES)
        if (error) {
          setNameError(error)
          nameRef.current?.focus()
          return
        }
        onClose()
      }}
      className="mt-6 flex flex-col gap-5"
    >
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

      <CategoryPreview name={name.trim()} colour={colour} />

      <div className="flex justify-end gap-3 border-t border-line pt-5">
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit">Add category</Button>
      </div>
    </form>
  )
}

interface AddCategoryDialogProps {
  open: boolean
  onClose: () => void
}

/** Name, type and colour for a new category. UI only for now: nothing is saved. */
export function AddCategoryDialog({ open, onClose }: AddCategoryDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Add category"
      description="Use it to sort your transactions. Monthly limits live on Budgets."
    >
      <AddCategoryForm onClose={onClose} />
    </Dialog>
  )
}

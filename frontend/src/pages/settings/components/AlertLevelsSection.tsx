import { useId, useRef, useState, type FormEvent } from 'react'
import { AlertCircleIcon, BellIcon, PlusIcon, TrashIcon } from '../../../components/icons'
import { Button } from '../../../components/ui/Button'
import { IconButton } from '../../../components/ui/IconButton'
import { Input } from '../../../components/ui/Input'
import { DEFAULT_ALERT_PERCENT, INITIAL_ALERT_PERCENTS } from '../constants'
import { validateAlertPercent } from '../utils/alertForm'
import { SettingsCard } from './SettingsCard'

interface AlertLevelRowProps {
  percent: number
  isDefault: boolean
  onMakeDefault: (percent: number) => void
  onDelete: (percent: number) => void
}

function AlertLevelRow({ percent, isDefault, onMakeDefault, onDelete }: AlertLevelRowProps) {
  return (
    <li className="flex items-center gap-3 py-4 last:pb-0">
      <BellIcon className="size-[18px] shrink-0 text-ink-secondary" />
      <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2.5 gap-y-1">
        <span className="text-body font-medium text-ink">{percent}% of limit</span>
        {isDefault && (
          <span className="rounded-full bg-primary-tint px-2 py-0.5 text-[0.75rem] leading-4 font-semibold text-primary-hover">
            Default
          </span>
        )}
      </span>
      <div className="flex shrink-0 items-center gap-3">
        {!isDefault && (
          <Button
            variant="ghost"
            size="sm"
            aria-label={`Make default: ${percent}% of limit`}
            onClick={() => onMakeDefault(percent)}
          >
            Make default
          </Button>
        )}
        {/* The default can't be deleted: budgets without their own level rely on it */}
        <IconButton
          icon={TrashIcon}
          label={isDefault ? 'The default level can’t be deleted' : `Delete ${percent}% of limit`}
          tone={isDefault ? 'neutral' : 'danger'}
          disabled={isDefault}
          className="disabled:opacity-40"
          onClick={() => onDelete(percent)}
        />
      </div>
    </li>
  )
}

interface AddAlertLevelFormProps {
  existingPercents: readonly number[]
  onAdd: (percent: number) => void
  onCancel: () => void
}

/** The last row of the list while adding a level; mounted only then, so it always starts empty. */
function AddAlertLevelForm({ existingPercents, onAdd, onCancel }: AddAlertLevelFormProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const errorId = useId()
  const [value, setValue] = useState('')
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const result = validateAlertPercent(value, existingPercents)
    if ('error' in result) {
      setError(result.error)
      inputRef.current?.focus()
      return
    }
    onAdd(result.percent)
  }

  return (
    <li className="pt-4">
      <form noValidate onSubmit={handleSubmit}>
        <div className="flex flex-wrap items-center gap-2">
          <div className="w-35">
            <Input
              ref={inputRef}
              autoFocus
              inputMode="numeric"
              autoComplete="off"
              maxLength={3}
              placeholder="e.g. 75"
              aria-label="Alert level, % of limit"
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? errorId : undefined}
              value={value}
              onChange={(event) => {
                setValue(event.target.value)
                setError(null)
              }}
              onKeyDown={(event) => {
                if (event.key === 'Escape') onCancel()
              }}
            />
          </div>
          <span aria-hidden="true" className="text-body text-ink-muted">
            % of limit
          </span>
          <Button type="submit" className="px-4">
            Add
          </Button>
          <Button variant="secondary" className="px-4" onClick={onCancel}>
            Cancel
          </Button>
        </div>
        {error && (
          <p id={errorId} role="alert" className="mt-1.5 flex items-start gap-1.5 text-helper font-medium text-danger-text">
            <AlertCircleIcon className="mt-0.5 size-3.5 shrink-0" strokeWidth={2} />
            {error}
          </p>
        )}
      </form>
    </li>
  )
}

/**
 * The levels a budget can alert at, and which one is the default.
 * UI only for now: changes live in this component and are lost on refresh.
 */
export function AlertLevelsSection({ id }: { id: string }) {
  const [percents, setPercents] = useState<readonly number[]>(INITIAL_ALERT_PERCENTS)
  const [defaultPercent, setDefaultPercent] = useState(DEFAULT_ALERT_PERCENT)
  const [isAdding, setIsAdding] = useState(false)

  const handleAdd = (percent: number) => {
    setPercents((current) => [...current, percent].sort((a, b) => a - b))
    setIsAdding(false)
  }

  const handleDelete = (percent: number) => {
    setPercents((current) => current.filter((item) => item !== percent))
  }

  return (
    <SettingsCard
      id={id}
      title="Alert me at"
      description="Levels any budget can use. The default applies when a budget doesn’t set its own."
      action={
        <Button variant="secondary" icon={PlusIcon} className="h-10 px-4" onClick={() => setIsAdding(true)}>
          Add level
        </Button>
      }
    >
      <ul className="mt-3 divide-y divide-line">
        {percents.map((percent) => (
          <AlertLevelRow
            key={percent}
            percent={percent}
            isDefault={percent === defaultPercent}
            onMakeDefault={setDefaultPercent}
            onDelete={handleDelete}
          />
        ))}
        {isAdding && (
          <AddAlertLevelForm existingPercents={percents} onAdd={handleAdd} onCancel={() => setIsAdding(false)} />
        )}
      </ul>
    </SettingsCard>
  )
}

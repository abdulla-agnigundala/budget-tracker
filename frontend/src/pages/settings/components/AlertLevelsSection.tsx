import { useId, useRef, useState, type FormEvent } from 'react'
import { AlertCircleIcon, BellIcon, PlusIcon, TrashIcon } from '../../../components/icons'
import { Button } from '../../../components/ui/Button'
import { IconButton } from '../../../components/ui/IconButton'
import { Input } from '../../../components/ui/Input'
import { Skeleton } from '../../../components/ui/Skeleton'
import { useToast } from '../../../components/ui/toast'
import { useCreateAlertMutation, useGetAlertsQuery, useSetDefaultAlertMutation } from '../../../services/alertsApi'
import { getApiErrorMessage } from '../../../services/apiError'
import type { Alert } from '../../../types/alert'
import { SectionError } from '../../dashboard/components/SectionError'
import { validateAlertPercent } from '../utils/alertForm'
import { DeleteAlertDialog } from './DeleteAlertDialog'
import { SettingsCard } from './SettingsCard'

const SKELETON_ROWS = 3

interface AlertLevelRowProps {
  alert: Alert
  /** A new default is being saved, so another can't be chosen yet. */
  isChangingDefault: boolean
  onMakeDefault: (alert: Alert) => void
  onDelete: (alert: Alert) => void
}

function AlertLevelRow({ alert, isChangingDefault, onMakeDefault, onDelete }: AlertLevelRowProps) {
  const { percent, isDefault } = alert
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
            disabled={isChangingDefault}
            onClick={() => onMakeDefault(alert)}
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
          onClick={() => onDelete(alert)}
        />
      </div>
    </li>
  )
}

interface AddAlertLevelFormProps {
  existingPercents: readonly number[]
  onAdded: (alert: Alert) => void
  onCancel: () => void
}

/** The last row of the list while adding a level; mounted only then, so it always starts empty. */
function AddAlertLevelForm({ existingPercents, onAdded, onCancel }: AddAlertLevelFormProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const errorId = useId()
  const [value, setValue] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [createAlert, { isLoading: isSaving }] = useCreateAlertMutation()

  const showError = (message: string) => {
    setError(message)
    inputRef.current?.focus()
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSaving) return
    const result = validateAlertPercent(value, existingPercents)
    if ('error' in result) {
      showError(result.error)
      return
    }
    try {
      onAdded(await createAlert({ percent: result.percent }).unwrap())
    } catch (apiError) {
      // Includes a 409, when the level was added meanwhile, for example in another tab
      showError(getApiErrorMessage(apiError))
    }
  }

  return (
    <li className="pt-4">
      <form noValidate onSubmit={(event) => void handleSubmit(event)}>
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
          <Button type="submit" disabled={isSaving} className="px-4">
            {isSaving ? 'Adding…' : 'Add'}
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

function AlertLevelsLoading() {
  return (
    <div role="status" className="mt-3 flex flex-col divide-y divide-line">
      <span className="sr-only">Loading alert levels…</span>
      {Array.from({ length: SKELETON_ROWS }, (_, index) => (
        <div key={index} aria-hidden="true" className="flex items-center gap-3 py-5 animate-pulse motion-reduce:animate-none">
          <Skeleton className="size-[18px]" />
          <Skeleton className="h-3 w-28" />
        </div>
      ))}
    </div>
  )
}

/**
 * The levels a budget can alert at (GET /alerts). Add level saves a new one (POST /alert), Make
 * default chooses the one used by budgets without their own (PATCH /alert/default/{id}), and the
 * bin deletes one (DELETE /alert/{id}).
 */
export function AlertLevelsSection({ id }: { id: string }) {
  const alertsQuery = useGetAlertsQuery()
  const alerts = alertsQuery.data
  const [setDefaultAlert, { isLoading: isChangingDefault }] = useSetDefaultAlertMutation()
  const { showToast } = useToast()
  const [isAdding, setIsAdding] = useState(false)
  const [deletingAlert, setDeletingAlert] = useState<Alert | null>(null)

  const handleAdded = (alert: Alert) => {
    setIsAdding(false)
    showToast({ tone: 'success', title: 'Saved.', message: `${alert.percent}% alert level added.` })
  }

  const handleMakeDefault = async (alert: Alert) => {
    try {
      await setDefaultAlert(alert.id).unwrap()
      showToast({ tone: 'success', title: 'Saved.', message: `${alert.percent}% is now the default alert level.` })
    } catch (error) {
      showToast({ tone: 'error', title: 'Couldn’t change the default.', message: getApiErrorMessage(error) })
    }
  }

  const handleDeleted = (alert: Alert) => {
    setDeletingAlert(null)
    showToast({ tone: 'success', title: 'Deleted.', message: `${alert.percent}% alert level removed.` })
  }

  const renderBody = () => {
    if (!alerts && alertsQuery.isError) {
      return (
        <div className="mt-3 flex">
          <SectionError
            title="Alert levels didn’t load"
            onRetry={() => void alertsQuery.refetch()}
            isRetrying={alertsQuery.isFetching}
          />
        </div>
      )
    }
    if (!alerts) return <AlertLevelsLoading />
    if (alerts.length === 0 && !isAdding) {
      return (
        <p className="mt-3 rounded-control border border-dashed border-input-border px-4 py-8 text-center text-body text-ink-muted">
          No alert levels yet. Add one to choose when budgets warn you.
        </p>
      )
    }
    return (
      <ul className="mt-3 divide-y divide-line">
        {alerts.map((alert) => (
          <AlertLevelRow
            key={alert.id}
            alert={alert}
            isChangingDefault={isChangingDefault}
            onMakeDefault={(chosen) => void handleMakeDefault(chosen)}
            onDelete={setDeletingAlert}
          />
        ))}
        {isAdding && (
          <AddAlertLevelForm
            existingPercents={alerts.map((alert) => alert.percent)}
            onAdded={handleAdded}
            onCancel={() => setIsAdding(false)}
          />
        )}
      </ul>
    )
  }

  return (
    <SettingsCard
      id={id}
      title="Alert me at"
      description="Levels any budget can use. The default applies when a budget doesn’t set its own."
      action={
        <Button
          variant="secondary"
          icon={PlusIcon}
          className="h-10 px-4"
          disabled={!alerts}
          onClick={() => setIsAdding(true)}
        >
          Add level
        </Button>
      }
    >
      {renderBody()}
      <DeleteAlertDialog alert={deletingAlert} onDeleted={handleDeleted} onClose={() => setDeletingAlert(null)} />
    </SettingsCard>
  )
}

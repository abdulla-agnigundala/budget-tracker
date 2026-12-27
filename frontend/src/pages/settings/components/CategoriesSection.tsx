import { useEffect, useMemo, useRef, useState } from 'react'
import { PencilIcon, PlusIcon, TrashIcon } from '../../../components/icons'
import { Button } from '../../../components/ui/Button'
import { IconButton } from '../../../components/ui/IconButton'
import { Skeleton } from '../../../components/ui/Skeleton'
import { useToast } from '../../../components/ui/toast'
import { cn } from '../../../lib/cn'
import { useGetCategoriesQuery } from '../../../services/categoriesApi'
import type { Category } from '../../../types/category'
import { SectionError } from '../../dashboard/components/SectionError'
import { getCategoryColour } from '../constants'
import { AddCategoryDialog } from './AddCategoryDialog'
import { SettingsCard } from './SettingsCard'

const SKELETON_ROWS = 5
const TYPE_LABELS: Record<Category['type'], string> = { expense: 'Expense', income: 'Income' }

interface CategoryRowProps {
  category: Category
  /** Just added: tinted, with a "New" badge. */
  isNew: boolean
}

function CategoryRow({ category, isNew }: CategoryRowProps) {
  const ref = useRef<HTMLLIElement>(null)

  // Bring a just-added row into view; it may be below the fold at the end of the list.
  useEffect(() => {
    if (isNew) ref.current?.scrollIntoView({ block: 'nearest' })
  }, [isNew])

  return (
    <li
      ref={ref}
      className={cn(
        'flex items-center gap-3 py-4 last:pb-0',
        isNew && '-mx-3.5 rounded-control bg-primary-tint px-3.5 last:pb-4',
      )}
    >
      <span aria-hidden="true" className={cn('size-2.5 shrink-0 rounded-full', getCategoryColour(category.color).dotClass)} />
      <span className="flex min-w-0 flex-1 items-center gap-2">
        <span className="truncate text-body font-medium text-ink">{category.name}</span>
        {isNew && (
          <span className="shrink-0 rounded-full bg-primary px-2 py-0.5 text-[0.75rem] leading-4 font-semibold text-white">
            New
          </span>
        )}
      </span>
      <span className="text-[0.875rem] leading-5 text-ink-muted">{TYPE_LABELS[category.type]}</span>
      {/* Edit and delete are UI only for now: the API can't change or remove a category yet. */}
      <div className="flex items-center gap-2">
        <IconButton icon={PencilIcon} label={`Edit ${category.name}`} />
        <IconButton icon={TrashIcon} label={`Delete ${category.name}`} tone="danger" />
      </div>
    </li>
  )
}

function CategoriesLoading() {
  return (
    <div role="status" className="mt-3 flex flex-col divide-y divide-line">
      <span className="sr-only">Loading categories…</span>
      {Array.from({ length: SKELETON_ROWS }, (_, index) => (
        <div key={index} aria-hidden="true" className="flex items-center gap-3 py-5 animate-pulse motion-reduce:animate-none">
          <Skeleton className="size-2.5" />
          <Skeleton className="h-3 w-40 max-w-[50%]" />
        </div>
      ))}
    </div>
  )
}

/** Every saved category with its type (GET /categories); Add category saves a new one (POST /category). */
export function CategoriesSection({ id }: { id: string }) {
  const categoriesQuery = useGetCategoriesQuery()
  const categories = categoriesQuery.data
  const { showToast } = useToast()
  const [isAdding, setIsAdding] = useState(false)
  const [newCategoryId, setNewCategoryId] = useState<string | null>(null)
  const existingNames = useMemo(() => (categories ?? []).map((category) => category.name), [categories])

  const handleAdded = (category: Category) => {
    setIsAdding(false)
    setNewCategoryId(category.id)
    showToast({ tone: 'success', title: 'Saved.', message: `“${category.name}” category added.` })
  }

  const renderBody = () => {
    if (!categories && categoriesQuery.isError) {
      return (
        <div className="mt-3 flex">
          <SectionError
            title="Categories didn’t load"
            onRetry={() => void categoriesQuery.refetch()}
            isRetrying={categoriesQuery.isFetching}
          />
        </div>
      )
    }
    if (!categories) return <CategoriesLoading />
    if (categories.length === 0) {
      return (
        <p className="mt-3 rounded-control border border-dashed border-input-border px-4 py-8 text-center text-body text-ink-muted">
          No categories yet. Add one to start sorting your transactions.
        </p>
      )
    }
    return (
      <ul className="mt-3 divide-y divide-line">
        {categories.map((category) => (
          <CategoryRow key={category.id} category={category} isNew={category.id === newCategoryId} />
        ))}
      </ul>
    )
  }

  return (
    <SettingsCard
      id={id}
      title="Categories"
      action={
        <Button variant="secondary" icon={PlusIcon} className="h-10 px-4" onClick={() => setIsAdding(true)}>
          Add category
        </Button>
      }
    >
      {renderBody()}
      <AddCategoryDialog
        open={isAdding}
        existingNames={existingNames}
        onAdded={handleAdded}
        onClose={() => setIsAdding(false)}
      />
    </SettingsCard>
  )
}

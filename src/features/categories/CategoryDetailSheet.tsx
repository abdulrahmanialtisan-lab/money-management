import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Pencil, Plus } from 'lucide-react'
import { Sheet } from '../../components/ui/Sheet'
import { Pill } from '../../components/ui/Pill'
import { useCategories, useSpendingItems } from '../../state/settingsQueries'
import { DEFAULT_ICON, ICONS } from '../../icons/categoryIcons'
import { CategoryFormSheet } from './CategoryFormSheet'
import { ItemFormSheet } from '../items/ItemFormSheet'
import type { SpendingItem } from '../../domain/types'

interface CategoryDetailSheetProps {
  categoryId: string | undefined
  onClose: () => void
}

/**
 * A category and the subcategories (spending items) filed under it. The live
 * category is looked up by id so renames show immediately and the sheet closes
 * itself if the category is archived or deleted from the edit form on top.
 */
export function CategoryDetailSheet({ categoryId, onClose }: CategoryDetailSheetProps) {
  const { t } = useTranslation()
  const categories = useCategories()
  const items = useSpendingItems()

  const category = (categories ?? []).find((c) => c.id === categoryId)
  const subItems = (items ?? []).filter((i) => i.categoryId === categoryId)

  const [editOpen, setEditOpen] = useState(false)
  const [itemFormOpen, setItemFormOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<SpendingItem | undefined>()

  // Category removed (archived/deleted) while open → dismiss the whole sheet.
  useEffect(() => {
    if (categoryId && categories && !category) onClose()
  }, [categoryId, categories, category, onClose])

  const Icon = category ? (ICONS[category.icon] ?? ICONS[DEFAULT_ICON]) : ICONS[DEFAULT_ICON]

  function openAddItem() {
    setEditingItem(undefined)
    setItemFormOpen(true)
  }

  function openEditItem(item: SpendingItem) {
    setEditingItem(item)
    setItemFormOpen(true)
  }

  return (
    <>
      <Sheet open={!!category} onClose={onClose} title={category?.name}>
        {category && (
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl" style={{ backgroundColor: `${category.color}22` }}>
                <Icon size={22} color={category.color} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-base font-semibold">{category.name}</p>
                <p className="text-xs text-muted">{t('categories.subItemCount', { count: subItems.length })}</p>
              </div>
              <button
                type="button"
                onClick={() => setEditOpen(true)}
                aria-label={t('categories.editCategory')}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-2 text-ink"
              >
                <Pencil size={16} />
              </button>
            </div>

            <div className="space-y-2">
              <span className="block text-sm font-medium text-ink-soft">{t('categories.subItems')}</span>
              {subItems.length === 0 ? (
                <p className="rounded-2xl bg-surface-2 px-4 py-6 text-center text-xs text-muted">{t('categories.noSubItems')}</p>
              ) : (
                <div className="space-y-2">
                  {subItems.map((item) => {
                    const ItemIcon = ICONS[item.icon] ?? ICONS[DEFAULT_ICON]
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => openEditItem(item)}
                        className="flex w-full items-center gap-3 rounded-2xl bg-surface-2 px-3 py-2.5 text-start"
                      >
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg" style={{ backgroundColor: `${item.color}22` }}>
                          <ItemIcon size={15} color={item.color} />
                        </span>
                        <span className="min-w-0 flex-1 truncate text-sm font-medium">{item.name}</span>
                        <span className="shrink-0 text-[11px] text-muted">
                          {item.importance === 'important' ? t('common.important') : t('common.notImportant')}
                        </span>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>

            <Pill variant="dark" className="w-full" onClick={openAddItem}>
              <Plus size={16} />
              {t('categories.addSubItem')}
            </Pill>
          </div>
        )}
      </Sheet>

      <CategoryFormSheet open={editOpen} onClose={() => setEditOpen(false)} editingCategory={category} />
      <ItemFormSheet
        open={itemFormOpen}
        onClose={() => setItemFormOpen(false)}
        editingItem={editingItem}
        presetCategoryId={category?.id}
      />
    </>
  )
}

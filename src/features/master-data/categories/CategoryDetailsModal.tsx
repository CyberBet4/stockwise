import { Clock3, Layers, Pencil, Tag } from '../../../components/ui/icons'
import { Modal } from '../../../components/ui/Modal'
import { Button } from '../../../components/ui/Button'
import { Badge, StatusBadge } from '../../../components/ui/Badge'
import {
  DetailList,
  DetailRow,
  InfoTile,
  LinkedRecordList,
  RecordHeader,
} from '../shared'
import { descendantCategoryIds } from '../masterDataUtils'
import { formatDate } from '../../../lib/utils'
import type { CatalogueItem, ItemCategory } from '../../../types'

interface CategoryDetailsModalProps {
  open: boolean
  category: ItemCategory
  categories: ItemCategory[]
  items: CatalogueItem[]
  onClose: () => void
  onEdit: () => void
}

export function CategoryDetailsModal({
  open,
  category,
  categories,
  items,
  onClose,
  onEdit,
}: CategoryDetailsModalProps) {
  const parent = categories.find((entry) => entry.id === category.parentId)
  const children = categories.filter((entry) => entry.parentId === category.id)
  const ids = descendantCategoryIds(categories, category.id)
  ids.add(category.id)
  const linkedItems = items.filter(
    (item) =>
      ids.has(item.categoryId) || (item.subcategoryId ? ids.has(item.subcategoryId) : false),
  )

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Category Details"
      subtitle={category.code}
      width="xl"
      footer={
        <>
          <Button variant="secondary" size="compact" className="flex-1" onClick={onClose}>
            Close
          </Button>
          <Button
            variant="primary"
            size="compact"
            className="flex-1"
            icon={<Pencil size={14} />}
            onClick={onEdit}
          >
            Edit Category
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <RecordHeader
          icon={<Layers size={21} strokeWidth={1.8} />}
          title={category.name}
          subtitle={category.description || 'No description recorded for this category.'}
          badges={
            <>
              <Badge tone="brand" variant="tag">
                {category.parentId ? 'Subcategory' : 'Parent Category'}
              </Badge>
              <StatusBadge status={category.status} />
            </>
          }
        />

        <div className="grid grid-cols-3 gap-3">
          <InfoTile
            icon={<Layers size={13} />}
            label="Parent"
            value={parent?.name ?? 'Top-level category'}
          />
          <InfoTile
            icon={<Tag size={13} />}
            label="Subcategories"
            value={children.length}
          />
          <InfoTile
            icon={<Clock3 size={13} />}
            label="Last updated"
            value={formatDate(category.updatedAt)}
          />
        </div>

        <section>
          <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#989898]">
            Category Information
          </h4>
          <DetailList>
            <DetailRow label="Category Name" value={category.name} />
            <DetailRow label="Category Code" value={category.code} />
            <DetailRow label="Parent Category" value={parent?.name ?? 'None'} />
            <DetailRow
              label="Description"
              value={category.description || 'No description recorded.'}
            />
            <DetailRow label="Status" value={<StatusBadge status={category.status} />} />
          </DetailList>
        </section>

        <section>
          <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#989898]">
            Subcategories ({children.length})
          </h4>
          <LinkedRecordList
            items={children.map((child) => ({
              id: child.id,
              primary: child.name,
              secondary: child.code,
            }))}
            empty="This category has no subcategories."
          />
        </section>

        <section>
          <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#989898]">
            Linked Items ({linkedItems.length})
          </h4>
          <LinkedRecordList
            items={linkedItems.map((item) => ({
              id: item.id,
              primary: item.name,
              secondary: item.code,
            }))}
            empty="No catalogue items are linked to this category."
          />
        </section>
      </div>
    </Modal>
  )
}

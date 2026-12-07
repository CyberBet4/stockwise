import { Clock3, Medicine, Pencil, Tag } from '../../../components/ui/icons'
import { Modal } from '../../../components/ui/Modal'
import { Button } from '../../../components/ui/Button'
import { Badge, StatusBadge } from '../../../components/ui/Badge'
import { DetailList, DetailRow, InfoTile, RecordHeader } from '../shared'
import { conversionLabel } from '../masterDataUtils'
import { formatDate } from '../../../lib/utils'
import type { CatalogueItem, ItemCategory, MeasurementUnit } from '../../../types'

interface ItemDetailsModalProps {
  open: boolean
  item: CatalogueItem
  categories: ItemCategory[]
  units: MeasurementUnit[]
  onClose: () => void
  onEdit: () => void
}

export function ItemDetailsModal({
  open,
  item,
  categories,
  units,
  onClose,
  onEdit,
}: ItemDetailsModalProps) {
  const category = categories.find((entry) => entry.id === item.categoryId)
  const subcategory = categories.find((entry) => entry.id === item.subcategoryId)
  const baseUnit = units.find((unit) => unit.id === item.baseUnitId)
  const packagingUnit = units.find((unit) => unit.id === item.packagingUnitId)
  const conversion =
    packagingUnit && baseUnit && item.conversionFactor
      ? conversionLabel(packagingUnit, item.conversionFactor, baseUnit)
      : 'No packaging conversion'

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Item Details"
      subtitle={item.code}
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
            Edit Item
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <RecordHeader
          icon={<Medicine size={21} strokeWidth={1.8} />}
          title={item.name}
          subtitle={item.description || 'No description recorded for this item.'}
          badges={
            <>
              <Badge tone="brand" variant="tag">
                {item.type}
              </Badge>
              <StatusBadge status={item.status} />
            </>
          }
        />

        <div className="grid grid-cols-3 gap-3">
          <InfoTile
            icon={<Tag size={13} />}
            label="Category"
            value={category?.name ?? '—'}
          />
          <InfoTile
            icon={<Medicine size={13} />}
            label="Base unit"
            value={baseUnit ? `${baseUnit.name} (${baseUnit.abbreviation})` : '—'}
          />
          <InfoTile
            icon={<Clock3 size={13} />}
            label="Last updated"
            value={formatDate(item.updatedAt)}
          />
        </div>

        <section>
          <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#989898]">
            Classification
          </h4>
          <DetailList>
            <DetailRow label="Item Name" value={item.name} />
            <DetailRow label="Item Code / SKU" value={item.code} />
            <DetailRow label="Item Type" value={item.type} />
            <DetailRow
              label="Category"
              value={category ? `${category.name} (${category.code})` : '—'}
            />
            <DetailRow
              label="Subcategory"
              value={subcategory ? `${subcategory.name} (${subcategory.code})` : '—'}
            />
          </DetailList>
        </section>

        <section>
          <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#989898]">
            Measurement & Packaging
          </h4>
          <DetailList>
            <DetailRow
              label="Base Unit"
              value={
                baseUnit ? `${baseUnit.name} (${baseUnit.abbreviation})` : '—'
              }
            />
            <DetailRow
              label="Packaging Unit"
              value={
                packagingUnit
                  ? `${packagingUnit.name} (${packagingUnit.abbreviation})`
                  : 'Not configured'
              }
            />
            <DetailRow label="Conversion" value={conversion} />
          </DetailList>
        </section>

        <section>
          <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#989898]">
            Storage & Specifications
          </h4>
          <DetailList>
            <DetailRow label="Storage Conditions" value={item.storageConditions} />
            <DetailRow
              label="Specifications"
              value={item.specifications || 'No specifications recorded.'}
            />
            <DetailRow
              label="Description"
              value={item.description || 'No description recorded.'}
            />
          </DetailList>
        </section>
      </div>
    </Modal>
  )
}

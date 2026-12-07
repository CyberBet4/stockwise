import { Clock3, Pencil, Ruler } from '../../../components/ui/icons'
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
import { conversionLabel, getConversion, unitRuleLabel } from '../masterDataUtils'
import { formatDate } from '../../../lib/utils'
import type {
  CatalogueItem,
  MeasurementUnit,
  UnitConversion,
} from '../../../types'

interface UnitDetailsModalProps {
  open: boolean
  unit: MeasurementUnit
  units: MeasurementUnit[]
  conversions: UnitConversion[]
  items: CatalogueItem[]
  onClose: () => void
  onEdit: () => void
}

export function UnitDetailsModal({
  open,
  unit,
  units,
  conversions,
  items,
  onClose,
  onEdit,
}: UnitDetailsModalProps) {
  const toUnit = (id: string) => units.find((entry) => entry.id === id)
  const first = getConversion(unit.id, conversions)
  const firstTo = first ? toUnit(first.toUnitId) : undefined
  const chain: string[] = []
  const seen = new Set<string>([unit.id])
  let cursor: MeasurementUnit | undefined = unit
  while (cursor) {
    const conversion = getConversion(cursor.id, conversions)
    if (!conversion) break
    const target = toUnit(conversion.toUnitId)
    if (!target || seen.has(target.id)) break
    chain.push(conversionLabel(cursor, conversion.factor, target))
    seen.add(target.id)
    cursor = target
  }
  const linkedItems = items.filter(
    (item) => item.baseUnitId === unit.id || item.packagingUnitId === unit.id,
  )

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Unit Details"
      subtitle={unit.abbreviation}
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
            Edit Unit
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <RecordHeader
          icon={<Ruler size={21} strokeWidth={1.8} />}
          title={unit.name}
          subtitle={unit.description || 'No description recorded for this unit.'}
          badges={
            <>
              <Badge tone="brand" variant="tag">
                {unit.type} Unit
              </Badge>
              <Badge tone="neutral" variant="tag">
                {unit.classification}
              </Badge>
              <StatusBadge status={unit.status} />
            </>
          }
        />

        <div className="grid grid-cols-3 gap-3">
          <InfoTile label="Abbreviation" value={unit.abbreviation} />
          <InfoTile
            label="Conversion rule"
            value={unitRuleLabel(unit, units, conversions)}
          />
          <InfoTile
            icon={<Clock3 size={13} />}
            label="Last updated"
            value={formatDate(unit.updatedAt)}
          />
        </div>

        <section>
          <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#989898]">
            Unit Information
          </h4>
          <DetailList>
            <DetailRow label="Unit Name" value={unit.name} />
            <DetailRow label="Abbreviation" value={unit.abbreviation} />
            <DetailRow label="Unit Type" value={unit.type} />
            <DetailRow label="Unit Classification" value={unit.classification} />
            <DetailRow
              label="Conversion Rule"
              value={unitRuleLabel(unit, units, conversions)}
            />
            <DetailRow label="Description" value={unit.description || '—'} />
          </DetailList>
        </section>

        <section>
          <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#989898]">
            Conversion Path
          </h4>
          {chain.length ? (
            <div className="rounded-[12px] border border-[#EEEFF2] bg-[#FBFBFB] p-3">
              {chain.map((step, index) => (
                <div key={step} className="flex items-center gap-2 py-0.5">
                  <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#E8F0EB] text-[9px] font-semibold text-[#166534]">
                    {index + 1}
                  </span>
                  <span className="text-[11.5px] font-medium text-[#4B4B4B]">{step}</span>
                </div>
              ))}
              {chain.length > 1 ? (
                <p className="mt-2 border-t border-[#E5E7EB] pt-2 text-[10.5px] text-[#989898]">
                  Each rule resolves to the next smaller unit, so the full chain stays
                  consistent without circular references.
                </p>
              ) : null}
            </div>
          ) : (
            <div className="rounded-[12px] border border-[#EEEFF2] bg-[#FBFBFB] p-3 text-[11.5px] font-medium text-[#989898]">
              {unit.type === 'Base'
                ? 'This is a base unit with no conversion rule.'
                : 'No conversion rule is configured for this packaging unit yet.'}
            </div>
          )}
        </section>

        <section>
          <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#989898]">
            Items Using This Unit ({linkedItems.length})
          </h4>
          <LinkedRecordList
            items={linkedItems.map((item) => ({
              id: item.id,
              primary: item.name,
              secondary: item.baseUnitId === unit.id ? 'Base unit' : 'Packaging unit',
            }))}
            empty="No catalogue items use this unit."
          />
        </section>

        {first && firstTo ? (
          <p className="text-[10.5px] leading-[1.5] text-[#989898]">
            Only one conversion rule can start from a unit. Configuring a new rule for{' '}
            {unit.name} replaces the current{' '}
            {conversionLabel(unit, first.factor, firstTo)} rule.
          </p>
        ) : null}
      </div>
    </Modal>
  )
}

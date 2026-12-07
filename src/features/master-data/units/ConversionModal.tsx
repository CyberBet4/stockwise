import React, { useEffect, useMemo, useState } from 'react'
import { Exchange, Save } from '../../../components/ui/icons'
import { Modal } from '../../../components/ui/Modal'
import { Button } from '../../../components/ui/Button'
import { FormField, Input, Select } from '../../../components/ui/Field'
import { FormSection, NoticeBanner } from '../shared'
import { conversionLabel, getConversion } from '../masterDataUtils'
import type { MeasurementUnit, UnitConversion } from '../../../types'

export interface ConversionFormValues {
  fromUnitId: string
  toUnitId: string
  factor: number
}

interface ConversionModalProps {
  open: boolean
  unit: MeasurementUnit
  units: MeasurementUnit[]
  conversions: UnitConversion[]
  onClose: () => void
  onSave: (values: ConversionFormValues) => void
}

export function ConversionModal({
  open,
  unit,
  units,
  conversions,
  onClose,
  onSave,
}: ConversionModalProps) {
  const [fromUnitId, setFromUnitId] = useState(unit.id)
  const [toUnitId, setToUnitId] = useState('')
  const [factor, setFactor] = useState('')
  const [dirty, setDirty] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (!open) return
    const existing = getConversion(unit.id, conversions)
    setFromUnitId(unit.id)
    setToUnitId(existing?.toUnitId ?? '')
    setFactor(existing ? String(existing.factor) : '')
    setDirty(false)
    setErrors({})
  }, [open, unit, conversions])

  const fromUnit = units.find((entry) => entry.id === fromUnitId)
  const toUnit = units.find((entry) => entry.id === toUnitId)
  const existing = getConversion(fromUnitId, conversions)
  const existingTo = existing
    ? units.find((entry) => entry.id === existing.toUnitId)
    : undefined
  const factorNumber = Number(factor)
  const preview =
    fromUnit && toUnit && factorNumber > 0
      ? conversionLabel(fromUnit, factorNumber, toUnit)
      : null

  const hasPath = (startId: string, targetId: string) => {
    const seen = new Set<string>()
    let current: string | undefined = startId
    while (current && !seen.has(current)) {
      if (current === targetId) return true
      seen.add(current)
      const next: UnitConversion | undefined = conversions.find(
        (conversion) =>
          conversion.fromUnitId === current && conversion.fromUnitId !== fromUnitId,
      )
      current = next?.toUnitId
    }
    return false
  }

  const validate = () => {
    const next: Record<string, string> = {}
    if (!fromUnitId) next.fromUnitId = 'Select the unit being converted from.'
    if (!toUnitId) next.toUnitId = 'Select the unit being converted to.'
    else if (fromUnitId === toUnitId) {
      next.toUnitId = 'From and To units must be different.'
    } else {
      const reverse = conversions.find(
        (conversion) =>
          conversion.fromUnitId === toUnitId && conversion.toUnitId === fromUnitId,
      )
      if (reverse) {
        next.toUnitId = 'A reverse conversion already exists. Remove or reconfigure it first.'
      } else if (hasPath(toUnitId, fromUnitId)) {
        next.toUnitId = 'This creates a circular conversion. Choose a smaller unit instead.'
      }
    }
    if (!factor.trim()) next.factor = 'Conversion factor is required.'
    else if (!Number.isFinite(factorNumber) || factorNumber <= 0) {
      next.factor = 'Enter a conversion factor greater than zero.'
    }
    return next
  }

  const submit = () => {
    const next = validate()
    if (Object.keys(next).length) {
      setErrors(next)
      return
    }
    onSave({ fromUnitId, toUnitId, factor: factorNumber })
  }

  const handleFromChange = (value: string) => {
    setFromUnitId(value)
    const rule = getConversion(value, conversions)
    setToUnitId(rule?.toUnitId ?? '')
    setFactor(rule ? String(rule.factor) : '')
    setDirty(true)
    setErrors({})
  }

  const availableFrom = useMemo(
    () => units.filter((entry) => entry.status === 'Active'),
    [units],
  )

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Configure Conversion"
      subtitle="Define how a packaging unit resolves to a base unit"
      width="md"
      dirty={dirty}
      footer={
        <>
          <Button variant="secondary" size="compact" className="flex-1" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            size="compact"
            className="flex-1"
            icon={<Save size={14} />}
            onClick={submit}
          >
            Save Conversion
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <FormSection title="Conversion Rule">
          <FormField label="From Unit" htmlFor="fromUnit" error={errors.fromUnitId}>
            <Select
              id="fromUnit"
              value={fromUnitId}
              onChange={(event) => handleFromChange(event.target.value)}
              invalid={Boolean(errors.fromUnitId)}
            >
              {availableFrom.map((entry) => (
                <option key={entry.id} value={entry.id}>
                  {entry.name} ({entry.abbreviation})
                </option>
              ))}
            </Select>
          </FormField>

          <div className="grid grid-cols-[1fr_96px_1fr] items-end gap-3">
            <FormField label="To Unit" htmlFor="toUnit" error={errors.toUnitId}>
              <Select
                id="toUnit"
                value={toUnitId}
                onChange={(event) => {
                  setToUnitId(event.target.value)
                  setDirty(true)
                  setErrors((current) => {
                    const next = { ...current }
                    delete next.toUnitId
                    return next
                  })
                }}
                placeholder="Select unit"
                invalid={Boolean(errors.toUnitId)}
              >
                {units
                  .filter(
                    (entry) => entry.status === 'Active' && entry.id !== fromUnitId,
                  )
                  .map((entry) => (
                    <option key={entry.id} value={entry.id}>
                      {entry.name} ({entry.abbreviation})
                    </option>
                  ))}
              </Select>
            </FormField>
            <div className="flex h-[46px] items-center justify-center pb-0">
              <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[#E8F0EB] text-[#166534]">
                <Exchange size={17} />
              </span>
            </div>
            <FormField label="Conversion Factor" htmlFor="factor" error={errors.factor}>
              <Input
                id="factor"
                type="number"
                min={1}
                step="any"
                value={factor}
                onChange={(event) => {
                  setFactor(event.target.value)
                  setDirty(true)
                  setErrors((current) => {
                    const next = { ...current }
                    delete next.factor
                    return next
                  })
                }}
                placeholder="e.g. 100"
                invalid={Boolean(errors.factor)}
              />
            </FormField>
          </div>
        </FormSection>

        <div className="rounded-[12px] border border-[#E5E7EB] bg-[#FBFBFB] px-4 py-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[#989898]">
            Live preview
          </p>
          <p className="mt-1.5 text-[15px] font-semibold text-[#1E1E1E]">
            {preview ?? 'Select both units and enter a factor'}
          </p>
          {preview ? (
            <p className="mt-1 text-[10.5px] text-[#989898]">
              Every conversion is stored with this exact factor and used across inventory
              calculations.
            </p>
          ) : null}
        </div>

        {existing && existingTo ? (
          <NoticeBanner tone="info" title="Existing rule will be replaced">
            {fromUnit?.name ?? 'This unit'} currently converts as{' '}
            {conversionLabel(fromUnit ?? unit, existing.factor, existingTo)}. Saving will
            replace that rule.
          </NoticeBanner>
        ) : null}

        <p className="text-[10.5px] leading-[1.5] text-[#989898]">
          A unit can have one outgoing conversion rule. Circular and reverse rules are
          blocked so packaging quantities always resolve to a consistent base unit.
        </p>
      </div>
    </Modal>
  )
}

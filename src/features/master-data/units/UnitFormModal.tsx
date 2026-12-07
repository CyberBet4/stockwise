import React, { useEffect, useState } from 'react'
import { Check, Ruler, Save } from '../../../components/ui/icons'
import { Modal } from '../../../components/ui/Modal'
import { Button } from '../../../components/ui/Button'
import { FormField, Input, Select, Textarea } from '../../../components/ui/Field'
import { FormSection } from '../shared'
import { UNIT_CLASSIFICATIONS, UNIT_TYPES } from '../../../data/masterData'
import type {
  MeasurementUnit,
  UnitClassification,
  UnitType,
} from '../../../types'

export interface UnitFormValues {
  name: string
  pluralName: string
  abbreviation: string
  type: UnitType
  classification: UnitClassification
  description: string
}

interface UnitFormModalProps {
  open: boolean
  mode: 'add' | 'edit'
  unit?: MeasurementUnit
  units: MeasurementUnit[]
  onClose: () => void
  onSave: (values: UnitFormValues) => void
}

function toPlural(value: string) {
  const name = value.trim()
  if (!name) return name
  if (/(s|x|z|ch|sh)$/i.test(name)) return `${name}es`
  if (/[^aeiou]y$/i.test(name)) return `${name.slice(0, -1)}ies`
  return `${name}s`
}

export function UnitFormModal({
  open,
  mode,
  unit,
  units,
  onClose,
  onSave,
}: UnitFormModalProps) {
  const [name, setName] = useState('')
  const [abbreviation, setAbbreviation] = useState('')
  const [type, setType] = useState<UnitType>('Base')
  const [classification, setClassification] = useState<UnitClassification>('Quantity')
  const [description, setDescription] = useState('')
  const [dirty, setDirty] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (!open) return
    setName(unit?.name ?? '')
    setAbbreviation(unit?.abbreviation ?? '')
    setType(unit?.type ?? 'Base')
    setClassification(unit?.classification ?? 'Quantity')
    setDescription(unit?.description ?? '')
    setDirty(false)
    setErrors({})
  }, [open, unit])

  const validate = () => {
    const next: Record<string, string> = {}
    if (!name.trim()) next.name = 'Unit name is required.'
    else if (
      units.some(
        (entry) =>
          entry.id !== unit?.id &&
          entry.name.trim().toLowerCase() === name.trim().toLowerCase(),
      )
    ) {
      next.name = 'A unit with this name already exists.'
    }
    if (!abbreviation.trim()) next.abbreviation = 'Abbreviation is required.'
    else if (
      units.some(
        (entry) =>
          entry.id !== unit?.id &&
          entry.abbreviation.trim().toLowerCase() ===
            abbreviation.trim().toLowerCase(),
      )
    ) {
      next.abbreviation = 'This abbreviation is already in use.'
    }
    if (!description.trim()) next.description = 'A short description is required.'
    return next
  }

  const submit = () => {
    const next = validate()
    if (Object.keys(next).length) {
      setErrors(next)
      return
    }
    onSave({
      name: name.trim(),
      pluralName: toPlural(name),
      abbreviation: abbreviation.trim(),
      type,
      classification,
      description: description.trim(),
    })
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={mode === 'add' ? 'Add Unit' : 'Edit Unit'}
      subtitle={
        mode === 'add'
          ? 'Create a base or packaging measurement unit'
          : `${unit?.abbreviation ?? ''} · Update measurement unit`
      }
      width="lg"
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
            icon={mode === 'add' ? <Check size={14} /> : <Save size={14} />}
            onClick={submit}
          >
            {mode === 'add' ? 'Add Unit' : 'Save Changes'}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <FormSection title="Unit Information">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Unit Name" htmlFor="unitName" error={errors.name}>
              <Input
                id="unitName"
                value={name}
                onChange={(event) => {
                  setName(event.target.value)
                  setDirty(true)
                  setErrors((current) => {
                    const next = { ...current }
                    delete next.name
                    return next
                  })
                }}
                placeholder="e.g. Box"
                invalid={Boolean(errors.name)}
                autoFocus
              />
            </FormField>
            <FormField
              label="Abbreviation"
              htmlFor="unitAbbreviation"
              error={errors.abbreviation}
            >
              <Input
                id="unitAbbreviation"
                value={abbreviation}
                onChange={(event) => {
                  setAbbreviation(event.target.value)
                  setDirty(true)
                  setErrors((current) => {
                    const next = { ...current }
                    delete next.abbreviation
                    return next
                  })
                }}
                placeholder="e.g. box"
                invalid={Boolean(errors.abbreviation)}
              />
            </FormField>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <FormField label="Unit Type" htmlFor="unitType">
              <Select
                id="unitType"
                value={type}
                onChange={(event) => {
                  setType(event.target.value as UnitType)
                  setDirty(true)
                }}
              >
                {UNIT_TYPES.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField label="Unit Classification" htmlFor="unitClassification">
              <Select
                id="unitClassification"
                value={classification}
                onChange={(event) => {
                  setClassification(event.target.value as UnitClassification)
                  setDirty(true)
                }}
              >
                {UNIT_CLASSIFICATIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </Select>
            </FormField>
          </div>

          <FormField
            label="Description"
            htmlFor="unitDescription"
            error={errors.description}
            helper="Describe how this unit is used in inventory operations."
          >
            <Textarea
              id="unitDescription"
              value={description}
              onChange={(event) => {
                setDescription(event.target.value)
                setDirty(true)
                setErrors((current) => {
                  const next = { ...current }
                  delete next.description
                  return next
                })
              }}
              placeholder="e.g. A standard supplier pack containing 100 tablets."
              invalid={Boolean(errors.description)}
              className="min-h-[82px]"
            />
          </FormField>
        </FormSection>

        <div className="flex items-start gap-2.5 rounded-[12px] border border-[#E5E7EB] bg-[#FBFBFB] p-3">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-[#E8F0EB] text-[#166534]">
            <Ruler size={15} />
          </span>
          <p className="text-[11px] leading-[1.55] text-[#686868]">
            Base units describe the smallest tracked measure. Packaging units describe
            supplier packs and are linked to a base unit through a conversion rule.
            {mode === 'edit'
              ? ' Changing this unit to Base removes any conversion rule that starts from it.'
              : ''}
          </p>
        </div>
      </div>
    </Modal>
  )
}

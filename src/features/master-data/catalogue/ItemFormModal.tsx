import React, { useEffect, useMemo, useState } from 'react'
import { Check, Save } from '../../../components/ui/icons'
import { Modal } from '../../../components/ui/Modal'
import { Button } from '../../../components/ui/Button'
import { FormField, Input, Select, Textarea } from '../../../components/ui/Field'
import { FormSection } from '../shared'
import {
  ITEM_TYPES,
  STORAGE_CONDITIONS,
} from '../../../data/masterData'
import type {
  CatalogueItem,
  ItemCategory,
  ItemType,
  MeasurementUnit,
} from '../../../types'

export interface ItemFormValues {
  name: string
  code: string
  description: string
  type: ItemType
  categoryId: string
  subcategoryId: string | null
  baseUnitId: string
  packagingUnitId: string | null
  conversionFactor: number | null
  storageConditions: string
  specifications: string
}

interface ItemFormModalProps {
  open: boolean
  mode: 'add' | 'edit'
  item?: CatalogueItem
  items: CatalogueItem[]
  categories: ItemCategory[]
  units: MeasurementUnit[]
  onClose: () => void
  onSave: (values: ItemFormValues) => void
}

interface FormState {
  name: string
  code: string
  description: string
  type: string
  categoryId: string
  subcategoryId: string
  baseUnitId: string
  packagingUnitId: string
  conversionFactor: string
  storageConditions: string
  specifications: string
}

const blank: FormState = {
  name: '',
  code: '',
  description: '',
  type: 'Medication',
  categoryId: '',
  subcategoryId: '',
  baseUnitId: '',
  packagingUnitId: '',
  conversionFactor: '',
  storageConditions: STORAGE_CONDITIONS[0],
  specifications: '',
}

export function ItemFormModal({
  open,
  mode,
  item,
  items,
  categories,
  units,
  onClose,
  onSave,
}: ItemFormModalProps) {
  const [form, setForm] = useState<FormState>(blank)
  const [dirty, setDirty] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (!open) return
    setForm(
      item
        ? {
            name: item.name,
            code: item.code,
            description: item.description,
            type: item.type,
            categoryId: item.categoryId,
            subcategoryId: item.subcategoryId ?? '',
            baseUnitId: item.baseUnitId,
            packagingUnitId: item.packagingUnitId ?? '',
            conversionFactor: item.conversionFactor ? String(item.conversionFactor) : '',
            storageConditions: item.storageConditions,
            specifications: item.specifications,
          }
        : blank,
    )
    setDirty(false)
    setErrors({})
  }, [open, item])

  const set = (key: keyof FormState, value: string) => {
    setForm((current) => ({ ...current, [key]: value }))
    setDirty(true)
    setErrors((current) => {
      const next = { ...current }
      delete next[key]
      if (key === 'categoryId') delete next.subcategoryId
      if (key === 'packagingUnitId') delete next.conversionFactor
      return next
    })
  }

  const parentCategories = useMemo(
    () => categories.filter((category) => !category.parentId),
    [categories],
  )
  const subcategories = useMemo(
    () => categories.filter((category) => category.parentId === form.categoryId),
    [categories, form.categoryId],
  )
  const baseUnit = units.find((unit) => unit.id === form.baseUnitId)
  const packagingUnit = units.find((unit) => unit.id === form.packagingUnitId)
  const factorNumber = Number(form.conversionFactor)
  const preview =
    packagingUnit && baseUnit && factorNumber > 0
      ? `1 ${packagingUnit.name} = ${factorNumber.toLocaleString('en-NG')} ${
          factorNumber === 1 ? baseUnit.name : baseUnit.pluralName
        }`
      : null

  const validate = () => {
    const next: Record<string, string> = {}
    if (!form.name.trim()) next.name = 'Item name is required.'
    if (!form.code.trim()) next.code = 'Item code / SKU is required.'
    else if (
      items.some(
        (entry) =>
          entry.id !== item?.id &&
          entry.code.trim().toLowerCase() === form.code.trim().toLowerCase(),
      )
    ) {
      next.code = 'This item code / SKU is already in use.'
    }
    if (!form.type) next.type = 'Select an item type.'
    if (!form.categoryId) next.categoryId = 'Select a category.'
    if (!form.baseUnitId) next.baseUnitId = 'Select a base unit of measurement.'
    if (form.packagingUnitId) {
      if (form.packagingUnitId === form.baseUnitId) {
        next.packagingUnitId = 'Packaging unit must be different from the base unit.'
      }
      if (!form.conversionFactor.trim()) {
        next.conversionFactor = 'A conversion factor is required for a packaging unit.'
      } else if (!Number.isFinite(factorNumber) || factorNumber <= 0) {
        next.conversionFactor = 'Enter a conversion factor greater than zero.'
      }
    }
    if (!form.storageConditions.trim()) {
      next.storageConditions = 'Select the storage conditions for this item.'
    }
    return next
  }

  const submit = () => {
    const next = validate()
    if (Object.keys(next).length) {
      setErrors(next)
      return
    }
    onSave({
      name: form.name.trim(),
      code: form.code.trim().toUpperCase(),
      description: form.description.trim(),
      type: form.type as ItemType,
      categoryId: form.categoryId,
      subcategoryId: form.subcategoryId || null,
      baseUnitId: form.baseUnitId,
      packagingUnitId: form.packagingUnitId || null,
      conversionFactor: form.packagingUnitId ? factorNumber : null,
      storageConditions: form.storageConditions,
      specifications: form.specifications.trim(),
    })
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={mode === 'add' ? 'Add Item' : 'Edit Item'}
      subtitle={
        mode === 'add'
          ? 'Create a standard item record for inventory use'
          : `${item?.code ?? ''} · Update the item record`
      }
      width="xl"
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
            {mode === 'add' ? 'Add Item' : 'Save Changes'}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <FormSection title="Item Information">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Item Name" htmlFor="itemName" error={errors.name}>
              <Input
                id="itemName"
                value={form.name}
                onChange={(event) => set('name', event.target.value)}
                placeholder="e.g. Amoxicillin 250mg"
                invalid={Boolean(errors.name)}
                autoFocus
              />
            </FormField>
            <FormField label="Item Code / SKU" htmlFor="itemCode" error={errors.code}>
              <Input
                id="itemCode"
                value={form.code}
                onChange={(event) => set('code', event.target.value)}
                placeholder="e.g. MED-AMX-250"
                invalid={Boolean(errors.code)}
              />
            </FormField>
          </div>
          <FormField
            label="Description"
            htmlFor="itemDescription"
            optional
            helper="Summarise what this item is used for. Inventory stock details are managed outside the catalogue."
          >
            <Textarea
              id="itemDescription"
              value={form.description}
              onChange={(event) => set('description', event.target.value)}
              placeholder="Describe the item and its clinical use."
              className="min-h-[72px]"
            />
          </FormField>
        </FormSection>

        <FormSection title="Classification">
          <div className="grid grid-cols-3 gap-4">
            <FormField label="Item Type" htmlFor="itemType" error={errors.type}>
              <Select
                id="itemType"
                value={form.type}
                onChange={(event) => set('type', event.target.value)}
                invalid={Boolean(errors.type)}
              >
                {ITEM_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField label="Category" htmlFor="itemCategory" error={errors.categoryId}>
              <Select
                id="itemCategory"
                value={form.categoryId}
                onChange={(event) => {
                  setForm((current) => ({
                    ...current,
                    categoryId: event.target.value,
                    subcategoryId: '',
                  }))
                  setDirty(true)
                  setErrors((current) => {
                    const next = { ...current }
                    delete next.categoryId
                    return next
                  })
                }}
                placeholder="Select category"
                invalid={Boolean(errors.categoryId)}
              >
                {parentCategories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField
              label="Subcategory"
              htmlFor="itemSubcategory"
              optional
              helper={
                form.categoryId && !subcategories.length
                  ? 'This category has no subcategories.'
                  : undefined
              }
            >
              <Select
                id="itemSubcategory"
                value={form.subcategoryId}
                onChange={(event) => set('subcategoryId', event.target.value)}
                disabled={!form.categoryId || !subcategories.length}
              >
                <option value="">No subcategory</option>
                {subcategories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </Select>
            </FormField>
          </div>
        </FormSection>

        <FormSection
          title="Measurement & Packaging"
          caption="Stock quantities are managed in Inventory"
        >
          <div className="grid grid-cols-2 gap-4">
            <FormField
              label="Base Unit of Measurement"
              htmlFor="baseUnit"
              error={errors.baseUnitId}
            >
              <Select
                id="baseUnit"
                value={form.baseUnitId}
                onChange={(event) => set('baseUnitId', event.target.value)}
                placeholder="Select base unit"
                invalid={Boolean(errors.baseUnitId)}
              >
                {units
                  .filter((unit) => unit.status === 'Active')
                  .map((unit) => (
                    <option key={unit.id} value={unit.id}>
                      {unit.name} ({unit.abbreviation})
                    </option>
                  ))}
              </Select>
            </FormField>
            <FormField
              label="Packaging Unit"
              htmlFor="packagingUnit"
              optional
              error={errors.packagingUnitId}
            >
              <Select
                id="packagingUnit"
                value={form.packagingUnitId}
                onChange={(event) => {
                  setForm((current) => ({
                    ...current,
                    packagingUnitId: event.target.value,
                    conversionFactor: event.target.value ? current.conversionFactor : '',
                  }))
                  setDirty(true)
                  setErrors((current) => {
                    const next = { ...current }
                    delete next.packagingUnitId
                    if (!event.target.value) delete next.conversionFactor
                    return next
                  })
                }}
                invalid={Boolean(errors.packagingUnitId)}
              >
                <option value="">No packaging unit</option>
                {units
                  .filter(
                    (unit) => unit.status === 'Active' && unit.type === 'Packaging',
                  )
                  .map((unit) => (
                    <option key={unit.id} value={unit.id}>
                      {unit.name} ({unit.abbreviation})
                    </option>
                  ))}
              </Select>
            </FormField>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FormField
              label="Conversion Factor"
              htmlFor="conversionFactor"
              optional={!form.packagingUnitId}
              error={errors.conversionFactor}
              helper={
                form.packagingUnitId
                  ? 'How many base units are contained in one packaging unit?'
                  : 'Select a packaging unit to configure a conversion.'
              }
            >
              <Input
                id="conversionFactor"
                type="number"
                min={1}
                step="1"
                value={form.conversionFactor}
                onChange={(event) => set('conversionFactor', event.target.value)}
                placeholder="e.g. 100"
                disabled={!form.packagingUnitId}
                invalid={Boolean(errors.conversionFactor)}
              />
            </FormField>
            <div className="flex items-start pt-6">
              <div className="flex h-[46px] w-full items-center rounded-[14px] border border-[#E5E7EB] bg-[#FBFBFB] px-3.5">
                <p className="truncate text-[12px] font-medium text-[#686868]">
                  {preview ?? 'Conversion preview appears here'}
                </p>
              </div>
            </div>
          </div>
        </FormSection>

        <FormSection title="Storage & Specifications">
          <div className="grid grid-cols-2 gap-4">
            <FormField
              label="Storage Conditions"
              htmlFor="storageConditions"
              error={errors.storageConditions}
            >
              <Select
                id="storageConditions"
                value={form.storageConditions}
                onChange={(event) => set('storageConditions', event.target.value)}
                invalid={Boolean(errors.storageConditions)}
              >
                {STORAGE_CONDITIONS.map((condition) => (
                  <option key={condition} value={condition}>
                    {condition}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField
              label="Product Specifications"
              htmlFor="specifications"
              optional
            >
              <Input
                id="specifications"
                value={form.specifications}
                onChange={(event) => set('specifications', event.target.value)}
                placeholder="e.g. 250 mg capsule, strips of 10"
              />
            </FormField>
          </div>
        </FormSection>

        <p className="text-[10.5px] leading-[1.5] text-[#989898]">
          Batches, stock on hand, expiry dates and stock movements are managed in Inventory and
          are not stored in the item catalogue.
        </p>
      </div>
    </Modal>
  )
}

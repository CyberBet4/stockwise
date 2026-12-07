import React, { useEffect, useMemo, useState } from 'react'
import { Check, Save } from '../../../components/ui/icons'
import { Modal } from '../../../components/ui/Modal'
import { Button } from '../../../components/ui/Button'
import { FormField, Input, Select, Textarea } from '../../../components/ui/Field'
import { FormSection, NoticeBanner } from '../shared'
import { descendantCategoryIds } from '../masterDataUtils'
import type { ItemCategory, RecordStatus } from '../../../types'

export interface CategoryFormValues {
  name: string
  code: string
  parentId: string | null
  description: string
  status: RecordStatus
}

interface CategoryFormModalProps {
  open: boolean
  mode: 'add' | 'edit'
  category?: ItemCategory
  categories: ItemCategory[]
  onClose: () => void
  onSave: (values: CategoryFormValues) => void
}

export function CategoryFormModal({
  open,
  mode,
  category,
  categories,
  onClose,
  onSave,
}: CategoryFormModalProps) {
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [parentId, setParentId] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState<RecordStatus>('Active')
  const [dirty, setDirty] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (!open) return
    setName(category?.name ?? '')
    setCode(category?.code ?? '')
    setParentId(category?.parentId ?? '')
    setDescription(category?.description ?? '')
    setStatus(category?.status ?? 'Active')
    setDirty(false)
    setErrors({})
  }, [open, category])

  const excluded = useMemo(() => {
    if (!category) return new Set<string>()
    const ids = descendantCategoryIds(categories, category.id)
    ids.add(category.id)
    return ids
  }, [category, categories])

  const parentOptions = categories.filter((entry) => !excluded.has(entry.id))

  const validate = () => {
    const next: Record<string, string> = {}
    if (!name.trim()) next.name = 'Category name is required.'
    else if (
      categories.some(
        (entry) =>
          entry.id !== category?.id &&
          entry.name.trim().toLowerCase() === name.trim().toLowerCase() &&
          (entry.parentId ?? '') === parentId,
      )
    ) {
      next.name = 'A category with this name already exists under the same parent.'
    }
    if (!code.trim()) next.code = 'Category code is required.'
    else if (
      categories.some(
        (entry) =>
          entry.id !== category?.id &&
          entry.code.trim().toLowerCase() === code.trim().toLowerCase(),
      )
    ) {
      next.code = 'This category code is already in use.'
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
      code: code.trim().toUpperCase(),
      parentId: parentId || null,
      description: description.trim(),
      status,
    })
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={mode === 'add' ? 'Add Category' : 'Edit Category'}
      subtitle={
        mode === 'add'
          ? 'Create a parent category or subcategory'
          : `${category?.code ?? ''} · Update category details`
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
            {mode === 'add' ? 'Add Category' : 'Save Changes'}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <FormSection title="Category Information">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Category Name" htmlFor="categoryName" error={errors.name}>
              <Input
                id="categoryName"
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
                placeholder="e.g. Antibiotics"
                invalid={Boolean(errors.name)}
                autoFocus
              />
            </FormField>
            <FormField label="Category Code" htmlFor="categoryCode" error={errors.code}>
              <Input
                id="categoryCode"
                value={code}
                onChange={(event) => {
                  setCode(event.target.value)
                  setDirty(true)
                  setErrors((current) => {
                    const next = { ...current }
                    delete next.code
                    return next
                  })
                }}
                placeholder="e.g. PHA-ANT"
                invalid={Boolean(errors.code)}
              />
            </FormField>
          </div>

          <FormField
            label="Parent Category"
            htmlFor="categoryParent"
            optional
            helper="Leave empty to create a top-level category."
          >
            <Select
              id="categoryParent"
              value={parentId}
              onChange={(event) => {
                setParentId(event.target.value)
                setDirty(true)
              }}
            >
              <option value="">No parent (top-level category)</option>
              {parentOptions.map((entry) => {
                const parent = categories.find((item) => item.id === entry.parentId)
                return (
                  <option key={entry.id} value={entry.id}>
                    {parent ? `${parent.name} › ${entry.name}` : entry.name}
                  </option>
                )
              })}
            </Select>
          </FormField>

          <FormField
            label="Description"
            htmlFor="categoryDescription"
            error={errors.description}
            helper="Explain which items belong in this category so records stay consistent."
          >
            <Textarea
              id="categoryDescription"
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
              placeholder="Describe the category's scope."
              invalid={Boolean(errors.description)}
              className="min-h-[86px]"
            />
          </FormField>

          <FormField label="Status" htmlFor="categoryStatus">
            <Select
              id="categoryStatus"
              value={status}
              onChange={(event) => {
                setStatus(event.target.value as RecordStatus)
                setDirty(true)
              }}
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </Select>
          </FormField>
        </FormSection>

        {category && category.parentId === null ? (
          <NoticeBanner tone="info" title="Parent category behaviour">
            Subcategories inherit the parent's classification for reporting. Deactivating this
            category also hides its subcategories from new item records.
          </NoticeBanner>
        ) : null}
      </div>
    </Modal>
  )
}

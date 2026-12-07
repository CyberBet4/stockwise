import type React from 'react'

export type FilterTone = 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'muted' | 'brand'
export type FilterOptionDisplay = 'text' | 'status' | 'user' | 'facility'

export interface FilterOption {
  value: string
  label: string
  description?: string
  initials?: string
  tone?: FilterTone
}

export interface FilterCategoryConfig {
  value: string
  label: string
  icon: React.ReactNode
  options: FilterOption[]
  display?: FilterOptionDisplay
  searchable?: boolean
  searchPlaceholder?: string
  emptyMessage?: string
  panelWidth?: number
}

export type FilterSelectionMap = Record<string, string[]>

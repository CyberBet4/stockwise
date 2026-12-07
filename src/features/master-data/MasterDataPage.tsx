import React from 'react'
import { ItemCatalogueScreen } from './catalogue/ItemCatalogueScreen'
import { CategoriesScreen } from './categories/CategoriesScreen'
import { UnitsScreen } from './units/UnitsScreen'
import { FacilitiesScreen } from './registry/FacilitiesScreen'
import type {
  CatalogueItem,
  ItemCategory,
  MasterDataTab,
  MeasurementUnit,
  OrganisationRecord,
  RegisteredFacility,
  UnitConversion,
} from '../../types'

interface MasterDataPageProps {
  tab: MasterDataTab
  onTabChange: (tab: MasterDataTab) => void
  items: CatalogueItem[]
  categories: ItemCategory[]
  units: MeasurementUnit[]
  conversions: UnitConversion[]
  organisations: OrganisationRecord[]
  facilities: RegisteredFacility[]
  setItems: React.Dispatch<React.SetStateAction<CatalogueItem[]>>
  setCategories: React.Dispatch<React.SetStateAction<ItemCategory[]>>
  setUnits: React.Dispatch<React.SetStateAction<MeasurementUnit[]>>
  setConversions: React.Dispatch<React.SetStateAction<UnitConversion[]>>
  setOrganisations: React.Dispatch<React.SetStateAction<OrganisationRecord[]>>
  setFacilities: React.Dispatch<React.SetStateAction<RegisteredFacility[]>>
}

export function MasterDataPage({
  tab,
  onTabChange,
  items,
  categories,
  units,
  conversions,
  organisations,
  facilities,
  setItems,
  setCategories,
  setUnits,
  setConversions,
  setOrganisations,
  setFacilities,
}: MasterDataPageProps) {
  if (tab === 'Item Catalogue') {
    return (
      <ItemCatalogueScreen
        tab={tab}
        onTabChange={onTabChange}
        items={items}
        categories={categories}
        units={units}
        setItems={setItems}
      />
    )
  }

  if (tab === 'Categories & Classifications') {
    return (
      <CategoriesScreen
        tab={tab}
        onTabChange={onTabChange}
        categories={categories}
        items={items}
        setCategories={setCategories}
      />
    )
  }

  if (tab === 'Units of Measurement') {
    return (
      <UnitsScreen
        tab={tab}
        onTabChange={onTabChange}
        units={units}
        conversions={conversions}
        items={items}
        setUnits={setUnits}
        setConversions={setConversions}
      />
    )
  }

  return (
    <FacilitiesScreen
      tab={tab}
      onTabChange={onTabChange}
      facilities={facilities}
      organisations={organisations}
      setFacilities={setFacilities}
      setOrganisations={setOrganisations}
    />
  )
}

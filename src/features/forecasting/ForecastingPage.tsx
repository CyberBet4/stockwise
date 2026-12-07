import React, { useState } from 'react'
import { OverviewScreen } from './OverviewScreen'
import { DemandForecastingScreen } from './DemandForecastingScreen'
import { StockDepletionScreen } from './StockDepletionScreen'
import { ReplenishmentScreen } from './ReplenishmentScreen'
import { ExpiryForecastScreen } from './ExpiryForecastScreen'
import { ForecastReportsScreen } from './ForecastReportsScreen'
import type { ForecastingTab } from '../../types'

interface ForecastingPageProps {
  tab: ForecastingTab
  onTabChange: (tab: ForecastingTab) => void
}

export function ForecastingPage({ tab, onTabChange }: ForecastingPageProps) {
  const [plannedReplenishment, setPlannedReplenishment] = useState<string[]>([])

  const togglePlanned = (itemId: string) => {
    setPlannedReplenishment((current) =>
      current.includes(itemId)
        ? current.filter((id) => id !== itemId)
        : [...current, itemId],
    )
  }

  if (tab === 'Demand Forecasting') {
    return <DemandForecastingScreen onOpenTab={onTabChange} />
  }

  if (tab === 'Stock Depletion Forecast') {
    return <StockDepletionScreen onOpenTab={onTabChange} />
  }

  if (tab === 'Replenishment Forecast') {
    return (
      <ReplenishmentScreen
        planned={plannedReplenishment}
        onTogglePlanned={togglePlanned}
        onOpenTab={onTabChange}
      />
    )
  }

  if (tab === 'Expiry Forecast') {
    return <ExpiryForecastScreen onOpenTab={onTabChange} />
  }

  if (tab === 'Forecast Reports') {
    return <ForecastReportsScreen onOpenTab={onTabChange} />
  }

  return <OverviewScreen onOpenTab={onTabChange} />
}

import React from 'react'
import { PageHeader } from '../../components/layout/PageHeader'
import { SecondaryTabs } from '../../components/ui/SecondaryTabs'
import type { ForecastingTab } from '../../types'
import { formatLongDate } from './forecastingUtils'
import { FORECAST_REFERENCE_DATE } from '../../data/forecasting'

export const FORECASTING_TABS: ForecastingTab[] = [
  'Forecasting Overview',
  'Demand Forecasting',
  'Stock Depletion Forecast',
  'Replenishment Forecast',
  'Expiry Forecast',
  'Forecast Reports',
]

export const FORECASTING_DESCRIPTIONS: Record<ForecastingTab, string> = {
  'Forecasting Overview':
    'Forecast demand, anticipate stockouts and identify replenishment and expiry risks.',
  'Demand Forecasting':
    'Compare historical consumption with predicted demand to plan for upcoming needs.',
  'Stock Depletion Forecast':
    'See when current stock is expected to run out and which items are at risk.',
  'Replenishment Forecast':
    'Plan reorder dates and quantities based on forecast demand and lead times.',
  'Expiry Forecast':
    'Identify batches that may expire before they are consumed.',
  'Forecast Reports':
    'Review and export forecast summaries for demand, depletion, replenishment and expiry.',
}

interface ForecastingHeaderProps {
  tab: ForecastingTab
  onTabChange?: (tab: ForecastingTab) => void
  actions?: React.ReactNode
}

export function ForecastingHeader({ tab, onTabChange, actions }: ForecastingHeaderProps) {
  return (
    <PageHeader
      breadcrumb={['Workspace', 'Forecasting', tab]}
      title={tab}
      description={`${FORECASTING_DESCRIPTIONS[tab]} Forecast reference date: ${formatLongDate(
        FORECAST_REFERENCE_DATE,
      )}.`}
      actions={actions}
    >
      {onTabChange ? (
        <SecondaryTabs
          tabs={FORECASTING_TABS}
          value={tab}
          onChange={onTabChange}
          ariaLabel="Forecasting sections"
        />
      ) : null}
    </PageHeader>
  )
}

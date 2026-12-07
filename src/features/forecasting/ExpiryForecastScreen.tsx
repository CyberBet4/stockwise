import React, { useMemo, useState } from 'react'
import { CalendarDays, Eye, ShieldAlert, Star } from '../../components/ui/icons'
import { ForecastingHeader } from './ForecastingHeader'
import { SummaryCard } from '../../components/layout/PageHeader'
import { StatusBadge } from '../../components/ui/Badge'
import { SearchInput, FilterSelect } from '../../components/ui/Field'
import { Button } from '../../components/ui/Button'
import { ActionMenu } from '../../components/ui/ActionMenu'
import { Table, TableEmpty, TableShell, Td, Th, Tr, RowActionButton } from '../../components/tables/Table'
import { Pagination } from '../../components/tables/Pagination'
import { BarChart } from '../../components/charts/Charts'
import { useToast } from '../../components/feedback/ToastProvider'
import { FORECAST_CATEGORIES, FORECAST_LOCATIONS, SEED_EXPIRY_BATCHES, SEED_FORECAST_ITEMS } from '../../data/forecasting'
import type { ExpiryRisk, ForecastingTab } from '../../types'
import {
  expiryAtRiskQuantity,
  expiryDaysUntil,
  expiryPotentialLoss,
  expiryRisk,
  formatCompactCurrency,
  formatCurrency,
  formatLongDate,
  formatNumber,
  monthlyExpiryRisk,
} from './forecastingUtils'
import { SectionCard } from '../integrations/shared'
import { ExpiryBatchDetailsModal } from './ForecastModals'

interface ExpiryForecastScreenProps {
  onOpenTab: (tab: ForecastingTab) => void
}

const RISK_OPTIONS: ExpiryRisk[] = ['Expired', 'Critical', 'High', 'Medium', 'Low']

export function ExpiryForecastScreen({ onOpenTab }: ExpiryForecastScreenProps) {
  const { toast } = useToast()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [location, setLocation] = useState('')
  const [risk, setRisk] = useState('')
  const [page, setPage] = useState(1)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [flagged, setFlagged] = useState<string[]>([])
  const pageSize = 8

  const items = SEED_FORECAST_ITEMS
  const batches = SEED_EXPIRY_BATCHES

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return [...batches]
      .filter((batch) => {
        const matchesQuery =
          !q ||
          batch.itemName.toLowerCase().includes(q) ||
          batch.sku.toLowerCase().includes(q) ||
          batch.batch.toLowerCase().includes(q)
        const matchesCategory = !category || batch.category === category
        const matchesLocation = !location || batch.location === location
        const matchesRisk = !risk || expiryRisk(batch) === risk
        return matchesQuery && matchesCategory && matchesLocation && matchesRisk
      })
      .sort((a, b) => expiryDaysUntil(a) - expiryDaysUntil(b))
  }, [batches, query, category, location, risk])

  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, pageCount)
  const pageRows = filtered.slice((safePage - 1) * pageSize, safePage * pageSize)
  const selected = batches.find((batch) => batch.id === selectedId)

  const upcoming = batches.filter((batch) => {
    const days = expiryDaysUntil(batch)
    return days >= 0 && days <= 90
  })
  const nearExpiryStock = upcoming.reduce((total, batch) => total + batch.quantity, 0)
  const atRiskUnits = batches.reduce(
    (total, batch) => total + expiryAtRiskQuantity(batch, items),
    0,
  )
  const potentialLoss = batches.reduce(
    (total, batch) =>
      total + expiryPotentialLoss(batch, expiryAtRiskQuantity(batch, items)),
    0,
  )
  const expiring30 = batches.filter((batch) => {
    const days = expiryDaysUntil(batch)
    return days >= 0 && days <= 30
  }).length

  const monthlyRisk = useMemo(() => monthlyExpiryRisk(batches, items), [batches, items])
  const flaggedCount = flagged.length

  const flagBatch = (batchId: string, name: string) => {
    setFlagged((current) =>
      current.includes(batchId) ? current : [...current, batchId],
    )
    toast({
      title: 'Flagged for redistribution',
      message: `${name} was added to the redistribution review list.`,
    })
  }

  return (
    <div className="flex flex-col gap-4">
      <ForecastingHeader
        tab="Expiry Forecast"
        onTabChange={onOpenTab}
        actions={
          <Button
            variant="secondary"
            size="default"
            icon={<CalendarDays size={15} />}
            onClick={() => onOpenTab('Forecast Reports')}
          >
            Expiry Report
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        <SummaryCard
          label="Upcoming Expiries"
          value={upcoming.length}
          accent="warning"
          caption="Batches expiring within 90 days"
        />
        <SummaryCard
          label="Near-Expiry Stock"
          value={formatNumber(nearExpiryStock)}
          caption="Units in batches expiring within 90 days"
        />
        <SummaryCard
          label="Estimated Stock at Risk"
          value={formatNumber(atRiskUnits)}
          accent="danger"
          caption="Units unlikely to be consumed in time"
        />
        <SummaryCard
          label="Potential Expiry Loss"
          value={formatCompactCurrency(potentialLoss)}
          accent="danger"
          caption="At-risk units at unit cost"
        />
        <SummaryCard
          label="Expiring in 30 Days"
          value={expiring30}
          accent="danger"
          caption="Batches requiring immediate review"
        />
      </div>

      <SectionCard
        title="Stock at Risk by Expiry Month"
        description="Estimated quantity at risk grouped by expiry month."
        bodyClassName="px-4 pb-4 pt-3"
      >
        {monthlyRisk.length ? (
          <>
            <BarChart
              labels={monthlyRisk.map((entry) => entry.label)}
              values={monthlyRisk.map((entry) => entry.value)}
              tone="warning"
              height={190}
              valueFormatter={(value) => formatNumber(value)}
            />
            <p className="mt-1 text-[10.5px] text-[#989898]">
              Estimated quantity at risk assumes average historical consumption continues until
              each batch expires.
            </p>
          </>
        ) : (
          <p className="py-10 text-center text-[12px] text-[#989898]">
            No expiry batches recorded.
          </p>
        )}
      </SectionCard>

      <div className="flex flex-wrap items-end gap-3 rounded-[12px] border border-[#E2E8F0] bg-white p-3">
        <SearchInput
          value={query}
          onChange={(value) => {
            setQuery(value)
            setPage(1)
          }}
          placeholder="Search item, SKU or batch"
          ariaLabel="Search expiry forecast"
          className="w-[260px]"
        />
        <FilterSelect
          value={category}
          onChange={(value) => {
            setCategory(value)
            setPage(1)
          }}
          options={FORECAST_CATEGORIES.map((value) => ({ value, label: value }))}
          placeholder="All categories"
          ariaLabel="Filter by category"
          className="w-[180px]"
        />
        <FilterSelect
          value={location}
          onChange={(value) => {
            setLocation(value)
            setPage(1)
          }}
          options={FORECAST_LOCATIONS.map((value) => ({ value, label: value }))}
          placeholder="All locations"
          ariaLabel="Filter by location"
          className="w-[180px]"
        />
        <FilterSelect
          value={risk}
          onChange={(value) => {
            setRisk(value)
            setPage(1)
          }}
          options={RISK_OPTIONS.map((value) => ({ value, label: value }))}
          placeholder="All risk levels"
          ariaLabel="Filter by expiry risk"
          className="w-[160px]"
        />
        {flaggedCount ? (
          <span className="ml-auto inline-flex items-center gap-1.5 text-[11px] font-medium text-[#A16207]">
            <Star size={13} />
            {flaggedCount} flagged for redistribution
          </span>
        ) : null}
      </div>

      <TableShell>
        <Table>
          <thead>
            <tr>
              <Th className="w-[20%]">Item Name</Th>
              <Th className="w-[12%]">Batch Number</Th>
              <Th className="w-[10%]">Current Qty</Th>
              <Th className="w-[12%]">Expiry Date</Th>
              <Th className="w-[11%]">Days Until Expiry</Th>
              <Th className="w-[13%]">Est. Qty at Risk</Th>
              <Th className="w-[10%]" align="center">
                Risk Status
              </Th>
              <Th className="w-[6%]" align="center">
                <span className="sr-only">Actions</span>
              </Th>
            </tr>
          </thead>
          <tbody>
            {pageRows.length ? (
              pageRows.map((batch) => {
                const days = expiryDaysUntil(batch)
                const atRisk = expiryAtRiskQuantity(batch, items)
                const isFlagged = flagged.includes(batch.id)
                return (
                  <Tr key={batch.id}>
                    <Td>
                      <button
                        type="button"
                        onClick={() => setSelectedId(batch.id)}
                        className="block max-w-full truncate text-left text-[12.5px] font-semibold text-[#1E1E1E] hover:text-[#166534]"
                        title={batch.itemName}
                      >
                        {batch.itemName}
                      </button>
                      <span className="mt-0.5 block truncate text-[10.5px] text-[#989898]">
                        {batch.category} · {batch.location}
                      </span>
                    </Td>
                    <Td className="text-[11.5px]">
                      <span className="block truncate">{batch.batch}</span>
                    </Td>
                    <Td className="text-[12px]">{formatNumber(batch.quantity)}</Td>
                    <Td className="whitespace-nowrap text-[11.5px]">
                      {formatLongDate(batch.expiryDate)}
                    </Td>
                    <Td className={`text-[12px] ${days <= 30 ? 'font-semibold text-[#B91C1C]' : ''}`}>
                      {days < 0 ? 'Expired' : `${days} days`}
                    </Td>
                    <Td className="text-[12px] font-semibold text-[#1E1E1E]">
                      {formatNumber(atRisk)}
                      <span className="mt-0.5 block text-[10px] font-medium text-[#989898]">
                        {formatCurrency(expiryPotentialLoss(batch, atRisk))} loss
                      </span>
                    </Td>
                    <Td align="center">
                      <StatusBadge status={expiryRisk(batch)} />
                    </Td>
                    <Td align="center">
                      <ActionMenu
                        ariaLabel={`Actions for ${batch.itemName} batch ${batch.batch}`}
                        trigger={<RowActionButton onClick={() => {}} />}
                        items={[
                          {
                            label: 'View Details',
                            icon: <Eye size={15} />,
                            onSelect: () => setSelectedId(batch.id),
                          },
                          {
                            label: isFlagged ? 'Flagged for Redistribution' : 'Flag for Redistribution',
                            icon: <Star size={15} />,
                            disabled: isFlagged,
                            hint: isFlagged ? 'This batch is already flagged.' : undefined,
                            onSelect: () => flagBatch(batch.id, batch.itemName),
                          },
                        ]}
                      />
                    </Td>
                  </Tr>
                )
              })
            ) : (
              <TableEmpty
                colSpan={8}
                title="No expiry batches match your filters"
                description="Try a different item, category, location or risk level."
              />
            )}
          </tbody>
        </Table>
        <Pagination
          page={safePage}
          pageSize={pageSize}
          total={filtered.length}
          onPageChange={setPage}
          itemLabel="batches"
        />
      </TableShell>

      <div className="flex items-start gap-2.5 rounded-[12px] border border-[#FDE68A] bg-[#FFFBEB] p-3 text-[#A16207]">
        <ShieldAlert size={15} className="mt-0.5 shrink-0" />
        <p className="text-[11px] leading-[1.5]">
          Quantity at risk is the batch quantity minus expected consumption until expiry, based on
          average daily use. Risk bands: expired, critical ≤30 days, high ≤60 days, medium ≤120
          days, low &gt;120 days. This is a sample projection, not a live expiry engine.
        </p>
      </div>

      {selected ? (
        <ExpiryBatchDetailsModal
          open={Boolean(selectedId)}
          batch={selected}
          items={items}
          onClose={() => setSelectedId(null)}
        />
      ) : null}
    </div>
  )
}

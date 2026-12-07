import React from 'react'
import { Activity as ActivityIcon, Clock3, Lock, Monitor, User, Layers } from '../../../components/ui/icons'
import { Modal } from '../../../components/ui/Modal'
import { Button } from '../../../components/ui/Button'
import { StatusBadge } from '../../../components/ui/Badge'
import { formatDateTime } from '../../../lib/utils'
import type { Activity } from '../../../types'

interface ActivityDetailsModalProps {
  open: boolean
  activity: Activity
  onClose: () => void
}

export function ActivityDetailsModal({
  open,
  activity,
  onClose,
}: ActivityDetailsModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Activity Details"
      subtitle={activity.id.replace('act-', 'ACT-').toUpperCase()}
      width="md"
      footer={
        <Button variant="secondary" size="compact" fullWidth onClick={onClose}>
          Close
        </Button>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-start gap-3 rounded-[12px] border border-[#E5E7EB] bg-[#FBFBFB] p-3.5">
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] ${
              activity.status === 'Failed'
                ? 'bg-[#FEE2E2] text-[#B91C1C]'
                : activity.status === 'Warning'
                  ? 'bg-[#FEF3C7] text-[#A16207]'
                  : 'bg-[#E8F0EB] text-[#166534]'
            }`}
          >
            <ActivityIcon size={19} strokeWidth={1.8} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-[15px] font-semibold text-[#1E1E1E]">{activity.activity}</h3>
              <StatusBadge status={activity.status} />
            </div>
            <p className="mt-0.5 text-[11.5px] text-[#686868]">{activity.description}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-5 gap-y-3 rounded-[12px] border border-[#EEEFF2] p-3.5">
          <Detail icon={<User size={13} />} label="User" value={activity.user} />
          <Detail
            icon={<Clock3 size={13} />}
            label="Date and time"
            value={formatDateTime(activity.timestamp)}
          />
          <Detail icon={<Layers size={13} />} label="Module" value={activity.module} />
          <Detail icon={<Monitor size={13} />} label="IP address" value={activity.ip} />
          <Detail label="Outcome" value={activity.status} />
          <Detail label="Activity type" value={activity.activity} />
        </div>

        <section>
          <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#989898]">
            Description
          </h4>
          <div className="rounded-[10px] border border-[#EEEFF2] bg-white px-3 py-2.5 text-[12px] leading-[1.55] text-[#4B4B4B]">
            {activity.description}
          </div>
        </section>

        {activity.metadata?.length ? (
          <section>
            <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#989898]">
              Relevant details
            </h4>
            <div className="overflow-hidden rounded-[10px] border border-[#EEEFF2]">
              {activity.metadata.map((item) => (
                <div
                  key={item.label}
                  className="flex items-start justify-between gap-4 border-b border-[#EFEFF3] px-3 py-2 last:border-b-0"
                >
                  <span className="text-[11px] font-medium text-[#686868]">{item.label}</span>
                  <span className="text-right text-[11.5px] font-medium text-[#1E1E1E]">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        <div className="flex items-center gap-2 rounded-[10px] border border-[#E5E7EB] bg-[#FBFBFB] px-3 py-2">
          <Lock size={13} className="shrink-0 text-[#989898]" />
          <p className="text-[10.5px] leading-[1.45] text-[#686868]">
            Activity logs are read-only. Entries cannot be edited or deleted from this view.
          </p>
        </div>
      </div>
    </Modal>
  )
}

function Detail({
  icon,
  label,
  value,
}: {
  icon?: React.ReactNode
  label: string
  value: string
}) {
  return (
    <div className="min-w-0">
      <p className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.04em] text-[#989898]">
        {icon}
        {label}
      </p>
      <p className="mt-1 truncate text-[12px] font-medium text-[#1E1E1E]" title={value}>
        {value}
      </p>
    </div>
  )
}

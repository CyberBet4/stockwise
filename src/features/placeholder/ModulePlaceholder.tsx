import { ArrowRight, Boxes, ShieldCheck } from '../../components/ui/icons'
import { PageHeader } from '../../components/layout/PageHeader'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'

interface ModulePlaceholderProps {
  title: string
  onGoToUserManagement: () => void
}

const adminModules = new Set([
  'Warehouse & Quality Management',
  'Inventory Intelligence & Action Management',
  'Integration & Offline Sync Management',
])

export function ModulePlaceholder({ title, onGoToUserManagement }: ModulePlaceholderProps) {
  const isAdminModule = adminModules.has(title)
  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        breadcrumb={isAdminModule ? ['Admin', title] : ['Workspace', title]}
        title={title}
        description={
          isAdminModule
            ? 'This Admin module is part of the StockWise roadmap and is not included in this User Management prototype.'
            : 'This area of StockWise is outside the scope of the current User Management prototype.'
        }
        actions={
          <Button
            variant="secondary"
            size="default"
            iconRight={<ArrowRight size={15} />}
            onClick={onGoToUserManagement}
          >
            Go to User Management
          </Button>
        }
      />

      <div className="flex min-h-[440px] items-center justify-center rounded-[16px] border border-dashed border-[#D6DDD9] bg-white/60 p-8">
        <div className="max-w-[460px] text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-[14px] bg-[#E8F0EB] text-[#166534]">
            {isAdminModule ? <Boxes size={22} strokeWidth={1.8} /> : <ShieldCheck size={22} />}
          </span>
          <div className="mt-4 flex justify-center">
            <Badge tone="neutral" variant="tag">
              Planned module
            </Badge>
          </div>
          <h2 className="mt-3 text-[16px] font-semibold text-[#1E1E1E]">
            This module is not part of the current build
          </h2>
          <p className="mt-2 text-[12px] leading-[1.6] text-[#686868]">
            The Admin navigation structure is in place so the information architecture is clear.
            <span className="font-semibold text-[#4B4B4B]"> User Management</span> and
            <span className="font-semibold text-[#4B4B4B]"> Master Data Management</span> are
            fully designed in this prototype.
          </p>
          <div className="mt-5 flex items-center justify-center gap-2 text-[11px] text-[#989898]">
            <span className="h-1 w-1 rounded-full bg-[#B9B9B9]" />
            No functionality is implemented for this destination
          </div>
        </div>
      </div>
    </div>
  )
}

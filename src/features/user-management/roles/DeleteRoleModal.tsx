import { ConfirmModal } from '../../../components/ui/ConfirmModal'
import type { Role } from '../../../types'

interface DeleteRoleModalProps {
  open: boolean
  role?: Role
  assignedCount: number
  onClose: () => void
  onConfirm: () => void
}

export function DeleteRoleModal({
  open,
  role,
  assignedCount,
  onClose,
  onConfirm,
}: DeleteRoleModalProps) {
  const isSystem = role?.type === 'System Role'
  const blocked = isSystem || assignedCount > 0
  const reason = isSystem
    ? 'System roles are protected by StockWise and cannot be deleted.'
    : assignedCount > 0
      ? `${assignedCount} ${assignedCount === 1 ? 'user is' : 'users are'} assigned to this role. Reassign ${assignedCount === 1 ? 'this user' : 'these users'} before the role can be removed.`
      : ''

  return (
    <ConfirmModal
      open={open}
      onClose={onClose}
      onConfirm={onConfirm}
      title="Delete Role?"
      message="Are you sure you want to delete this role? Users assigned to this role must be reassigned before the role can be removed."
      confirmLabel="Delete Role"
      tone="danger"
      disabled={blocked}
    >
      {blocked ? (
        <div className="mt-3 w-full rounded-[10px] border border-[#F4BCBC] bg-[#FEF2F2] px-3 py-2.5 text-left">
          <p className="text-[11px] font-semibold text-[#B91C1C]">Deletion unavailable</p>
          <p className="mt-1 text-[11px] leading-[1.5] text-[#686868]">{reason}</p>
        </div>
      ) : null}
    </ConfirmModal>
  )
}

import {
  Building2,
  Clock3,
  Hospital,
  MapPin,
  Pencil,
  Users,
  Warehouse,
} from '../../../components/ui/icons'
import { Modal } from '../../../components/ui/Modal'
import { Button } from '../../../components/ui/Button'
import { Badge, StatusBadge } from '../../../components/ui/Badge'
import {
  DetailList,
  DetailRow,
  InfoTile,
  LinkedRecordList,
  RecordHeader,
} from '../shared'
import { formatDate } from '../../../lib/utils'
import type {
  OrganisationRecord,
  RegisteredFacility,
} from '../../../types'

interface FacilityDetailsModalProps {
  open: boolean
  facility: RegisteredFacility
  facilities: RegisteredFacility[]
  organisations: OrganisationRecord[]
  onClose: () => void
  onEdit: () => void
}

export function FacilityDetailsModal({
  open,
  facility,
  facilities,
  organisations,
  onClose,
  onEdit,
}: FacilityDetailsModalProps) {
  const organisation = organisations.find(
    (entry) => entry.id === facility.organisationId,
  )
  const parent = facilities.find((entry) => entry.id === facility.parentFacilityId)
  const children = facilities.filter(
    (entry) => entry.parentFacilityId === facility.id,
  )
  const HeaderIcon =
    facility.type === 'Hospital'
      ? Hospital
      : facility.type === 'Warehouse & Store'
        ? Warehouse
        : Building2

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Facility Details"
      subtitle={facility.code}
      width="xl"
      footer={
        <>
          <Button variant="secondary" size="compact" className="flex-1" onClick={onClose}>
            Close
          </Button>
          <Button
            variant="primary"
            size="compact"
            className="flex-1"
            icon={<Pencil size={14} />}
            onClick={onEdit}
          >
            Edit Facility
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <RecordHeader
          icon={<HeaderIcon size={21} strokeWidth={1.8} />}
          title={facility.name}
          subtitle={facility.description || 'No description recorded for this facility.'}
          badges={
            <>
              <Badge tone="brand" variant="tag">
                {facility.type}
              </Badge>
              <Badge tone="neutral" variant="tag">
                {facility.code}
              </Badge>
              <StatusBadge status={facility.status} />
            </>
          }
        />

        <div className="grid grid-cols-3 gap-3">
          <InfoTile
            icon={<Users size={13} />}
            label="Assigned users"
            value={`${facility.assignedUsers} users`}
          />
          <InfoTile
            icon={<MapPin size={13} />}
            label="Location"
            value={`${facility.city}, ${facility.state}`}
          />
          <InfoTile
            icon={<Clock3 size={13} />}
            label="Last updated"
            value={formatDate(facility.updatedAt)}
          />
        </div>

        <section>
          <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#989898]">
            Facility Information
          </h4>
          <DetailList>
            <DetailRow label="Facility Name" value={facility.name} />
            <DetailRow label="Facility Code" value={facility.code} />
            <DetailRow label="Facility Type" value={facility.type} />
            <DetailRow
              label="Parent Organisation"
              value={organisation?.name ?? 'Not linked'}
            />
            <DetailRow
              label="Parent Facility"
              value={parent ? `${parent.name} (${parent.code})` : 'None'}
            />
          </DetailList>
        </section>

        <section>
          <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#989898]">
            Location Information
          </h4>
          <DetailList>
            <DetailRow label="Country" value={facility.country} />
            <DetailRow label="State" value={facility.state} />
            <DetailRow label="Local Government Area" value={facility.lga} />
            <DetailRow label="City" value={facility.city} />
            <DetailRow label="Address" value={facility.address} />
          </DetailList>
        </section>

        <section>
          <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#989898]">
            Contact Information
          </h4>
          <DetailList>
            <DetailRow label="Contact Person" value={facility.contactPerson} />
            <DetailRow label="Phone Number" value={facility.phone} />
            <DetailRow label="Email Address" value={facility.email} />
          </DetailList>
        </section>

        <section>
          <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#989898]">
            Additional Information
          </h4>
          <DetailList>
            <DetailRow
              label="Description"
              value={facility.description || 'No description recorded.'}
            />
            <DetailRow label="Status" value={<StatusBadge status={facility.status} />} />
            <DetailRow label="Last Updated" value={formatDate(facility.updatedAt)} />
          </DetailList>
        </section>

        <section>
          <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#989898]">
            Child Facilities ({children.length})
          </h4>
          <LinkedRecordList
            items={children.map((child) => ({
              id: child.id,
              primary: child.name,
              secondary: child.code,
            }))}
            empty="This facility has no child facilities."
          />
        </section>
      </div>
    </Modal>
  )
}

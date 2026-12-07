import { Building2, MapPin, Pencil, Users } from '../../../components/ui/icons'
import { Modal } from '../../../components/ui/Modal'
import { Button } from '../../../components/ui/Button'
import { Badge } from '../../../components/ui/Badge'
import {
  DetailList,
  DetailRow,
  InfoTile,
  LinkedRecordList,
  RecordHeader,
} from '../shared'
import type { OrganisationRecord, RegisteredFacility } from '../../../types'

interface OrganisationDetailsModalProps {
  open: boolean
  organisation: OrganisationRecord
  facilities: RegisteredFacility[]
  onClose: () => void
  onEdit: () => void
}

export function OrganisationDetailsModal({
  open,
  organisation,
  facilities,
  onClose,
  onEdit,
}: OrganisationDetailsModalProps) {
  const ownedFacilities = facilities.filter(
    (facility) => facility.organisationId === organisation.id,
  )
  const assignedUsers = ownedFacilities.reduce(
    (sum, facility) => sum + facility.assignedUsers,
    0,
  )

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Organisation Details"
      subtitle={organisation.code}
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
            Edit Organisation
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <RecordHeader
          icon={<Building2 size={21} strokeWidth={1.8} />}
          title={organisation.name}
          subtitle={organisation.description || 'No description recorded for this organisation.'}
          badges={
            <>
              <Badge tone="brand" variant="tag">
                {organisation.type}
              </Badge>
              <Badge tone="neutral" variant="tag">
                {organisation.code}
              </Badge>
            </>
          }
        />

        <div className="grid grid-cols-3 gap-3">
          <InfoTile
            icon={<Building2 size={13} />}
            label="Facilities"
            value={ownedFacilities.length}
          />
          <InfoTile
            icon={<Users size={13} />}
            label="Assigned users"
            value={`${assignedUsers} users`}
          />
          <InfoTile
            icon={<MapPin size={13} />}
            label="Location"
            value={organisation.location}
          />
        </div>

        <section>
          <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#989898]">
            Organisation Information
          </h4>
          <DetailList>
            <DetailRow label="Organisation Name" value={organisation.name} />
            <DetailRow label="Organisation Code" value={organisation.code} />
            <DetailRow label="Organisation Type" value={organisation.type} />
            <DetailRow label="Location" value={organisation.location} />
            <DetailRow
              label="Description"
              value={organisation.description || 'No description recorded.'}
            />
          </DetailList>
        </section>

        <section>
          <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#989898]">
            Contact Information
          </h4>
          <DetailList>
            <DetailRow label="Contact Person" value={organisation.contactPerson} />
            <DetailRow label="Phone Number" value={organisation.phone} />
            <DetailRow label="Email Address" value={organisation.email} />
          </DetailList>
        </section>

        <section>
          <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#989898]">
            Registered Facilities ({ownedFacilities.length})
          </h4>
          <LinkedRecordList
            items={ownedFacilities.map((facility) => ({
              id: facility.id,
              primary: facility.name,
              secondary: facility.code,
            }))}
            empty="No facilities are registered under this organisation."
          />
        </section>
      </div>
    </Modal>
  )
}

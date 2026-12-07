import { useState } from 'react'
import { Clock, Plus } from 'lucide-react'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Button } from '../../../components/ui/Button'
import { Tabs } from '../../../components/ui/Tabs'
import { Skeleton } from '../../../components/ui/Skeleton'
import { EmptyState } from '../../../components/ui/EmptyState'
import { Modal } from '../../../components/ui/Modal'
import { useFollowUps, useUpdateFollowUpStatus } from '../hooks/useFollowUps'
import { FollowUpList } from '../components/FollowUpList'
import { FollowUpForm } from '../components/FollowUpForm'
import { useAuthStore } from '../../../stores/authStore'

export function FollowUpPage() {
  const role = useAuthStore((s) => s.role)
  const [tab, setTab] = useState('today')
  const [modalOpen, setModalOpen] = useState(false)

  const { data: followUps = [], isLoading } = useFollowUps(tab)
  const updateStatus = useUpdateFollowUpStatus()

  return (
    <div className="space-y-4">
      <PageHeader
        title="Follow-ups"
        description={
          role === 'admin'
            ? 'Monitor scheduled, overdue, and completed follow-ups across all employees.'
            : 'Stay on top of your scheduled client callbacks and reminders.'
        }
        actions={
          role !== 'admin' && (
            <Button
              size="sm"
              icon={<Plus className="h-4 w-4" />}
              onClick={() => setModalOpen(true)}
            >
              Schedule Follow-up
            </Button>
          )
        }
      />

      <Tabs
        activeTab={tab}
        onChange={setTab}
        tabs={[
          { value: 'today', label: 'Today' },
          { value: 'upcoming', label: 'Upcoming' },
          { value: 'overdue', label: 'Overdue' },
          { value: 'completed', label: 'Completed' },
          { value: 'all', label: 'All' },
        ]}
      />

      {isLoading ? (
        <Skeleton variant="table-row" count={5} />
      ) : followUps.length === 0 ? (
        <EmptyState
          icon={<Clock className="h-5 w-5" />}
          title="No follow-ups in this view"
          description="Schedule a follow-up from any lead or using the button above."
        />
      ) : (
        <FollowUpList
          followUps={followUps}
          onComplete={(id) => updateStatus.mutate({ id, status: 'completed' })}
          onCancel={(id) => updateStatus.mutate({ id, status: 'cancelled' })}
        />
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Schedule Follow-up"
      >
        <FollowUpForm
          onSuccess={() => setModalOpen(false)}
          onCancel={() => setModalOpen(false)}
        />
      </Modal>
    </div>
  )
}

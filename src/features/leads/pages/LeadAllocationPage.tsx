import { PageHeader } from '../../../components/layout/PageHeader'
import { AllocationInterface } from '../components/AllocationInterface'

export function LeadAllocationPage() {
  return (
    <div>
      <PageHeader
        title="Lead Allocation"
        description="Distribute unallocated leads to active employees in bulk or manually."
      />
      <AllocationInterface />
    </div>
  )
}

import { useQuery } from '@tanstack/react-query'
import { supabase } from '../../../lib/supabase'
import { PAYMENT_STATUSES, PIPELINE_STAGES, RESPONSE_STATUSES } from '../../../lib/constants'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Card } from '../../../components/ui/Card'
import { BarChart } from '../../../components/charts/BarChart'
import { PieChart } from '../../../components/charts/PieChart'
import { Skeleton } from '../../../components/ui/Skeleton'

export function AnalyticsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['analytics-overview'],
    queryFn: async () => {
      const [{ data: leads }, { data: leadServices }, { data: payments }] = await Promise.all([
        supabase.from('leads').select('response_status, pipeline_stage'),
        supabase.from('lead_services').select('service:service_catalog(name)'),
        supabase.from('payments').select('verification_status, amount'),
      ])
      return {
        leads: leads || [],
        leadServices: (leadServices || []) as unknown as Array<{
          service: { name: string } | null
        }>,
        payments: payments || [],
      }
    },
  })

  if (isLoading || !data) {
    return (
      <div className="space-y-4">
        <PageHeader title="Analytics" />
        <Skeleton variant="card" count={4} />
      </div>
    )
  }

  const responseData = RESPONSE_STATUSES.map((r) => ({
    name: r.label,
    value: data.leads.filter((l) => l.response_status === r.value).length,
  })).filter((x) => x.value > 0)

  const pipelineData = PIPELINE_STAGES.map((s) => ({
    stage: s.label.split(' ')[0],
    leads: data.leads.filter((l) => l.pipeline_stage === s.value).length,
  }))

  const serviceCountMap = new Map<string, number>()
  for (const ls of data.leadServices) {
    const name = ls.service?.name || 'Other'
    serviceCountMap.set(name, (serviceCountMap.get(name) || 0) + 1)
  }
  const serviceDemandData = Array.from(serviceCountMap.entries()).map(([service, count]) => ({
    service,
    count,
  }))

  const paymentStatusData = PAYMENT_STATUSES.map((ps) => ({
    name: ps.label,
    value: data.payments.filter((p) => p.verification_status === ps.value).length,
  })).filter((x) => x.value > 0)

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sales & Lead Analytics"
        description="Interactive breakdown of lead responses, service demand, pipeline stages, and payment verification."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card header={<h3 className="text-sm font-semibold">Lead Response Distribution</h3>}>
          {responseData.length === 0 ? (
            <p className="py-12 text-center text-xs text-content-secondary">No call responses yet.</p>
          ) : (
            <PieChart data={responseData} />
          )}
        </Card>

        <Card header={<h3 className="text-sm font-semibold">Service Demand</h3>}>
          {serviceDemandData.length === 0 ? (
            <p className="py-12 text-center text-xs text-content-secondary">
              No service interests recorded yet.
            </p>
          ) : (
            <BarChart data={serviceDemandData} xKey="service" yKey="count" color="#10b981" />
          )}
        </Card>

        <Card header={<h3 className="text-sm font-semibold">Pipeline Stage Distribution</h3>}>
          <BarChart data={pipelineData} xKey="stage" yKey="leads" />
        </Card>

        <Card header={<h3 className="text-sm font-semibold">Payment Verification Status</h3>}>
          {paymentStatusData.length === 0 ? (
            <p className="py-12 text-center text-xs text-content-secondary">No payments yet.</p>
          ) : (
            <PieChart data={paymentStatusData} />
          )}
        </Card>
      </div>
    </div>
  )
}

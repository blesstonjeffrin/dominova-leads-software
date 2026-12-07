import { Download, FileSpreadsheet } from 'lucide-react'
import * as XLSX from 'xlsx'
import toast from 'react-hot-toast'
import { supabase } from '../../../lib/supabase'
import { PageHeader } from '../../../components/layout/PageHeader'
import { Card } from '../../../components/ui/Card'
import { Button } from '../../../components/ui/Button'
import { usePerformance } from '../../performance/hooks/usePerformance'
import { useDeals } from '../../deals/hooks/useDeals'
import { usePayments } from '../../payments/hooks/usePayments'

function exportSheet(rows: Array<Record<string, unknown>>, filename: string, format: 'xlsx' | 'csv') {
  if (rows.length === 0) {
    toast.error('No records available to export')
    return
  }
  const ws = XLSX.utils.json_to_sheet(rows)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Report')
  XLSX.writeFile(wb, `${filename}.${format}`)
  toast.success(`Exported ${filename}.${format}`)
}

export function ReportsPage() {
  const { data: perf = [] } = usePerformance()
  const { data: deals = [] } = useDeals()
  const { data: payments = [] } = usePayments('all')

  const exportLeads = async (format: 'xlsx' | 'csv') => {
    const { data, error } = await supabase
      .from('leads')
      .select('organization_name, contact_number, google_business_url, response_status, is_interested, interest_percentage, sample_status, price_quoted, pipeline_stage, status, created_at')
      .limit(5000)
    if (error) {
      toast.error(error.message)
      return
    }
    exportSheet(data || [], 'dominova-leads-report', format)
  }

  const reportCards = [
    {
      title: 'Employee-wise Performance & Conversion',
      desc: 'Leads assigned, contacted, interested, deals closed, verified revenue, and conversion rates.',
      onXlsx: () =>
        exportSheet(
          perf.map((p) => ({
            EmployeeCode: p.employeeCode,
            Name: p.employeeName,
            Assigned: p.leadsAssigned,
            Contacted: p.leadsContacted,
            Interested: p.interestedLeads,
            FollowUpsDone: p.followUpsCompleted,
            DealsClosed: p.dealsClosed,
            ProjectValueINR: p.totalProjectValue,
            VerifiedRevenueINR: p.verifiedRevenue,
            ConversionRatePct: Number(p.conversionRate.toFixed(2)),
          })),
          'dominova-employee-performance',
          'xlsx'
        ),
      onCsv: () =>
        exportSheet(
          perf.map((p) => ({ ...p })),
          'dominova-employee-performance',
          'csv'
        ),
    },
    {
      title: 'Closed Deals & Outstanding Balances',
      desc: 'Organization, closer, total project amount, verified paid, and remaining balance.',
      onXlsx: () =>
        exportSheet(
          deals.map((d) => ({
            Organization: d.organization_name,
            Service: d.service_description || '',
            Employee: d.employee?.profile?.full_name || '',
            ProjectAmountINR: d.total_project_amount,
            VerifiedPaidINR: d.verified_paid || 0,
            RemainingBalanceINR: d.remaining_balance || 0,
            ClosedAt: d.closed_at,
          })),
          'dominova-deals-report',
          'xlsx'
        ),
      onCsv: () =>
        exportSheet(
          deals.map((d) => ({
            Organization: d.organization_name,
            ProjectAmountINR: d.total_project_amount,
            VerifiedPaidINR: d.verified_paid || 0,
            RemainingBalanceINR: d.remaining_balance || 0,
          })),
          'dominova-deals-report',
          'csv'
        ),
    },
    {
      title: 'Payments & Verification Ledger',
      desc: 'All advance and milestone payments with verification status and transaction references.',
      onXlsx: () =>
        exportSheet(
          payments.map((p) => ({
            Organization: p.deal?.organization_name || '',
            Employee: p.employee?.profile?.full_name || '',
            Type: p.payment_type,
            AmountINR: p.amount,
            Method: p.payment_method || '',
            Reference: p.transaction_reference || '',
            Date: p.payment_date,
            Status: p.verification_status,
          })),
          'dominova-payments-report',
          'xlsx'
        ),
      onCsv: () =>
        exportSheet(
          payments.map((p) => ({
            Organization: p.deal?.organization_name || '',
            AmountINR: p.amount,
            Date: p.payment_date,
            Status: p.verification_status,
          })),
          'dominova-payments-report',
          'csv'
        ),
    },
    {
      title: 'Full Lead Database Export',
      desc: 'All leads with contact details, client responses, interest, sample status, and quoted prices.',
      onXlsx: () => exportLeads('xlsx'),
      onCsv: () => exportLeads('csv'),
    },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Exports"
        description="Download role-authorized Excel (.xlsx) and CSV reports directly from live Supabase data."
      />

      <div className="grid gap-4 sm:grid-cols-2">
        {reportCards.map((r) => (
          <Card key={r.title}>
            <h3 className="text-sm font-semibold">{r.title}</h3>
            <p className="mt-1 text-xs text-content-secondary dark:text-content-dark-secondary">
              {r.desc}
            </p>
            <div className="mt-4 flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                icon={<FileSpreadsheet className="h-3.5 w-3.5" />}
                onClick={r.onXlsx}
              >
                Export Excel
              </Button>
              <Button
                size="sm"
                variant="ghost"
                icon={<Download className="h-3.5 w-3.5" />}
                onClick={r.onCsv}
              >
                Export CSV
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}

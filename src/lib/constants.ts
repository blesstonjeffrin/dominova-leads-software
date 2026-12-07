export const PIPELINE_STAGES = [
  { value: 'new_lead', label: 'New Lead', color: 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300' },
  { value: 'assigned', label: 'Assigned', color: 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300' },
  { value: 'contacted', label: 'Contacted', color: 'bg-cyan-50 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-300' },
  { value: 'interested', label: 'Interested', color: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300' },
  { value: 'sample_sent', label: 'Sample Sent', color: 'bg-violet-50 text-violet-700 dark:bg-violet-900/30 dark:text-violet-300' },
  { value: 'proposal_pricing', label: 'Proposal / Pricing', color: 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300' },
  { value: 'follow_up', label: 'Follow-up', color: 'bg-orange-50 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300' },
  { value: 'advance_received', label: 'Advance Received', color: 'bg-teal-50 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300' },
  { value: 'project_in_progress', label: 'Project In Progress', color: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300' },
  { value: 'completed', label: 'Completed', color: 'bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-300' },
  { value: 'closed_won', label: 'Closed Won', color: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300' },
  { value: 'closed_lost', label: 'Closed Lost', color: 'bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300' },
] as const

export const RESPONSE_STATUSES = [
  { value: 'picked', label: 'Picked', color: 'text-emerald-600 dark:text-emerald-400', badge: 'success' as const },
  { value: 'didnt_pick', label: "Didn't Pick", color: 'text-amber-600 dark:text-amber-400', badge: 'warning' as const },
  { value: 'wrong_number', label: 'Wrong Number', color: 'text-red-600 dark:text-red-400', badge: 'danger' as const },
  { value: 'picked_call_later', label: 'Picked — Call Later', color: 'text-blue-600 dark:text-blue-400', badge: 'info' as const },
  { value: 'number_not_available', label: 'Number Not Available', color: 'text-zinc-600 dark:text-zinc-400', badge: 'default' as const },
] as const

export const INTEREST_PERCENTAGES = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100] as const

export const SAMPLE_STATUSES = [
  { value: 'not_sent', label: 'Sample Not Sent' },
  { value: 'sent', label: 'Sample Sent' },
] as const

export const FOLLOW_UP_STATUSES = [
  { value: 'pending', label: 'Pending', badge: 'warning' as const },
  { value: 'completed', label: 'Completed', badge: 'success' as const },
  { value: 'rescheduled', label: 'Rescheduled', badge: 'info' as const },
  { value: 'overdue', label: 'Overdue', badge: 'danger' as const },
  { value: 'cancelled', label: 'Cancelled', badge: 'default' as const },
] as const

export const PAYMENT_STATUSES = [
  { value: 'submitted', label: 'Submitted', badge: 'info' as const },
  { value: 'pending_verification', label: 'Pending Verification', badge: 'warning' as const },
  { value: 'verified', label: 'Verified', badge: 'success' as const },
  { value: 'rejected', label: 'Rejected', badge: 'danger' as const },
  { value: 'refunded', label: 'Refunded', badge: 'default' as const },
] as const

export const PAYMENT_METHODS = [
  { value: 'upi', label: 'UPI' },
  { value: 'bank_transfer', label: 'Bank Transfer (NEFT/IMPS/RTGS)' },
  { value: 'card', label: 'Credit / Debit Card' },
  { value: 'cash', label: 'Cash' },
  { value: 'cheque', label: 'Cheque' },
  { value: 'other', label: 'Other' },
] as const

export const PROJECT_STATUSES = [
  { value: 'awaiting_processing', label: 'Awaiting Admin Processing', badge: 'warning' as const },
  { value: 'approved', label: 'Approved', badge: 'info' as const },
  { value: 'in_progress', label: 'In Progress', badge: 'info' as const },
  { value: 'on_hold', label: 'On Hold', badge: 'warning' as const },
  { value: 'completed', label: 'Completed', badge: 'success' as const },
  { value: 'cancelled', label: 'Cancelled', badge: 'danger' as const },
] as const

export const PROTECTED_SECTIONS = [
  { value: 'revenue_dashboard', label: 'Revenue Dashboard' },
  { value: 'all_payments', label: 'All Payments & Verification' },
  { value: 'all_performance', label: 'All Employee Performance' },
  { value: 'financial_reports', label: 'Financial Reports & Exports' },
  { value: 'projects_overview', label: 'Projects & 10% Adjustments' },
] as const

export const ROLES = {
  admin: 'Admin',
  higher_official: 'Higher Official',
  employee: 'Employee',
} as const

export type UserRole = keyof typeof ROLES

import type { UserRole } from './constants'

export type PipelineStage =
  | 'new_lead'
  | 'assigned'
  | 'contacted'
  | 'interested'
  | 'sample_sent'
  | 'proposal_pricing'
  | 'follow_up'
  | 'advance_received'
  | 'project_in_progress'
  | 'completed'
  | 'closed_won'
  | 'closed_lost'

export type ResponseStatus =
  | 'picked'
  | 'didnt_pick'
  | 'wrong_number'
  | 'picked_call_later'
  | 'number_not_available'
export type SampleStatus = 'not_sent' | 'sent'
export type LeadStatus = 'unallocated' | 'allocated' | 'in_progress' | 'closed_won' | 'closed_lost'
export type EmployeeStatus = 'active' | 'inactive' | 'archived'
export type FollowUpStatus = 'pending' | 'completed' | 'rescheduled' | 'overdue' | 'cancelled'
export type PaymentType = 'advance' | 'milestone' | 'final' | 'additional'
export type PaymentVerificationStatus = 'submitted' | 'pending_verification' | 'verified' | 'rejected' | 'refunded'
export type ProjectStatus = 'awaiting_processing' | 'approved' | 'in_progress' | 'on_hold' | 'completed' | 'cancelled'

export interface Profile {
  id: string
  role: UserRole
  full_name: string
  username?: string | null
  email: string | null
  avatar_url: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Employee {
  id: string
  profile_id: string
  employee_code: string
  contact_number: string | null
  joining_date: string
  reporting_manager_id: string | null
  status: EmployeeStatus
  created_at: string
  updated_at: string
}

export interface EmployeeWithProfile extends Employee {
  profile: Profile
  reporting_manager?: {
    id: string
    employee_code: string
    profile: Pick<Profile, 'full_name' | 'email'>
  } | null
  assigned_count?: number
  active_count?: number
  converted_count?: number
}

export interface ProtectedAccessPermission {
  id: string
  profile_id: string
  sections: string[]
  is_active: boolean
  last_verified_at: string | null
  failed_attempts: number
  locked_until: string | null
  created_at: string
  updated_at: string
  profile?: Pick<Profile, 'id' | 'full_name' | 'email' | 'role'>
}

export interface LeadImportBatch {
  id: string
  project_name: string | null
  description: string | null
  file_name: string
  file_path: string | null
  total_rows: number
  valid_rows: number
  invalid_rows: number
  duplicate_rows: number
  imported_rows: number
  imported_by: string
  status: 'processing' | 'completed' | 'failed' | 'partial'
  error_report: Array<{ row: number; reason: string; data: Record<string, unknown> }> | null
  created_at: string
  importer?: Pick<Profile, 'full_name' | 'email'>
  unallocated_count?: number
}

export interface ServiceCatalogItem {
  id: string
  name: string
  slug: string
  is_active: boolean
  sort_order: number
  created_at: string
}

export interface LeadService {
  id: string
  lead_id: string
  service_id: string
  custom_service_name: string | null
  created_at: string
  service?: ServiceCatalogItem
}

export interface Lead {
  id: string
  organization_name: string
  contact_number: string | null
  contact_number_normalized: string | null
  google_business_url: string | null
  import_batch_id: string | null
  current_assignee_id: string | null
  response_status: ResponseStatus | null
  is_interested: boolean | null
  interest_percentage: number | null
  sample_status: SampleStatus
  sample_sent_date: string | null
  sample_sent_by: string | null
  price_quoted: number | null
  price_quoted_date: string | null
  pipeline_stage: PipelineStage
  status: LeadStatus
  created_at: string
  updated_at: string
}

export interface LeadWithDetails extends Lead {
  assignee?: {
    id: string
    employee_code: string
    profile: Pick<Profile, 'full_name' | 'email' | 'avatar_url'>
  } | null
  import_batch?: {
    id: string
    project_name: string | null
    file_name: string
  } | null
  services?: LeadService[]
  notes_count?: number
}

export interface LeadAssignment {
  id: string
  lead_id: string
  employee_id: string
  assigned_by: string
  previous_employee_id: string | null
  status: 'active' | 'reassigned' | 'returned'
  assigned_at: string
  unassigned_at: string | null
  lead?: Pick<Lead, 'id' | 'organization_name' | 'contact_number'>
  employee?: { id: string; employee_code: string; profile: Pick<Profile, 'full_name'> }
  previous_employee?: { id: string; employee_code: string; profile: Pick<Profile, 'full_name'> } | null
}

export interface LeadNote {
  id: string
  lead_id: string
  employee_id: string
  content: string
  is_pinned: boolean
  created_at: string
  updated_at: string
  employee?: { id: string; profile: Pick<Profile, 'full_name'> }
}

export interface LeadActivityLog {
  id: string
  lead_id: string
  performed_by: string
  action: string
  field_changed: string | null
  old_value: string | null
  new_value: string | null
  created_at: string
  performer?: Pick<Profile, 'full_name'>
}

export interface FollowUp {
  id: string
  lead_id: string
  employee_id: string
  scheduled_date: string
  scheduled_time: string | null
  reason: string | null
  notes: string | null
  status: FollowUpStatus
  completed_at: string | null
  created_at: string
  updated_at: string
  lead?: Pick<Lead, 'id' | 'organization_name' | 'contact_number' | 'pipeline_stage'>
  employee?: { id: string; employee_code: string; profile: Pick<Profile, 'full_name'> }
}

export interface Deal {
  id: string
  lead_id: string
  employee_id: string
  organization_name: string
  service_description: string | null
  total_project_amount: number
  status: 'active' | 'completed' | 'cancelled'
  closed_at: string
  created_at: string
  updated_at: string
}

export interface DealWithDetails extends Deal {
  employee?: { id: string; employee_code: string; profile: Pick<Profile, 'full_name'> }
  payments?: Payment[]
  verified_paid?: number
  pending_paid?: number
  remaining_balance?: number
}

export interface Payment {
  id: string
  deal_id: string
  lead_id: string
  submitted_by: string
  payment_type: PaymentType
  amount: number
  currency: string
  payment_date: string
  payment_method: string | null
  transaction_reference: string | null
  proof_file_path: string | null
  notes: string | null
  verification_status: PaymentVerificationStatus
  verified_by: string | null
  verified_at: string | null
  rejection_reason: string | null
  created_at: string
  updated_at: string
}

export interface PaymentWithDetails extends Payment {
  deal?: Pick<Deal, 'id' | 'organization_name' | 'total_project_amount' | 'service_description'>
  employee?: { id: string; employee_code: string; profile: Pick<Profile, 'full_name'> }
  verifier?: Pick<Profile, 'full_name'> | null
}

export interface Project {
  id: string
  deal_id: string
  lead_id: string | null
  employee_id: string
  organization_name: string
  service_description: string | null
  total_amount: number
  start_date: string | null
  expected_completion_date: string | null
  actual_completion_date: string | null
  completion_percentage: number
  status: ProjectStatus
  notes: string | null
  created_at: string
  updated_at: string
  employee?: { id: string; employee_code: string; profile: Pick<Profile, 'full_name'> }
}

export interface ProjectProgress {
  id: string
  project_id: string
  updated_by: string
  old_percentage: number | null
  new_percentage: number
  old_status: string | null
  new_status: string | null
  notes: string | null
  created_at: string
  updater?: Pick<Profile, 'full_name'>
}

export interface FinancialAdjustment {
  id: string
  project_id: string
  deal_id: string
  employee_id: string
  project_amount: number
  adjustment_percentage: number
  calculated_amount: number
  adjustment_type: string
  status: 'calculated' | 'approved' | 'collected' | 'waived'
  approved_by: string | null
  approved_at: string | null
  notes: string | null
  created_at: string
  updated_at: string
  project?: Pick<Project, 'id' | 'organization_name' | 'completion_percentage' | 'status'>
  employee?: { id: string; employee_code: string; profile: Pick<Profile, 'full_name'> }
}

export interface Notification {
  id: string
  recipient_id: string
  title: string
  message: string
  type: string
  related_entity_type: string | null
  related_entity_id: string | null
  is_read: boolean
  created_at: string
}

export interface AuditLog {
  id: string
  user_id: string | null
  action: string
  entity_type: string
  entity_id: string | null
  old_values: Record<string, unknown> | null
  new_values: Record<string, unknown> | null
  ip_address: string | null
  user_agent: string | null
  created_at: string
  user?: Pick<Profile, 'full_name' | 'email' | 'role'>
}

export interface ApplicationSetting {
  id: string
  key: string
  value: unknown
  category: string | null
  description: string | null
  updated_by: string | null
  updated_at: string
}

export interface DashboardStats {
  totalLeads: number
  allocatedLeads: number
  unallocatedLeads: number
  totalEmployees: number
  activeEmployees: number
  contactedLeads: number
  interestedLeads: number
  samplesSent: number
  advancePaymentsCount: number
  closedSalesCount: number
  totalProjectValue: number
  totalVerifiedRevenue: number
  pendingVerificationAmount: number
  outstandingPayments: number
}

export interface PerformanceMetrics {
  employeeId: string
  employeeCode: string
  employeeName: string
  leadsAssigned: number
  leadsContacted: number
  interestedLeads: number
  followUpsCompleted: number
  dealsClosed: number
  totalProjectValue: number
  verifiedRevenue: number
  conversionRate: number
}

export interface LeadFilters {
  search?: string
  status?: string
  pipeline_stage?: string
  assignee_id?: string
  response_status?: string
  service_id?: string
  batch_id?: string
  date_from?: string
  date_to?: string
  page?: number
  per_page?: number
}

export interface PaginatedResult<T> {
  data: T[]
  total: number
  page: number
  per_page: number
  total_pages: number
}

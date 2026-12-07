-- Dominova Sales & Lead Management Platform
-- Migration 00002: Row Level Security Policies

-- ============================================================================
-- Enable RLS on all tables
-- ============================================================================
ALTER TABLE dominova_crm.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE dominova_crm.employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE dominova_crm.protected_access_permissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE dominova_crm.lead_import_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE dominova_crm.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE dominova_crm.lead_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE dominova_crm.lead_activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE dominova_crm.lead_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE dominova_crm.follow_ups ENABLE ROW LEVEL SECURITY;
ALTER TABLE dominova_crm.service_catalog ENABLE ROW LEVEL SECURITY;
ALTER TABLE dominova_crm.lead_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE dominova_crm.deals ENABLE ROW LEVEL SECURITY;
ALTER TABLE dominova_crm.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE dominova_crm.payment_verifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE dominova_crm.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE dominova_crm.project_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE dominova_crm.financial_adjustments ENABLE ROW LEVEL SECURITY;
ALTER TABLE dominova_crm.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE dominova_crm.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE dominova_crm.application_settings ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- Helper function: Get current user's role
-- ============================================================================
CREATE OR REPLACE FUNCTION dominova_crm.get_user_role()
RETURNS TEXT AS $$
  SELECT role FROM dominova_crm.profiles WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- ============================================================================
-- Helper function: Get current user's employee ID
-- ============================================================================
CREATE OR REPLACE FUNCTION dominova_crm.get_employee_id()
RETURNS UUID AS $$
  SELECT id FROM dominova_crm.employees WHERE profile_id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- ============================================================================
-- Helper function: Check if user is admin
-- ============================================================================
CREATE OR REPLACE FUNCTION dominova_crm.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (SELECT 1 FROM dominova_crm.profiles WHERE id = auth.uid() AND role = 'admin');
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- ============================================================================
-- PROFILES
-- ============================================================================
CREATE POLICY "profiles_select_own" ON dominova_crm.profiles
  FOR SELECT USING (id = auth.uid());

CREATE POLICY "profiles_select_admin" ON dominova_crm.profiles
  FOR SELECT USING (dominova_crm.is_admin());

CREATE POLICY "profiles_update_own" ON dominova_crm.profiles
  FOR UPDATE USING (id = auth.uid())
  WITH CHECK (
    id = auth.uid() AND
    role = (SELECT role FROM dominova_crm.profiles WHERE id = auth.uid())
  );

CREATE POLICY "profiles_update_admin" ON dominova_crm.profiles
  FOR UPDATE USING (dominova_crm.is_admin());

CREATE POLICY "profiles_insert_admin" ON dominova_crm.profiles
  FOR INSERT WITH CHECK (dominova_crm.is_admin());

-- ============================================================================
-- EMPLOYEES
-- ============================================================================
CREATE POLICY "employees_select_own" ON dominova_crm.employees
  FOR SELECT USING (profile_id = auth.uid());

CREATE POLICY "employees_select_admin" ON dominova_crm.employees
  FOR SELECT USING (dominova_crm.is_admin());

CREATE POLICY "employees_insert_admin" ON dominova_crm.employees
  FOR INSERT WITH CHECK (dominova_crm.is_admin());

CREATE POLICY "employees_update_admin" ON dominova_crm.employees
  FOR UPDATE USING (dominova_crm.is_admin());

CREATE POLICY "employees_delete_admin" ON dominova_crm.employees
  FOR DELETE USING (dominova_crm.is_admin());

-- ============================================================================
-- PROTECTED ACCESS PERMISSIONS
-- ============================================================================
CREATE POLICY "pap_admin_all" ON dominova_crm.protected_access_permissions
  FOR ALL USING (dominova_crm.is_admin());

CREATE POLICY "pap_own_select" ON dominova_crm.protected_access_permissions
  FOR SELECT USING (profile_id = auth.uid());

-- ============================================================================
-- LEAD IMPORT BATCHES
-- ============================================================================
CREATE POLICY "batches_admin_all" ON dominova_crm.lead_import_batches
  FOR ALL USING (dominova_crm.is_admin());

CREATE POLICY "batches_select_employee" ON dominova_crm.lead_import_batches
  FOR SELECT USING (true);

-- ============================================================================
-- LEADS
-- ============================================================================
CREATE POLICY "leads_admin_all" ON dominova_crm.leads
  FOR ALL USING (dominova_crm.is_admin());

CREATE POLICY "leads_select_assigned" ON dominova_crm.leads
  FOR SELECT USING (
    current_assignee_id = dominova_crm.get_employee_id()
  );

CREATE POLICY "leads_update_assigned" ON dominova_crm.leads
  FOR UPDATE USING (
    current_assignee_id = dominova_crm.get_employee_id()
  ) WITH CHECK (
    current_assignee_id = dominova_crm.get_employee_id()
  );

-- ============================================================================
-- LEAD ASSIGNMENTS
-- ============================================================================
CREATE POLICY "assignments_admin_all" ON dominova_crm.lead_assignments
  FOR ALL USING (dominova_crm.is_admin());

CREATE POLICY "assignments_select_own" ON dominova_crm.lead_assignments
  FOR SELECT USING (
    employee_id = dominova_crm.get_employee_id()
  );

-- ============================================================================
-- LEAD ACTIVITY LOGS
-- ============================================================================
CREATE POLICY "activity_admin_all" ON dominova_crm.lead_activity_logs
  FOR ALL USING (dominova_crm.is_admin());

CREATE POLICY "activity_insert_own" ON dominova_crm.lead_activity_logs
  FOR INSERT WITH CHECK (performed_by = auth.uid());

CREATE POLICY "activity_select_own_leads" ON dominova_crm.lead_activity_logs
  FOR SELECT USING (
    lead_id IN (
      SELECT id FROM dominova_crm.leads WHERE current_assignee_id = dominova_crm.get_employee_id()
    )
  );

-- ============================================================================
-- LEAD NOTES
-- ============================================================================
CREATE POLICY "notes_admin_all" ON dominova_crm.lead_notes
  FOR ALL USING (dominova_crm.is_admin());

CREATE POLICY "notes_insert_own" ON dominova_crm.lead_notes
  FOR INSERT WITH CHECK (
    employee_id = dominova_crm.get_employee_id()
  );

CREATE POLICY "notes_select_own_leads" ON dominova_crm.lead_notes
  FOR SELECT USING (
    lead_id IN (
      SELECT id FROM dominova_crm.leads WHERE current_assignee_id = dominova_crm.get_employee_id()
    )
  );

CREATE POLICY "notes_update_own" ON dominova_crm.lead_notes
  FOR UPDATE USING (
    employee_id = dominova_crm.get_employee_id()
  );

-- ============================================================================
-- FOLLOW-UPS
-- ============================================================================
CREATE POLICY "followups_admin_all" ON dominova_crm.follow_ups
  FOR ALL USING (dominova_crm.is_admin());

CREATE POLICY "followups_insert_own" ON dominova_crm.follow_ups
  FOR INSERT WITH CHECK (
    employee_id = dominova_crm.get_employee_id()
  );

CREATE POLICY "followups_select_own" ON dominova_crm.follow_ups
  FOR SELECT USING (
    employee_id = dominova_crm.get_employee_id()
  );

CREATE POLICY "followups_update_own" ON dominova_crm.follow_ups
  FOR UPDATE USING (
    employee_id = dominova_crm.get_employee_id()
  );

-- ============================================================================
-- SERVICE CATALOG (readable by all authenticated)
-- ============================================================================
CREATE POLICY "service_catalog_select_all" ON dominova_crm.service_catalog
  FOR SELECT USING (true);

CREATE POLICY "service_catalog_admin_modify" ON dominova_crm.service_catalog
  FOR ALL USING (dominova_crm.is_admin());

-- ============================================================================
-- LEAD SERVICES
-- ============================================================================
CREATE POLICY "lead_services_admin_all" ON dominova_crm.lead_services
  FOR ALL USING (dominova_crm.is_admin());

CREATE POLICY "lead_services_select_own_leads" ON dominova_crm.lead_services
  FOR SELECT USING (
    lead_id IN (
      SELECT id FROM dominova_crm.leads WHERE current_assignee_id = dominova_crm.get_employee_id()
    )
  );

CREATE POLICY "lead_services_insert_own_leads" ON dominova_crm.lead_services
  FOR INSERT WITH CHECK (
    lead_id IN (
      SELECT id FROM dominova_crm.leads WHERE current_assignee_id = dominova_crm.get_employee_id()
    )
  );

CREATE POLICY "lead_services_delete_own_leads" ON dominova_crm.lead_services
  FOR DELETE USING (
    lead_id IN (
      SELECT id FROM dominova_crm.leads WHERE current_assignee_id = dominova_crm.get_employee_id()
    )
  );

-- ============================================================================
-- DEALS
-- ============================================================================
CREATE POLICY "deals_admin_all" ON dominova_crm.deals
  FOR ALL USING (dominova_crm.is_admin());

CREATE POLICY "deals_select_own" ON dominova_crm.deals
  FOR SELECT USING (
    employee_id = dominova_crm.get_employee_id()
  );

CREATE POLICY "deals_insert_own" ON dominova_crm.deals
  FOR INSERT WITH CHECK (
    employee_id = dominova_crm.get_employee_id()
  );

-- ============================================================================
-- PAYMENTS
-- ============================================================================
CREATE POLICY "payments_admin_all" ON dominova_crm.payments
  FOR ALL USING (dominova_crm.is_admin());

CREATE POLICY "payments_insert_own" ON dominova_crm.payments
  FOR INSERT WITH CHECK (
    submitted_by = dominova_crm.get_employee_id()
  );

CREATE POLICY "payments_select_own" ON dominova_crm.payments
  FOR SELECT USING (
    submitted_by = dominova_crm.get_employee_id()
  );

-- ============================================================================
-- PAYMENT VERIFICATIONS
-- ============================================================================
CREATE POLICY "pv_admin_all" ON dominova_crm.payment_verifications
  FOR ALL USING (dominova_crm.is_admin());

CREATE POLICY "pv_select_own_payments" ON dominova_crm.payment_verifications
  FOR SELECT USING (
    payment_id IN (
      SELECT id FROM dominova_crm.payments WHERE submitted_by = dominova_crm.get_employee_id()
    )
  );

-- ============================================================================
-- PROJECTS
-- ============================================================================
CREATE POLICY "projects_admin_all" ON dominova_crm.projects
  FOR ALL USING (dominova_crm.is_admin());

CREATE POLICY "projects_select_own" ON dominova_crm.projects
  FOR SELECT USING (
    employee_id = dominova_crm.get_employee_id()
  );

CREATE POLICY "projects_update_own" ON dominova_crm.projects
  FOR UPDATE USING (
    employee_id = dominova_crm.get_employee_id()
  );

-- ============================================================================
-- PROJECT PROGRESS
-- ============================================================================
CREATE POLICY "pp_admin_all" ON dominova_crm.project_progress
  FOR ALL USING (dominova_crm.is_admin());

CREATE POLICY "pp_insert_own" ON dominova_crm.project_progress
  FOR INSERT WITH CHECK (updated_by = auth.uid());

CREATE POLICY "pp_select_own_projects" ON dominova_crm.project_progress
  FOR SELECT USING (
    project_id IN (
      SELECT id FROM dominova_crm.projects WHERE employee_id = dominova_crm.get_employee_id()
    )
  );

-- ============================================================================
-- FINANCIAL ADJUSTMENTS
-- ============================================================================
CREATE POLICY "fa_admin_all" ON dominova_crm.financial_adjustments
  FOR ALL USING (dominova_crm.is_admin());

CREATE POLICY "fa_select_own" ON dominova_crm.financial_adjustments
  FOR SELECT USING (
    employee_id = dominova_crm.get_employee_id()
  );

-- ============================================================================
-- NOTIFICATIONS
-- ============================================================================
CREATE POLICY "notif_select_own" ON dominova_crm.notifications
  FOR SELECT USING (recipient_id = auth.uid());

CREATE POLICY "notif_update_own" ON dominova_crm.notifications
  FOR UPDATE USING (recipient_id = auth.uid());

CREATE POLICY "notif_insert_admin" ON dominova_crm.notifications
  FOR INSERT WITH CHECK (dominova_crm.is_admin() OR recipient_id = auth.uid());

CREATE POLICY "notif_admin_all" ON dominova_crm.notifications
  FOR ALL USING (dominova_crm.is_admin());

-- ============================================================================
-- AUDIT LOGS
-- ============================================================================
CREATE POLICY "audit_admin_select" ON dominova_crm.audit_logs
  FOR SELECT USING (dominova_crm.is_admin());

CREATE POLICY "audit_insert_authenticated" ON dominova_crm.audit_logs
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- ============================================================================
-- APPLICATION SETTINGS
-- ============================================================================
CREATE POLICY "settings_select_all" ON dominova_crm.application_settings
  FOR SELECT USING (true);

CREATE POLICY "settings_admin_modify" ON dominova_crm.application_settings
  FOR ALL USING (dominova_crm.is_admin());

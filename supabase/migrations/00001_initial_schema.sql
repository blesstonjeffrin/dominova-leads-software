CREATE SCHEMA IF NOT EXISTS dominova_crm;
GRANT USAGE ON SCHEMA dominova_crm TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA dominova_crm TO anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA dominova_crm TO anon, authenticated, service_role;
GRANT ALL ON ALL ROUTINES IN SCHEMA dominova_crm TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA dominova_crm GRANT ALL ON TABLES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA dominova_crm GRANT ALL ON SEQUENCES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA dominova_crm GRANT ALL ON ROUTINES TO anon, authenticated, service_role;
-- Dominova Sales & Lead Management Platform
-- Migration 00001: Initial Schema
-- Creates all 22 tables with proper constraints, indexes, and relationships

-- ============================================================================
-- ENUMS (using CHECK constraints for flexibility)
-- ============================================================================

-- ============================================================================
-- 1. PROFILES (extends auth.users)
-- ============================================================================
CREATE TABLE IF NOT EXISTS dominova_crm.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'employee' CHECK (role IN ('admin', 'higher_official', 'employee')),
  full_name TEXT NOT NULL,
  email TEXT,
  avatar_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_profiles_role ON dominova_crm.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_active ON dominova_crm.profiles(is_active);

-- ============================================================================
-- 2. EMPLOYEES
-- ============================================================================
CREATE TABLE IF NOT EXISTS dominova_crm.employees (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL UNIQUE REFERENCES dominova_crm.profiles(id) ON DELETE RESTRICT,
  employee_code TEXT NOT NULL UNIQUE,
  contact_number TEXT,
  joining_date DATE NOT NULL DEFAULT CURRENT_DATE,
  reporting_manager_id UUID REFERENCES dominova_crm.employees(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_employees_profile ON dominova_crm.employees(profile_id);
CREATE INDEX IF NOT EXISTS idx_employees_status ON dominova_crm.employees(status);
CREATE INDEX IF NOT EXISTS idx_employees_manager ON dominova_crm.employees(reporting_manager_id);

-- ============================================================================
-- 3. PROTECTED ACCESS PERMISSIONS
-- ============================================================================
CREATE TABLE IF NOT EXISTS dominova_crm.protected_access_permissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID NOT NULL REFERENCES dominova_crm.profiles(id) ON DELETE CASCADE,
  pin_hash TEXT NOT NULL,
  sections TEXT[] NOT NULL DEFAULT '{}',
  is_active BOOLEAN NOT NULL DEFAULT true,
  last_verified_at TIMESTAMPTZ,
  failed_attempts INTEGER NOT NULL DEFAULT 0,
  locked_until TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_pap_profile ON dominova_crm.protected_access_permissions(profile_id) WHERE is_active = true;

-- ============================================================================
-- 4. LEAD IMPORT BATCHES
-- ============================================================================
CREATE TABLE IF NOT EXISTS dominova_crm.lead_import_batches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  file_name TEXT NOT NULL,
  file_path TEXT,
  total_rows INTEGER NOT NULL DEFAULT 0,
  valid_rows INTEGER NOT NULL DEFAULT 0,
  invalid_rows INTEGER NOT NULL DEFAULT 0,
  duplicate_rows INTEGER NOT NULL DEFAULT 0,
  imported_rows INTEGER NOT NULL DEFAULT 0,
  imported_by UUID NOT NULL REFERENCES dominova_crm.profiles(id),
  status TEXT NOT NULL DEFAULT 'processing' CHECK (status IN ('processing', 'completed', 'failed', 'partial')),
  error_report JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_batches_imported_by ON dominova_crm.lead_import_batches(imported_by);
CREATE INDEX IF NOT EXISTS idx_batches_created ON dominova_crm.lead_import_batches(created_at DESC);

-- ============================================================================
-- 5. LEADS
-- ============================================================================
CREATE TABLE IF NOT EXISTS dominova_crm.leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_name TEXT NOT NULL,
  contact_number TEXT,
  contact_number_normalized TEXT,
  google_business_url TEXT,
  import_batch_id UUID REFERENCES dominova_crm.lead_import_batches(id) ON DELETE SET NULL,
  current_assignee_id UUID REFERENCES dominova_crm.employees(id) ON DELETE SET NULL,
  response_status TEXT CHECK (response_status IN ('picked', 'didnt_pick', 'wrong_number', 'picked_call_later')),
  is_interested BOOLEAN,
  interest_percentage INTEGER CHECK (interest_percentage IS NULL OR (interest_percentage >= 0 AND interest_percentage <= 100)),
  sample_status TEXT DEFAULT 'not_sent' CHECK (sample_status IN ('not_sent', 'sent')),
  sample_sent_date TIMESTAMPTZ,
  sample_sent_by UUID REFERENCES dominova_crm.employees(id),
  price_quoted NUMERIC(12, 2),
  price_quoted_date TIMESTAMPTZ,
  pipeline_stage TEXT NOT NULL DEFAULT 'new_lead' CHECK (pipeline_stage IN (
    'new_lead', 'assigned', 'contacted', 'interested', 'sample_sent',
    'proposal_pricing', 'follow_up', 'advance_received', 'project_in_progress',
    'completed', 'closed_won', 'closed_lost'
  )),
  status TEXT NOT NULL DEFAULT 'unallocated' CHECK (status IN ('unallocated', 'allocated', 'in_progress', 'closed_won', 'closed_lost')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_leads_assignee ON dominova_crm.leads(current_assignee_id);
CREATE INDEX IF NOT EXISTS idx_leads_batch ON dominova_crm.leads(import_batch_id);
CREATE INDEX IF NOT EXISTS idx_leads_status ON dominova_crm.leads(status);
CREATE INDEX IF NOT EXISTS idx_leads_pipeline ON dominova_crm.leads(pipeline_stage);
CREATE INDEX IF NOT EXISTS idx_leads_org_name ON dominova_crm.leads(organization_name);
CREATE INDEX IF NOT EXISTS idx_leads_contact_norm ON dominova_crm.leads(contact_number_normalized);
CREATE INDEX IF NOT EXISTS idx_leads_created ON dominova_crm.leads(created_at DESC);

-- ============================================================================
-- 6. LEAD ASSIGNMENTS
-- ============================================================================
CREATE TABLE IF NOT EXISTS dominova_crm.lead_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID NOT NULL REFERENCES dominova_crm.leads(id) ON DELETE CASCADE,
  employee_id UUID NOT NULL REFERENCES dominova_crm.employees(id) ON DELETE RESTRICT,
  assigned_by UUID NOT NULL REFERENCES dominova_crm.profiles(id),
  previous_employee_id UUID REFERENCES dominova_crm.employees(id),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'reassigned', 'returned')),
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  unassigned_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_assignments_lead ON dominova_crm.lead_assignments(lead_id);
CREATE INDEX IF NOT EXISTS idx_assignments_employee ON dominova_crm.lead_assignments(employee_id);
CREATE INDEX IF NOT EXISTS idx_assignments_status ON dominova_crm.lead_assignments(status);

-- ============================================================================
-- 7. LEAD ACTIVITY LOGS
-- ============================================================================
CREATE TABLE IF NOT EXISTS dominova_crm.lead_activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID NOT NULL REFERENCES dominova_crm.leads(id) ON DELETE CASCADE,
  performed_by UUID NOT NULL REFERENCES dominova_crm.profiles(id),
  action TEXT NOT NULL,
  field_changed TEXT,
  old_value TEXT,
  new_value TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_activity_lead ON dominova_crm.lead_activity_logs(lead_id);
CREATE INDEX IF NOT EXISTS idx_activity_created ON dominova_crm.lead_activity_logs(created_at DESC);

-- ============================================================================
-- 8. LEAD NOTES
-- ============================================================================
CREATE TABLE IF NOT EXISTS dominova_crm.lead_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID NOT NULL REFERENCES dominova_crm.leads(id) ON DELETE CASCADE,
  employee_id UUID NOT NULL REFERENCES dominova_crm.employees(id) ON DELETE RESTRICT,
  content TEXT NOT NULL,
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_notes_lead ON dominova_crm.lead_notes(lead_id);

-- ============================================================================
-- 9. FOLLOW-UPS
-- ============================================================================
CREATE TABLE IF NOT EXISTS dominova_crm.follow_ups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID NOT NULL REFERENCES dominova_crm.leads(id) ON DELETE CASCADE,
  employee_id UUID NOT NULL REFERENCES dominova_crm.employees(id) ON DELETE RESTRICT,
  scheduled_date DATE NOT NULL,
  scheduled_time TIME,
  reason TEXT,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'rescheduled', 'overdue', 'cancelled')),
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_followups_employee ON dominova_crm.follow_ups(employee_id);
CREATE INDEX IF NOT EXISTS idx_followups_lead ON dominova_crm.follow_ups(lead_id);
CREATE INDEX IF NOT EXISTS idx_followups_date ON dominova_crm.follow_ups(scheduled_date);
CREATE INDEX IF NOT EXISTS idx_followups_status ON dominova_crm.follow_ups(status);

-- ============================================================================
-- 10. SERVICE CATALOG
-- ============================================================================
CREATE TABLE IF NOT EXISTS dominova_crm.service_catalog (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- 11. LEAD SERVICES (junction table)
-- ============================================================================
CREATE TABLE IF NOT EXISTS dominova_crm.lead_services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID NOT NULL REFERENCES dominova_crm.leads(id) ON DELETE CASCADE,
  service_id UUID NOT NULL REFERENCES dominova_crm.service_catalog(id) ON DELETE RESTRICT,
  custom_service_name TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(lead_id, service_id)
);

CREATE INDEX IF NOT EXISTS idx_lead_services_lead ON dominova_crm.lead_services(lead_id);

-- ============================================================================
-- 12. DEALS
-- ============================================================================
CREATE TABLE IF NOT EXISTS dominova_crm.deals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id UUID NOT NULL REFERENCES dominova_crm.leads(id) ON DELETE RESTRICT,
  employee_id UUID NOT NULL REFERENCES dominova_crm.employees(id) ON DELETE RESTRICT,
  organization_name TEXT NOT NULL,
  service_description TEXT,
  total_project_amount NUMERIC(12, 2) NOT NULL CHECK (total_project_amount > 0),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'cancelled')),
  closed_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_deals_lead ON dominova_crm.deals(lead_id);
CREATE INDEX IF NOT EXISTS idx_deals_employee ON dominova_crm.deals(employee_id);
CREATE INDEX IF NOT EXISTS idx_deals_status ON dominova_crm.deals(status);

-- ============================================================================
-- 13. PAYMENTS
-- ============================================================================
CREATE TABLE IF NOT EXISTS dominova_crm.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  deal_id UUID NOT NULL REFERENCES dominova_crm.deals(id) ON DELETE RESTRICT,
  lead_id UUID NOT NULL REFERENCES dominova_crm.leads(id) ON DELETE RESTRICT,
  submitted_by UUID NOT NULL REFERENCES dominova_crm.employees(id) ON DELETE RESTRICT,
  payment_type TEXT NOT NULL DEFAULT 'advance' CHECK (payment_type IN ('advance', 'milestone', 'final', 'additional')),
  amount NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
  currency TEXT NOT NULL DEFAULT 'INR',
  payment_date DATE NOT NULL,
  payment_method TEXT,
  transaction_reference TEXT,
  proof_file_path TEXT,
  notes TEXT,
  verification_status TEXT NOT NULL DEFAULT 'submitted' CHECK (verification_status IN ('submitted', 'pending_verification', 'verified', 'rejected', 'refunded')),
  verified_by UUID REFERENCES dominova_crm.profiles(id),
  verified_at TIMESTAMPTZ,
  rejection_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_payments_deal ON dominova_crm.payments(deal_id);
CREATE INDEX IF NOT EXISTS idx_payments_submitted ON dominova_crm.payments(submitted_by);
CREATE INDEX IF NOT EXISTS idx_payments_status ON dominova_crm.payments(verification_status);
CREATE INDEX IF NOT EXISTS idx_payments_date ON dominova_crm.payments(payment_date DESC);

-- ============================================================================
-- 14. PAYMENT VERIFICATIONS (audit trail)
-- ============================================================================
CREATE TABLE IF NOT EXISTS dominova_crm.payment_verifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_id UUID NOT NULL REFERENCES dominova_crm.payments(id) ON DELETE RESTRICT,
  verified_by UUID NOT NULL REFERENCES dominova_crm.profiles(id),
  action TEXT NOT NULL CHECK (action IN ('verified', 'rejected', 'refunded')),
  reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_pv_payment ON dominova_crm.payment_verifications(payment_id);

-- ============================================================================
-- 15. PROJECTS
-- ============================================================================
CREATE TABLE IF NOT EXISTS dominova_crm.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  deal_id UUID NOT NULL REFERENCES dominova_crm.deals(id) ON DELETE RESTRICT,
  lead_id UUID REFERENCES dominova_crm.leads(id) ON DELETE SET NULL,
  employee_id UUID NOT NULL REFERENCES dominova_crm.employees(id) ON DELETE RESTRICT,
  organization_name TEXT NOT NULL,
  service_description TEXT,
  total_amount NUMERIC(12, 2) NOT NULL,
  start_date DATE,
  expected_completion_date DATE,
  actual_completion_date DATE,
  completion_percentage INTEGER NOT NULL DEFAULT 0 CHECK (completion_percentage >= 0 AND completion_percentage <= 100),
  status TEXT NOT NULL DEFAULT 'awaiting_processing' CHECK (status IN (
    'awaiting_processing', 'approved', 'in_progress', 'on_hold', 'completed', 'cancelled'
  )),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_projects_deal ON dominova_crm.projects(deal_id);
CREATE INDEX IF NOT EXISTS idx_projects_employee ON dominova_crm.projects(employee_id);
CREATE INDEX IF NOT EXISTS idx_projects_status ON dominova_crm.projects(status);

-- ============================================================================
-- 16. PROJECT PROGRESS (history)
-- ============================================================================
CREATE TABLE IF NOT EXISTS dominova_crm.project_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES dominova_crm.projects(id) ON DELETE CASCADE,
  updated_by UUID NOT NULL REFERENCES dominova_crm.profiles(id),
  old_percentage INTEGER,
  new_percentage INTEGER NOT NULL,
  old_status TEXT,
  new_status TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_pp_project ON dominova_crm.project_progress(project_id);

-- ============================================================================
-- 17. FINANCIAL ADJUSTMENTS (10% calculation module)
-- ============================================================================
CREATE TABLE IF NOT EXISTS dominova_crm.financial_adjustments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES dominova_crm.projects(id) ON DELETE RESTRICT,
  deal_id UUID NOT NULL REFERENCES dominova_crm.deals(id) ON DELETE RESTRICT,
  employee_id UUID NOT NULL REFERENCES dominova_crm.employees(id) ON DELETE RESTRICT,
  project_amount NUMERIC(12, 2) NOT NULL,
  adjustment_percentage NUMERIC(5, 2) NOT NULL DEFAULT 10.00,
  calculated_amount NUMERIC(12, 2) NOT NULL,
  adjustment_type TEXT NOT NULL DEFAULT 'pending_configuration',
  status TEXT NOT NULL DEFAULT 'calculated' CHECK (status IN ('calculated', 'approved', 'collected', 'waived')),
  approved_by UUID REFERENCES dominova_crm.profiles(id),
  approved_at TIMESTAMPTZ,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_fa_project ON dominova_crm.financial_adjustments(project_id);
CREATE INDEX IF NOT EXISTS idx_fa_employee ON dominova_crm.financial_adjustments(employee_id);

-- ============================================================================
-- 18. NOTIFICATIONS
-- ============================================================================
CREATE TABLE IF NOT EXISTS dominova_crm.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_id UUID NOT NULL REFERENCES dominova_crm.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL,
  related_entity_type TEXT,
  related_entity_id UUID,
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_notifications_recipient ON dominova_crm.notifications(recipient_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON dominova_crm.notifications(recipient_id, is_read);
CREATE INDEX IF NOT EXISTS idx_notifications_created ON dominova_crm.notifications(created_at DESC);

-- ============================================================================
-- 19. AUDIT LOGS
-- ============================================================================
CREATE TABLE IF NOT EXISTS dominova_crm.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES dominova_crm.profiles(id),
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID,
  old_values JSONB,
  new_values JSONB,
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_audit_user ON dominova_crm.audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_entity ON dominova_crm.audit_logs(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_audit_created ON dominova_crm.audit_logs(created_at DESC);

-- ============================================================================
-- 20. APPLICATION SETTINGS
-- ============================================================================
CREATE TABLE IF NOT EXISTS dominova_crm.application_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT NOT NULL UNIQUE,
  value JSONB NOT NULL DEFAULT '{}',
  category TEXT,
  description TEXT,
  updated_by UUID REFERENCES dominova_crm.profiles(id),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- TRIGGERS: auto-update updated_at
-- ============================================================================
CREATE OR REPLACE FUNCTION dominova_crm.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply to all tables with updated_at
DO $$ 
DECLARE
  t TEXT;
BEGIN
  FOR t IN 
    SELECT unnest(ARRAY[
      'profiles', 'employees', 'protected_access_permissions', 'leads',
      'lead_notes', 'follow_ups', 'deals', 'payments', 'projects',
      'financial_adjustments'
    ])
  LOOP
    EXECUTE format('
      DROP TRIGGER IF EXISTS set_updated_at ON dominova_crm.%I;
      CREATE TRIGGER set_updated_at
        BEFORE UPDATE ON dominova_crm.%I
        FOR EACH ROW
        EXECUTE FUNCTION dominova_crm.handle_updated_at();
    ', t, t);
  END LOOP;
END $$;

-- ============================================================================
-- TRIGGER: Auto-create profile on auth.users insert
-- ============================================================================
CREATE OR REPLACE FUNCTION dominova_crm.handle_new_dominova_crm_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO dominova_crm.profiles (id, full_name, email, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'role', 'employee')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created_dominova_crm ON auth.users;
CREATE TRIGGER on_auth_user_created_dominova_crm
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION dominova_crm.handle_new_dominova_crm_user();

-- ============================================================================
-- FUNCTION: Generate employee code
-- ============================================================================
CREATE OR REPLACE FUNCTION dominova_crm.generate_employee_code()
RETURNS TEXT AS $$
DECLARE
  next_num INTEGER;
  code TEXT;
BEGIN
  SELECT COALESCE(MAX(
    CAST(SUBSTRING(employee_code FROM 5) AS INTEGER)
  ), 0) + 1 INTO next_num
  FROM dominova_crm.employees
  WHERE employee_code LIKE 'DOM-%';
  
  code := 'DOM-' || LPAD(next_num::TEXT, 3, '0');
  RETURN code;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- FUNCTION: Normalize phone number
-- ============================================================================
CREATE OR REPLACE FUNCTION dominova_crm.normalize_phone(phone TEXT)
RETURNS TEXT AS $$
BEGIN
  IF phone IS NULL THEN RETURN NULL; END IF;
  RETURN regexp_replace(phone, '[^0-9+]', '', 'g');
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- ============================================================================
-- TRIGGER: Auto-normalize contact number on leads
-- ============================================================================
CREATE OR REPLACE FUNCTION dominova_crm.handle_lead_phone_normalize()
RETURNS TRIGGER AS $$
BEGIN
  NEW.contact_number_normalized := dominova_crm.normalize_phone(NEW.contact_number);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS normalize_lead_phone ON dominova_crm.leads;
CREATE TRIGGER normalize_lead_phone
  BEFORE INSERT OR UPDATE OF contact_number ON dominova_crm.leads
  FOR EACH ROW
  EXECUTE FUNCTION dominova_crm.handle_lead_phone_normalize();

-- ============================================================================
-- SEED: Service Catalog
-- ============================================================================
INSERT INTO dominova_crm.service_catalog (name, slug, sort_order) VALUES
  ('App Development', 'app-development', 1),
  ('Web Development', 'web-development', 2),
  ('Meta Ads', 'meta-ads', 3),
  ('Google Business Profile', 'google-business-profile', 4),
  ('Social Media Handling', 'social-media-handling', 5),
  ('Other', 'other', 99)
ON CONFLICT (slug) DO NOTHING;

-- ============================================================================
-- SEED: Default Application Settings
-- ============================================================================
INSERT INTO dominova_crm.application_settings (key, value, category, description) VALUES
  ('allocation_limit', '200', 'leads', 'Maximum leads per allocation batch'),
  ('adjustment_percentage', '10', 'financial', 'Default percentage for financial adjustments'),
  ('adjustment_type', '"pending_configuration"', 'financial', 'Business rule type for 10% adjustment (pending_configuration, client_charge, employee_commission, internal_metric)'),
  ('currency', '"INR"', 'financial', 'Default currency'),
  ('pin_max_attempts', '5', 'security', 'Maximum PIN verification attempts before lockout'),
  ('pin_lockout_minutes', '30', 'security', 'Lockout duration after max PIN failures'),
  ('pin_session_minutes', '60', 'security', 'PIN verification session duration')
ON CONFLICT (key) DO NOTHING;

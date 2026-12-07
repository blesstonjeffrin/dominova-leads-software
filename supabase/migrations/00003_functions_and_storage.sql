-- Dominova Sales & Lead Management Platform
-- Migration 00003: Transactional RPCs, Storage Buckets & Higher Official Access

-- ============================================================================
-- HELPER: Check Higher Official section access
-- ============================================================================
CREATE OR REPLACE FUNCTION dominova_crm.has_protected_section(section_name TEXT)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1
    FROM dominova_crm.profiles p
    JOIN dominova_crm.protected_access_permissions pap ON pap.profile_id = p.id
    WHERE p.id = auth.uid()
      AND p.role = 'higher_official'
      AND p.is_active = true
      AND pap.is_active = true
      AND section_name = ANY(pap.sections)
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Additional RLS policies for Higher Officials on protected views
CREATE POLICY "payments_higher_official_select" ON dominova_crm.payments
  FOR SELECT USING (dominova_crm.has_protected_section('all_payments') OR dominova_crm.has_protected_section('revenue_dashboard'));

CREATE POLICY "deals_higher_official_select" ON dominova_crm.deals
  FOR SELECT USING (dominova_crm.has_protected_section('revenue_dashboard') OR dominova_crm.has_protected_section('financial_reports'));

CREATE POLICY "projects_higher_official_select" ON dominova_crm.projects
  FOR SELECT USING (dominova_crm.has_protected_section('projects_overview'));

CREATE POLICY "fa_higher_official_select" ON dominova_crm.financial_adjustments
  FOR SELECT USING (dominova_crm.has_protected_section('projects_overview') OR dominova_crm.has_protected_section('revenue_dashboard'));

CREATE POLICY "employees_higher_official_select" ON dominova_crm.employees
  FOR SELECT USING (dominova_crm.has_protected_section('all_performance'));

CREATE POLICY "profiles_higher_official_select" ON dominova_crm.profiles
  FOR SELECT USING (dominova_crm.has_protected_section('all_performance'));

CREATE POLICY "leads_higher_official_select" ON dominova_crm.leads
  FOR SELECT USING (dominova_crm.has_protected_section('all_performance') OR dominova_crm.has_protected_section('revenue_dashboard'));

-- ============================================================================
-- RPC: Transactional Bulk Lead Allocation
-- ============================================================================
CREATE OR REPLACE FUNCTION dominova_crm.allocate_leads_tx(
  p_lead_ids UUID[],
  p_employee_id UUID
)
RETURNS INTEGER AS $$
DECLARE
  v_admin_id UUID := auth.uid();
  v_emp_profile_id UUID;
  v_emp_status TEXT;
  v_lead_id UUID;
  v_prev_emp UUID;
  v_count INTEGER := 0;
BEGIN
  IF NOT dominova_crm.is_admin() THEN
    RAISE EXCEPTION 'Only administrators can allocate leads';
  END IF;

  SELECT profile_id, status INTO v_emp_profile_id, v_emp_status
  FROM dominova_crm.employees WHERE id = p_employee_id;

  IF v_emp_profile_id IS NULL OR v_emp_status <> 'active' THEN
    RAISE EXCEPTION 'Target employee is not active or does not exist';
  END IF;

  FOREACH v_lead_id IN ARRAY p_lead_ids LOOP
    SELECT current_assignee_id INTO v_prev_emp
    FROM dominova_crm.leads WHERE id = v_lead_id FOR UPDATE;

    IF v_prev_emp IS NOT NULL THEN
      -- Skip already allocated leads in bulk allocation to prevent duplicate active assignment
      CONTINUE;
    END IF;

    UPDATE dominova_crm.leads
    SET current_assignee_id = p_employee_id,
        status = 'allocated',
        pipeline_stage = CASE WHEN pipeline_stage = 'new_lead' THEN 'assigned' ELSE pipeline_stage END
    WHERE id = v_lead_id;

    INSERT INTO dominova_crm.lead_assignments (lead_id, employee_id, assigned_by, status)
    VALUES (v_lead_id, p_employee_id, v_admin_id, 'active');

    INSERT INTO dominova_crm.lead_activity_logs (lead_id, performed_by, action, field_changed, old_value, new_value)
    VALUES (v_lead_id, v_admin_id, 'lead_allocated', 'current_assignee_id', NULL, p_employee_id::TEXT);

    v_count := v_count + 1;
  END LOOP;

  IF v_count > 0 THEN
    INSERT INTO dominova_crm.notifications (recipient_id, title, message, type, related_entity_type)
    VALUES (
      v_emp_profile_id,
      'New Leads Allocated',
      format('%s new lead(s) have been assigned to you.', v_count),
      'lead_allocation',
      'lead'
    );

    INSERT INTO dominova_crm.audit_logs (user_id, action, entity_type, new_values)
    VALUES (
      v_admin_id,
      'bulk_lead_allocation',
      'leads',
      jsonb_build_object('employee_id', p_employee_id, 'allocated_count', v_count)
    );
  END IF;

  RETURN v_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- RPC: Reassign Lead
-- ============================================================================
CREATE OR REPLACE FUNCTION dominova_crm.reassign_lead_tx(
  p_lead_id UUID,
  p_new_employee_id UUID
)
RETURNS VOID AS $$
DECLARE
  v_admin_id UUID := auth.uid();
  v_prev_emp_id UUID;
  v_new_profile_id UUID;
  v_org_name TEXT;
BEGIN
  IF NOT dominova_crm.is_admin() THEN
    RAISE EXCEPTION 'Only administrators can reassign leads';
  END IF;

  SELECT current_assignee_id, organization_name
  INTO v_prev_emp_id, v_org_name
  FROM dominova_crm.leads WHERE id = p_lead_id FOR UPDATE;

  SELECT profile_id INTO v_new_profile_id
  FROM dominova_crm.employees WHERE id = p_new_employee_id AND status = 'active';

  IF v_new_profile_id IS NULL THEN
    RAISE EXCEPTION 'Target employee is not active';
  END IF;

  UPDATE dominova_crm.lead_assignments
  SET status = 'reassigned', unassigned_at = now()
  WHERE lead_id = p_lead_id AND status = 'active';

  UPDATE dominova_crm.leads
  SET current_assignee_id = p_new_employee_id,
      status = CASE WHEN status = 'unallocated' THEN 'allocated' ELSE status END,
      pipeline_stage = CASE WHEN pipeline_stage = 'new_lead' THEN 'assigned' ELSE pipeline_stage END
  WHERE id = p_lead_id;

  INSERT INTO dominova_crm.lead_assignments (lead_id, employee_id, assigned_by, previous_employee_id, status)
  VALUES (p_lead_id, p_new_employee_id, v_admin_id, v_prev_emp_id, 'active');

  INSERT INTO dominova_crm.lead_activity_logs (lead_id, performed_by, action, field_changed, old_value, new_value)
  VALUES (p_lead_id, v_admin_id, 'lead_reassigned', 'current_assignee_id', v_prev_emp_id::TEXT, p_new_employee_id::TEXT);

  INSERT INTO dominova_crm.notifications (recipient_id, title, message, type, related_entity_type, related_entity_id)
  VALUES (
    v_new_profile_id,
    'Lead Reassigned to You',
    format('Lead "%s" has been reassigned to you.', v_org_name),
    'lead_reassignment',
    'lead',
    p_lead_id
  );

  INSERT INTO dominova_crm.audit_logs (user_id, action, entity_type, entity_id, old_values, new_values)
  VALUES (
    v_admin_id,
    'lead_reassigned',
    'leads',
    p_lead_id,
    jsonb_build_object('previous_employee_id', v_prev_emp_id),
    jsonb_build_object('new_employee_id', p_new_employee_id)
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- RPC: Verify or Reject Payment (Admin / Authorized)
-- ============================================================================
CREATE OR REPLACE FUNCTION dominova_crm.verify_payment_tx(
  p_payment_id UUID,
  p_action TEXT,
  p_reason TEXT DEFAULT NULL
)
RETURNS VOID AS $$
DECLARE
  v_verifier_id UUID := auth.uid();
  v_payment RECORD;
  v_emp_profile_id UUID;
  v_deal RECORD;
  v_project_exists BOOLEAN;
BEGIN
  IF NOT (dominova_crm.is_admin() OR dominova_crm.has_protected_section('all_payments')) THEN
    RAISE EXCEPTION 'Not authorized to verify payments';
  END IF;

  IF p_action NOT IN ('verified', 'rejected', 'refunded') THEN
    RAISE EXCEPTION 'Invalid verification action';
  END IF;

  SELECT * INTO v_payment FROM dominova_crm.payments WHERE id = p_payment_id FOR UPDATE;
  IF v_payment IS NULL THEN
    RAISE EXCEPTION 'Payment not found';
  END IF;

  UPDATE dominova_crm.payments
  SET verification_status = p_action,
      verified_by = v_verifier_id,
      verified_at = now(),
      rejection_reason = CASE WHEN p_action = 'rejected' THEN p_reason ELSE rejection_reason END
  WHERE id = p_payment_id;

  INSERT INTO dominova_crm.payment_verifications (payment_id, verified_by, action, reason)
  VALUES (p_payment_id, v_verifier_id, p_action, p_reason);

  SELECT * INTO v_deal FROM dominova_crm.deals WHERE id = v_payment.deal_id;
  SELECT profile_id INTO v_emp_profile_id FROM dominova_crm.employees WHERE id = v_payment.submitted_by;

  -- If advance verified, ensure project exists and update lead stage
  IF p_action = 'verified' THEN
    SELECT EXISTS(SELECT 1 FROM dominova_crm.projects WHERE deal_id = v_payment.deal_id) INTO v_project_exists;
    IF NOT v_project_exists THEN
      INSERT INTO dominova_crm.projects (
        deal_id, lead_id, employee_id, organization_name,
        service_description, total_amount, start_date, status
      )
      VALUES (
        v_deal.id, v_deal.lead_id, v_deal.employee_id, v_deal.organization_name,
        v_deal.service_description, v_deal.total_project_amount, CURRENT_DATE, 'approved'
      );
    END IF;

    UPDATE dominova_crm.leads
    SET pipeline_stage = CASE
      WHEN pipeline_stage IN ('new_lead', 'assigned', 'contacted', 'interested', 'sample_sent', 'proposal_pricing', 'follow_up')
      THEN 'advance_received'
      ELSE pipeline_stage
    END,
    status = 'closed_won'
    WHERE id = v_payment.lead_id;
  END IF;

  IF v_emp_profile_id IS NOT NULL THEN
    INSERT INTO dominova_crm.notifications (recipient_id, title, message, type, related_entity_type, related_entity_id)
    VALUES (
      v_emp_profile_id,
      format('Payment %s', initcap(p_action)),
      format('Your payment of INR %s for %s has been %s.', v_payment.amount, v_deal.organization_name, p_action),
      'payment_verification',
      'payment',
      p_payment_id
    );
  END IF;

  INSERT INTO dominova_crm.audit_logs (user_id, action, entity_type, entity_id, new_values)
  VALUES (
    v_verifier_id,
    format('payment_%s', p_action),
    'payments',
    p_payment_id,
    jsonb_build_object('amount', v_payment.amount, 'reason', p_reason)
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- RPC: Update Project Progress + 10% Financial Adjustment Calculation
-- ============================================================================
CREATE OR REPLACE FUNCTION dominova_crm.update_project_progress_tx(
  p_project_id UUID,
  p_new_percentage INTEGER,
  p_new_status TEXT,
  p_notes TEXT DEFAULT NULL
)
RETURNS VOID AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_project RECORD;
  v_adj_pct NUMERIC(5,2) := 10.00;
  v_adj_type TEXT := 'pending_configuration';
  v_setting_pct JSONB;
  v_setting_type JSONB;
  v_existing_adj BOOLEAN;
  v_admin RECORD;
BEGIN
  SELECT * INTO v_project FROM dominova_crm.projects WHERE id = p_project_id FOR UPDATE;
  IF v_project IS NULL THEN
    RAISE EXCEPTION 'Project not found';
  END IF;

  INSERT INTO dominova_crm.project_progress (project_id, updated_by, old_percentage, new_percentage, old_status, new_status, notes)
  VALUES (p_project_id, v_user_id, v_project.completion_percentage, p_new_percentage, v_project.status, p_new_status, p_notes);

  UPDATE dominova_crm.projects
  SET completion_percentage = p_new_percentage,
      status = p_new_status,
      actual_completion_date = CASE WHEN p_new_percentage = 100 OR p_new_status = 'completed' THEN COALESCE(actual_completion_date, CURRENT_DATE) ELSE actual_completion_date END
  WHERE id = p_project_id;

  -- When project reaches 100% completion, create configurable 10% financial adjustment record if not already present
  IF p_new_percentage = 100 OR p_new_status = 'completed' THEN
    SELECT EXISTS(SELECT 1 FROM dominova_crm.financial_adjustments WHERE project_id = p_project_id) INTO v_existing_adj;
    IF NOT v_existing_adj THEN
      SELECT value INTO v_setting_pct FROM dominova_crm.application_settings WHERE key = 'adjustment_percentage';
      SELECT value INTO v_setting_type FROM dominova_crm.application_settings WHERE key = 'adjustment_type';

      IF v_setting_pct IS NOT NULL THEN
        v_adj_pct := (v_setting_pct::TEXT)::NUMERIC;
      END IF;
      IF v_setting_type IS NOT NULL THEN
        v_adj_type := trim(both '"' from v_setting_type::TEXT);
      END IF;

      INSERT INTO dominova_crm.financial_adjustments (
        project_id, deal_id, employee_id, project_amount,
        adjustment_percentage, calculated_amount, adjustment_type, status, notes
      )
      VALUES (
        p_project_id, v_project.deal_id, v_project.employee_id, v_project.total_amount,
        v_adj_pct, ROUND((v_project.total_amount * v_adj_pct / 100.0), 2),
        v_adj_type, 'calculated', 'Auto-calculated on 100% project completion'
      );
    END IF;

    -- Notify all active admins
    FOR v_admin IN SELECT id FROM dominova_crm.profiles WHERE role = 'admin' AND is_active = true LOOP
      INSERT INTO dominova_crm.notifications (recipient_id, title, message, type, related_entity_type, related_entity_id)
      VALUES (
        v_admin.id,
        'Project Completed (100%)',
        format('Project "%s" reached 100%% completion. 10%% calculation recorded.', v_project.organization_name),
        'project_completed',
        'project',
        p_project_id
      );
    END LOOP;
  END IF;

  INSERT INTO dominova_crm.audit_logs (user_id, action, entity_type, entity_id, old_values, new_values)
  VALUES (
    v_user_id,
    'project_progress_updated',
    'projects',
    p_project_id,
    jsonb_build_object('completion_percentage', v_project.completion_percentage, 'status', v_project.status),
    jsonb_build_object('completion_percentage', p_new_percentage, 'status', p_new_status)
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- STORAGE BUCKETS (for Excel imports & Payment proofs)
-- ============================================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('lead-imports', 'lead-imports', false),
       ('payment-proofs', 'payment-proofs', false)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "lead_imports_admin_all" ON storage.objects
  FOR ALL USING (bucket_id = 'lead-imports' AND dominova_crm.is_admin());

CREATE POLICY "payment_proofs_insert_auth" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'payment-proofs' AND auth.uid() IS NOT NULL);

CREATE POLICY "payment_proofs_select_auth" ON storage.objects
  FOR SELECT USING (bucket_id = 'payment-proofs' AND auth.uid() IS NOT NULL);

-- Migration 00006: Add 'number_not_available' to leads.response_status CHECK constraint
DO $$
DECLARE
  v_constraint TEXT;
BEGIN
  SELECT conname INTO v_constraint
  FROM pg_constraint
  WHERE conrelid = 'dominova_crm.leads'::regclass
    AND contype = 'c'
    AND pg_get_constraintdef(oid) LIKE '%response_status%';

  IF v_constraint IS NOT NULL THEN
    EXECUTE format('ALTER TABLE dominova_crm.leads DROP CONSTRAINT %I', v_constraint);
  END IF;
END $$;

ALTER TABLE dominova_crm.leads
  ADD CONSTRAINT leads_response_status_check
  CHECK (response_status IN ('picked', 'didnt_pick', 'wrong_number', 'picked_call_later', 'number_not_available'));

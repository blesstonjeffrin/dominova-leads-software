-- Migration 00005: Lead Project name & description on lead_import_batches
ALTER TABLE dominova_crm.lead_import_batches
  ADD COLUMN IF NOT EXISTS project_name TEXT,
  ADD COLUMN IF NOT EXISTS description TEXT;

UPDATE dominova_crm.lead_import_batches
SET project_name = file_name
WHERE project_name IS NULL;

-- Migration 00004: Username login support
ALTER TABLE dominova_crm.profiles
  ADD COLUMN IF NOT EXISTS username TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS idx_profiles_username_lower
  ON dominova_crm.profiles (LOWER(username))
  WHERE username IS NOT NULL;

CREATE OR REPLACE FUNCTION dominova_crm.resolve_login_email(p_identifier TEXT)
RETURNS TEXT AS $$
DECLARE
  v_clean TEXT := LOWER(TRIM(p_identifier));
  v_email TEXT;
BEGIN
  IF v_clean LIKE '%@%' THEN
    RETURN v_clean;
  END IF;

  SELECT email INTO v_email
  FROM dominova_crm.profiles
  WHERE LOWER(username) = v_clean
    AND is_active = true
  LIMIT 1;

  RETURN v_email;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

GRANT EXECUTE ON FUNCTION dominova_crm.resolve_login_email(TEXT) TO anon, authenticated;

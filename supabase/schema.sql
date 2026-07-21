-- =============================================================================
-- TrueRights CRM — Complete Production Database Schema
-- =============================================================================
-- This is the SINGLE SOURCE OF TRUTH for the database.
-- Run this in the Supabase SQL Editor for a fresh project setup.
-- =============================================================================

-- ─────────────────────────────────────────────────────────────────────────────
-- 1. EXTENSIONS
-- ─────────────────────────────────────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ─────────────────────────────────────────────────────────────────────────────
-- 2. ENUMS
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TYPE user_role AS ENUM (
  'admin',
  'superadmin',
  'lawyer',
  'recruiter'
);

CREATE TYPE account_status AS ENUM (
  'active',
  'banned'
);

CREATE TYPE plaintiff_status AS ENUM (
  'Lead',
  'Left Message 1',
  'Left Message 2',
  'Left Message 3',
  'Left Message 4',
  'Left Final Message',
  'Not Interested',
  'Call Completed',
  'No Claim',
  'Ready for Sale',
  'Sent to Prospective Buyer',
  'Sold',
  'Statute of Limitations',
  'Dead',
  'Workers Comp Sold',
  'Workers Comp Ready for Sale',
  'Lead Buyer Ready for Sale',
  'Lead Buyer Sale Failed'
);

CREATE TYPE case_type AS ENUM (
  'Unknown',
  'Wrongful Termination',
  'Workers Comp',
  'Wage and Hour',
  'Personal Injury'
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 3. TABLES
-- ─────────────────────────────────────────────────────────────────────────────

-- ┌─────────────────────────────────────┐
-- │           PROFILES                  │
-- └─────────────────────────────────────┘
CREATE TABLE profiles (
  id            UUID REFERENCES auth.users ON DELETE CASCADE NOT NULL PRIMARY KEY,
  email         TEXT NOT NULL,
  role          user_role NOT NULL,
  account_status account_status NOT NULL DEFAULT 'active',
  display_id    TEXT NOT NULL,

  -- Personal / Contact
  first_name    TEXT,
  last_name     TEXT,
  phone         TEXT,
  personal_email TEXT,
  work_email    TEXT,

  -- Company & Settings
  company_name  TEXT,
  payment_way   TEXT,
  country       TEXT,
  state         TEXT,
  county        TEXT,
  leads_per_week INTEGER DEFAULT 0,
  interested_case_types case_type[],

  -- Activity
  last_active_at TIMESTAMPTZ,
  status        TEXT DEFAULT 'offline',
  created_at    TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,

  -- Constraints
  CONSTRAINT check_superadmin_email  CHECK (role <> 'superadmin' OR email LIKE '%@superadmin.com'),
  CONSTRAINT check_superadmin_active CHECK (role != 'superadmin' OR account_status = 'active'),
  CONSTRAINT profiles_display_id_key UNIQUE (display_id)
);

-- Only one superadmin allowed
CREATE UNIQUE INDEX idx_single_superadmin ON profiles (role) WHERE role = 'superadmin';

-- ┌─────────────────────────────────────┐
-- │           PLAINTIFFS                │
-- └─────────────────────────────────────┘
CREATE TABLE plaintiffs (
  id              UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  created_at      TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  display_id      TEXT NOT NULL,

  -- Core Status
  status          plaintiff_status DEFAULT 'Lead',
  status_updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()),
  case_type       case_type DEFAULT 'Unknown',
  listing_price   NUMERIC(10,2),

  -- Personal Data
  first_name      TEXT,
  last_name       TEXT,
  email           TEXT,
  phone           TEXT,
  address         TEXT,
  city            TEXT,
  state           TEXT,
  zip_code        TEXT,

  -- Employment Data
  job_title       TEXT,
  company_name    TEXT,
  years_at_company TEXT,
  years_in_domain TEXT,

  -- Dynamic Questionnaire
  questionnaire_data JSONB DEFAULT '{}'::jsonb,
  questionnaire_type TEXT,

  -- Evaluation
  plaintiff_evaluation TEXT,
  case_strength   TEXT,

  -- Assignments
  assigned_recruiter_id UUID REFERENCES profiles(id),
  assigned_lawyer_id    UUID REFERENCES profiles(id),

  -- Marketplace Flags
  is_w2_market     BOOLEAN DEFAULT FALSE,
  is_1099_market   BOOLEAN DEFAULT FALSE,
  is_wc_market     BOOLEAN DEFAULT FALSE,
  is_worker_market BOOLEAN DEFAULT FALSE,

  -- Sale / Purchase Data
  sold_date        TIMESTAMPTZ,
  sent_to_lawyer_date TIMESTAMPTZ,
  purchased_by_id  UUID REFERENCES profiles(id),
  sold_price       NUMERIC,
  sold_to_id       UUID REFERENCES profiles(id),
  purchased_by_lawyer_id UUID REFERENCES profiles(id),
  buy_status       TEXT,
  completed_appointment BOOLEAN DEFAULT FALSE,

  -- Unique display ID
  CONSTRAINT plaintiffs_display_id_key UNIQUE (display_id)
);

-- ┌─────────────────────────────────────┐
-- │           APPOINTMENTS              │
-- └─────────────────────────────────────┘
CREATE TABLE appointments (
  id                  UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  created_at          TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  date                TIMESTAMPTZ NOT NULL,
  plaintiff_id        UUID REFERENCES plaintiffs(id) ON DELETE CASCADE,
  lawyer_id           UUID REFERENCES profiles(id) ON DELETE SET NULL,
  status              TEXT DEFAULT 'Scheduled',
  confirmation_status TEXT,
  notes               TEXT
);

-- ┌─────────────────────────────────────┐
-- │         PLAINTIFF NOTES             │
-- └─────────────────────────────────────┘
CREATE TABLE plaintiff_notes (
  id           UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  created_at   TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  plaintiff_id UUID NOT NULL REFERENCES plaintiffs(id) ON DELETE CASCADE,
  author_id    UUID NOT NULL REFERENCES profiles(id),
  content      TEXT NOT NULL
);

-- ┌─────────────────────────────────────┐
-- │       LAWYER AVAILABILITY           │
-- └─────────────────────────────────────┘
CREATE TABLE lawyer_availability (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  lawyer_id  UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  start_time TIMESTAMPTZ NOT NULL,
  end_time   TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ┌─────────────────────────────────────┐
-- │        LAWYER REQUESTS              │
-- └─────────────────────────────────────┘
CREATE TABLE lawyer_requests (
  id           UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at   TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  lawyer_id    UUID NOT NULL REFERENCES profiles(id),
  plaintiff_id UUID NOT NULL REFERENCES plaintiffs(id) ON DELETE CASCADE,
  status       TEXT DEFAULT 'pending',
  message      TEXT
);

-- ─────────────────────────────────────────────────────────────────────────────
-- 4. FUNCTIONS
-- ─────────────────────────────────────────────────────────────────────────────

-- Admin tier check (used by RLS policies)
CREATE OR REPLACE FUNCTION is_admin_tier()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM profiles
    WHERE id = auth.uid()
    AND role IN ('admin', 'superadmin')
    AND account_status = 'active'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Prevent superadmin deletion
CREATE OR REPLACE FUNCTION prevent_superadmin_deletion()
RETURNS TRIGGER AS $$
BEGIN
  IF OLD.role = 'superadmin' THEN
    RAISE EXCEPTION 'Cannot delete the Superadmin profile.';
  END IF;
  RETURN OLD;
END;
$$ LANGUAGE plpgsql;

-- Auto-generate plaintiff display_id (TR-XXXXXX)
CREATE OR REPLACE FUNCTION generate_plaintiff_display_id()
RETURNS TRIGGER AS $$
DECLARE
  new_id TEXT;
  done BOOLEAN := FALSE;
BEGIN
  WHILE NOT done LOOP
    new_id := 'TR-' || LPAD(FLOOR(RANDOM() * 1000000)::TEXT, 6, '0');
    PERFORM 1 FROM public.plaintiffs WHERE display_id = new_id;
    IF NOT FOUND THEN done := TRUE; END IF;
  END LOOP;
  NEW.display_id := new_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Auto-generate profile display_id (US-XXXX)
CREATE OR REPLACE FUNCTION generate_profile_display_id()
RETURNS TRIGGER AS $$
DECLARE
  new_id TEXT;
  done BOOLEAN := FALSE;
BEGIN
  WHILE NOT done LOOP
    new_id := 'US-' || LPAD(FLOOR(RANDOM() * 10000)::TEXT, 4, '0');
    PERFORM 1 FROM public.profiles WHERE display_id = new_id;
    IF NOT FOUND THEN done := TRUE; END IF;
  END LOOP;
  NEW.display_id := new_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ─────────────────────────────────────────────────────────────────────────────
-- 5. TRIGGERS
-- ─────────────────────────────────────────────────────────────────────────────

CREATE TRIGGER trigger_prevent_superadmin_delete
  BEFORE DELETE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION prevent_superadmin_deletion();

CREATE TRIGGER trg_plaintiff_display_id
  BEFORE INSERT ON plaintiffs
  FOR EACH ROW
  WHEN (NEW.display_id IS NULL)
  EXECUTE FUNCTION generate_plaintiff_display_id();

CREATE TRIGGER trg_profile_display_id
  BEFORE INSERT ON profiles
  FOR EACH ROW
  WHEN (NEW.display_id IS NULL)
  EXECUTE FUNCTION generate_profile_display_id();

-- ─────────────────────────────────────────────────────────────────────────────
-- 6. ROW LEVEL SECURITY
-- ─────────────────────────────────────────────────────────────────────────────

ALTER TABLE profiles           ENABLE ROW LEVEL SECURITY;
ALTER TABLE plaintiffs         ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments       ENABLE ROW LEVEL SECURITY;
ALTER TABLE plaintiff_notes    ENABLE ROW LEVEL SECURITY;
ALTER TABLE lawyer_availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE lawyer_requests    ENABLE ROW LEVEL SECURITY;

-- ── PROFILES ────────────────────────────────────────────────────────────────

CREATE POLICY "profiles_select_authenticated" ON profiles
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "profiles_update_own" ON profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "profiles_update_admin" ON profiles
  FOR UPDATE USING (
    (SELECT role FROM profiles WHERE id = auth.uid()) IN ('admin', 'superadmin')
  );

CREATE POLICY "profiles_insert_admin" ON profiles
  FOR INSERT WITH CHECK (
    (SELECT role FROM profiles WHERE id = auth.uid()) IN ('admin', 'superadmin')
    OR auth.uid() = id
  );

CREATE POLICY "profiles_delete_superadmin" ON profiles
  FOR DELETE USING (
    (SELECT role FROM profiles WHERE id = auth.uid()) = 'superadmin'
  );

-- ── PLAINTIFFS ──────────────────────────────────────────────────────────────

CREATE POLICY "plaintiffs_admin_view" ON plaintiffs
  FOR SELECT USING (is_admin_tier());

CREATE POLICY "plaintiffs_lawyer_view" ON plaintiffs
  FOR SELECT USING (
    (SELECT role FROM profiles WHERE id = auth.uid()) = 'lawyer'
    AND (
      is_w2_market = TRUE OR
      is_1099_market = TRUE OR
      is_wc_market = TRUE OR
      purchased_by_id = auth.uid() OR
      assigned_lawyer_id = auth.uid()
    )
  );

CREATE POLICY "plaintiffs_recruiter_view" ON plaintiffs
  FOR SELECT USING (
    (SELECT role FROM profiles WHERE id = auth.uid()) = 'recruiter'
    AND (
      is_worker_market = TRUE OR
      purchased_by_id = auth.uid() OR
      assigned_recruiter_id = auth.uid()
    )
  );

CREATE POLICY "plaintiffs_admin_write" ON plaintiffs
  FOR ALL USING (is_admin_tier());

-- ── APPOINTMENTS ────────────────────────────────────────────────────────────

CREATE POLICY "appointments_select" ON appointments
  FOR SELECT USING (
    auth.uid() = lawyer_id OR is_admin_tier()
  );

CREATE POLICY "appointments_admin_write" ON appointments
  FOR ALL USING (is_admin_tier());

-- ── PLAINTIFF NOTES ─────────────────────────────────────────────────────────

CREATE POLICY "notes_select" ON plaintiff_notes
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM plaintiffs WHERE id = plaintiff_notes.plaintiff_id)
  );

CREATE POLICY "notes_insert" ON plaintiff_notes
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- ── LAWYER AVAILABILITY ─────────────────────────────────────────────────────

CREATE POLICY "availability_lawyer_manage" ON lawyer_availability
  FOR ALL USING (auth.uid() = lawyer_id);

CREATE POLICY "availability_admin_view" ON lawyer_availability
  FOR SELECT USING (is_admin_tier());

-- ── LAWYER REQUESTS ─────────────────────────────────────────────────────────

CREATE POLICY "lr_admin_select" ON lawyer_requests
  FOR SELECT USING (is_admin_tier());

CREATE POLICY "lr_admin_update" ON lawyer_requests
  FOR UPDATE USING (is_admin_tier());

CREATE POLICY "lr_lawyer_select" ON lawyer_requests
  FOR SELECT USING (lawyer_id = auth.uid());

CREATE POLICY "lr_lawyer_insert" ON lawyer_requests
  FOR INSERT WITH CHECK (lawyer_id = auth.uid());

CREATE POLICY "lr_lawyer_delete" ON lawyer_requests
  FOR DELETE USING (lawyer_id = auth.uid() AND status = 'pending');

-- ─────────────────────────────────────────────────────────────────────────────
-- 7. GRANTS
-- ─────────────────────────────────────────────────────────────────────────────
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
-- NOTE: anon role gets NO table privileges — public intake uses service-role admin client

-- ─────────────────────────────────────────────────────────────────────────────
-- 8. INDEXES
-- ─────────────────────────────────────────────────────────────────────────────
CREATE INDEX idx_profiles_role            ON profiles(role);
CREATE INDEX idx_profiles_display_id      ON profiles(display_id);
CREATE INDEX idx_plaintiffs_status        ON plaintiffs(status);
CREATE INDEX idx_plaintiffs_status_updated ON plaintiffs(status_updated_at);
CREATE INDEX idx_plaintiffs_display_id    ON plaintiffs(display_id);
CREATE INDEX idx_plaintiffs_recruiter     ON plaintiffs(assigned_recruiter_id);
CREATE INDEX idx_plaintiffs_lawyer        ON plaintiffs(assigned_lawyer_id);
CREATE INDEX idx_plaintiffs_market_w2     ON plaintiffs(is_w2_market)  WHERE is_w2_market = TRUE;
CREATE INDEX idx_plaintiffs_market_1099   ON plaintiffs(is_1099_market) WHERE is_1099_market = TRUE;
CREATE INDEX idx_plaintiffs_market_wc     ON plaintiffs(is_wc_market)  WHERE is_wc_market = TRUE;
CREATE INDEX idx_plaintiffs_market_worker ON plaintiffs(is_worker_market) WHERE is_worker_market = TRUE;
CREATE INDEX idx_appointments_lawyer      ON appointments(lawyer_id);
CREATE INDEX idx_appointments_plaintiff   ON appointments(plaintiff_id);
CREATE INDEX idx_lawyer_requests_lawyer   ON lawyer_requests(lawyer_id);
CREATE INDEX idx_lawyer_requests_plaintiff ON lawyer_requests(plaintiff_id);
CREATE INDEX idx_lawyer_availability_lawyer ON lawyer_availability(lawyer_id);
CREATE INDEX idx_plaintiffs_purchased_by ON plaintiffs(purchased_by_id) WHERE purchased_by_id IS NOT NULL;
CREATE INDEX idx_plaintiffs_sold_to ON plaintiffs(sold_to_id) WHERE sold_to_id IS NOT NULL;

-- Force PostgREST schema cache reload
NOTIFY pgrst, 'reload schema';

-- =============================================================================
-- Lovable Enterprise FinServ Reference Schema & Row-Level Security (RLS)
-- Author: Thomas Richard Jolley
-- Purpose: Production-grade PostgreSQL / Supabase governance pattern for
--          regulated financial institutions (tenant isolation, restricted-list
--          enforcement, CISO-only policy mutation, append-only SIEM audit log).
-- =============================================================================

create extension if not exists pgcrypto;

-- 1. Roles aligned to Enterprise IdP / SCIM group mapping
create type public.finserv_role as enum (
  'analyst',
  'portfolio_manager',
  'compliance_officer',
  'enterprise_ciso'
);

create type public.connector_status as enum (
  'allowed',
  'approval_required',
  'blocked'
);

-- 2. Organizations & User Role Directory (provisioned via SCIM from Okta / Entra)
create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  sso_provider text not null default 'okta_saml',
  scim_enabled boolean not null default true,
  data_residency text not null default 'us-east',
  public_publishing_allowed boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.org_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  org_id uuid not null references public.organizations(id) on delete cascade,
  email text not null,
  role public.finserv_role not null default 'analyst',
  desk text not null default 'TMT_Equities',
  created_at timestamptz not null default now()
);

-- 3. Buy-Side Equity Coverage Table (contains normal + MNPI/restricted rows)
create table public.coverage_equities (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  ticker text not null,
  company_name text not null,
  subsector text not null,
  ev_ntm_rev numeric(6,2) not null,
  ntm_growth_pct numeric(5,2) not null,
  rule_of_40 numeric(5,2) not null,
  last_sec_filing text not null,
  conviction_tier text not null check (conviction_tier in ('Core', 'Watchlist', 'Short', 'Restricted')),
  is_restricted boolean not null default false,
  published_internal boolean not null default false,
  updated_by uuid references auth.users(id),
  updated_at timestamptz not null default now()
);

-- 4. Enterprise Connector Allowlist (mutable ONLY by Enterprise CISO)
create table public.connector_policies (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organizations(id) on delete cascade,
  connector_name text not null,
  category text not null,
  status public.connector_status not null default 'blocked',
  data_classification text not null default 'Confidential',
  updated_by uuid references auth.users(id),
  updated_at timestamptz not null default now(),
  unique (org_id, connector_name)
);

-- 5. Immutable Append-Only Audit Log (SIEM export target)
create table public.audit_logs (
  id bigint generated always as identity primary key,
  org_id uuid not null references public.organizations(id) on delete cascade,
  actor_user_id uuid references auth.users(id),
  actor_email text not null,
  actor_role public.finserv_role not null,
  action_type text not null,
  resource text not null,
  outcome text not null check (outcome in ('ALLOWED', 'DENIED', 'FLAGGED')),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- =============================================================================
-- SECURITY DEFINER HELPERS (Prevent RLS recursion; strictly pinned search_path)
-- =============================================================================

create or replace function public.current_user_org_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select org_id from public.org_members where user_id = auth.uid() limit 1;
$$;

create or replace function public.current_user_role()
returns public.finserv_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.org_members where user_id = auth.uid() limit 1;
$$;

-- =============================================================================
-- ENABLE & FORCE ROW LEVEL SECURITY ON EVERY TABLE
-- =============================================================================

alter table public.organizations enable row level security;
alter table public.organizations force row level security;

alter table public.org_members enable row level security;
alter table public.org_members force row level security;

alter table public.coverage_equities enable row level security;
alter table public.coverage_equities force row level security;

alter table public.connector_policies enable row level security;
alter table public.connector_policies force row level security;

alter table public.audit_logs enable row level security;
alter table public.audit_logs force row level security;

-- =============================================================================
-- RLS POLICIES
-- =============================================================================

-- Organizations: tenant-scoped read only
create policy "org_select_own"
on public.organizations for select
using (id = public.current_user_org_id());

-- Org members: users see their own record; Compliance & CISO see org directory
create policy "org_members_select_scoped"
on public.org_members for select
using (
  org_id = public.current_user_org_id()
  and (
    user_id = auth.uid()
    or public.current_user_role() in ('compliance_officer', 'enterprise_ciso')
  )
);

-- Coverage Equities: strict tenant isolation + Restricted List wall-crossing gate
create policy "coverage_select_tenant_and_wall"
on public.coverage_equities for select
using (
  org_id = public.current_user_org_id()
  and (
    is_restricted = false
    or public.current_user_role() in ('portfolio_manager', 'compliance_officer', 'enterprise_ciso')
  )
);

-- Analysts can insert/update ONLY non-restricted, unpublished drafts
create policy "coverage_analyst_write_non_restricted"
on public.coverage_equities for insert
with check (
  org_id = public.current_user_org_id()
  and is_restricted = false
  and published_internal = false
  and public.current_user_role() in ('analyst', 'portfolio_manager')
);

create policy "coverage_pm_publish_and_update"
on public.coverage_equities for update
using (
  org_id = public.current_user_org_id()
  and public.current_user_role() = 'portfolio_manager'
)
with check (
  org_id = public.current_user_org_id()
  and public.current_user_role() = 'portfolio_manager'
);

-- Connector Policies: everyone in org can inspect allowlist; ONLY CISO can mutate
create policy "connectors_select_org"
on public.connector_policies for select
using (org_id = public.current_user_org_id());

create policy "connectors_ciso_mutate"
on public.connector_policies for all
using (
  org_id = public.current_user_org_id()
  and public.current_user_role() = 'enterprise_ciso'
)
with check (
  org_id = public.current_user_org_id()
  and public.current_user_role() = 'enterprise_ciso'
);

-- Audit Logs: APPEND-ONLY. Zero UPDATE or DELETE policies permitted.
create policy "audit_insert_own_org"
on public.audit_logs for insert
with check (
  org_id = public.current_user_org_id()
  and actor_user_id = auth.uid()
);

create policy "audit_select_privileged"
on public.audit_logs for select
using (
  org_id = public.current_user_org_id()
  and public.current_user_role() in ('compliance_officer', 'enterprise_ciso', 'portfolio_manager')
);

-- Hard database-level immutability guard (defense in depth against service-role mistakes)
create or replace function public.prevent_audit_log_mutation()
returns trigger
language plpgsql
as $$
begin
  raise exception 'audit_logs is immutable (append-only for SEC/SOC2 compliance)';
end;
$$;

create trigger trg_audit_logs_immutable
before update or delete on public.audit_logs
for each row execute function public.prevent_audit_log_mutation();

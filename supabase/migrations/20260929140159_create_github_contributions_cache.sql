create table public.github_contributions (
  login text not null,
  year integer not null check (year between 2008 and 2100),
  total integer not null default 0,
  calendar jsonb not null default '{"weeks":[]}'::jsonb,
  contribution_years integer[] not null default '{}',
  has_restricted boolean not null default false,
  fetched_at timestamptz not null default now(),
  primary key (login, year)
);

comment on table public.github_contributions is
  'Server-side cache of public GitHub contribution calendars, keyed by login and year. Written and read only by the github-contributions edge function using the service_role key. Not exposed to the browser.';

alter table public.github_contributions enable row level security;

revoke all on table public.github_contributions from anon, authenticated;

grant all on table public.github_contributions to service_role;

create index github_contributions_fetched_at_idx
  on public.github_contributions (fetched_at);

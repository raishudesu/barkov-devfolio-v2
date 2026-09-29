import { createClient } from "@supabase/supabase-js"

const GITHUB_GRAPHQL = "https://api.github.com/graphql"
const DEFAULT_LOGIN = "raishudesu"
const MIN_YEAR = 2008
const CURRENT_YEAR_CACHE_MS = 60 * 60 * 1000
const PAST_YEAR_CACHE_MS = 24 * 60 * 60 * 1000

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
}

const CONTRIBUTION_QUERY = `
  query PortfolioContributions($login: String!, $from: DateTime!, $to: DateTime!) {
    user(login: $login) {
      contributionsCollection {
        contributionYears
      }
      calendar: contributionsCollection(from: $from, to: $to) {
        hasAnyRestrictedContributions
        contributionCalendar {
          totalContributions
          weeks {
            firstDay
            contributionDays {
              date
              contributionCount
              contributionLevel
            }
          }
        }
      }
    }
  }
`

type ContributionDay = {
  date: string
  count: number
  level: string
}

type ContributionWeek = { firstDay: string; days: ContributionDay[] }

type GraphqlWeek = {
  firstDay: string
  contributionDays?: { date: string; contributionCount: number; contributionLevel: string }[]
}

type GraphqlPayload = {
  data?: {
    user?: {
      contributionsCollection?: { contributionYears?: number[] }
      calendar?: {
        hasAnyRestrictedContributions?: boolean
        contributionCalendar?: {
          totalContributions?: number
          weeks?: GraphqlWeek[]
        }
      }
    } | null
  }
  errors?: { message: string }[]
}

type CachedRow = {
  login: string
  year: number
  total: number
  calendar: { weeks: ContributionWeek[] }
  contribution_years: number[]
  has_restricted: boolean
  fetched_at: string
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
  })
}

function resolveYear(raw: string | null): number | null {
  const currentYear = new Date().getUTCFullYear()
  if (raw === null || raw === "") return currentYear

  const parsed = Number(raw)
  if (!Number.isInteger(parsed) || parsed < MIN_YEAR || parsed > currentYear) {
    return null
  }
  return parsed
}

function toResponse(row: CachedRow, year: number) {
  return {
    login: row.login,
    year,
    total: row.total,
    contributionYears: row.contribution_years ?? [],
    weeks: row.calendar?.weeks ?? [],
    hasRestrictedContributions: row.has_restricted,
    cached: true,
    fetchedAt: row.fetched_at,
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: CORS_HEADERS })
  }
  if (req.method !== "GET") {
    return json({ error: "method_not_allowed" }, 405)
  }

  const token = Deno.env.get("GITHUB_TOKEN")
  if (!token) {
    return json({ error: "github_token_not_configured" }, 500)
  }

  const login = Deno.env.get("GITHUB_LOGIN") || DEFAULT_LOGIN

  const url = new URL(req.url)
  const year = resolveYear(url.searchParams.get("year"))
  if (year === null) {
    return json({ error: "invalid_year" }, 400)
  }
  const forceRefresh = url.searchParams.get("refresh") === "1"

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    { auth: { persistSession: false } },
  )

  const ttl = year === new Date().getUTCFullYear()
    ? CURRENT_YEAR_CACHE_MS
    : PAST_YEAR_CACHE_MS

  const { data: cached, error: cacheError } = await supabase
    .from("github_contributions")
    .select("*")
    .eq("login", login)
    .eq("year", year)
    .maybeSingle()

  if (cacheError) {
    console.error("cache read failed", cacheError)
  }

  if (cached && !forceRefresh) {
    const age = Date.now() - new Date(cached.fetched_at).getTime()
    if (age < ttl) return json(toResponse(cached as CachedRow, year))
  }

  const graphqlRes = await fetch(GITHUB_GRAPHQL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": "barkov-devfolio-github-contributions",
    },
    body: JSON.stringify({
      query: CONTRIBUTION_QUERY,
      variables: {
        login,
        from: `${year}-01-01T00:00:00Z`,
        to: `${year}-12-31T23:59:59Z`,
      },
    }),
  })

  if (!graphqlRes.ok) {
    const detail = await graphqlRes.text()
    console.error(`github graphql http ${graphqlRes.status}`, detail)
    if (cached) return json(toResponse(cached as CachedRow, year))
    return json({ error: "github_request_failed", status: graphqlRes.status }, 502)
  }

  const payload: GraphqlPayload = await graphqlRes.json()
  if (payload.errors?.length) {
    console.error("github graphql errors", payload.errors)
    if (cached) return json(toResponse(cached as CachedRow, year))
    return json({ error: "github_query_failed" }, 502)
  }

  const user = payload.data?.user
  if (!user) {
    return json({ error: "github_user_not_found", login }, 404)
  }

  const weeks: ContributionWeek[] = (user.calendar?.contributionCalendar?.weeks ?? [])
    .map((week) => ({
      firstDay: week.firstDay,
      days: (week.contributionDays ?? []).map((day) => ({
        date: day.date,
        count: day.contributionCount,
        level: day.contributionLevel,
      })),
    }))

  const row = {
    login,
    year,
    total: user.calendar?.contributionCalendar?.totalContributions ?? 0,
    calendar: { weeks },
    contribution_years: user.contributionsCollection?.contributionYears ?? [year],
    has_restricted: Boolean(user.calendar?.hasAnyRestrictedContributions),
    fetched_at: new Date().toISOString(),
  }

  const { error: upsertError } = await supabase
    .from("github_contributions")
    .upsert(row, { onConflict: "login,year" })
  if (upsertError) {
    console.error("cache write failed", upsertError)
  }

  return json({
    login: row.login,
    year: row.year,
    total: row.total,
    contributionYears: row.contribution_years,
    weeks: row.calendar.weeks,
    hasRestrictedContributions: row.has_restricted,
    cached: false,
    fetchedAt: row.fetched_at,
  })
})

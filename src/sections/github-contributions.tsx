import { useEffect, useMemo, useState } from "react";
import Counter from "@/components/react-bits/counter";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ArrowSquareOut, CaretUp } from "@phosphor-icons/react";
import type { ContributionLevel, GithubContributions } from "@/lib/types";

const CELL = 9;
const GAP = 3;
const PITCH = CELL + GAP;
const DAY_LABEL_WIDTH = 22;
const FALLBACK_YEARS = 5;

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const LEVEL_CLASS: Record<ContributionLevel, string> = {
  NONE: "bg-contrib-empty",
  FIRST_QUARTILE: "bg-contrib-1",
  SECOND_QUARTILE: "bg-contrib-2",
  THIRD_QUARTILE: "bg-contrib-3",
  FOURTH_QUARTILE: "bg-contrib-4",
};

const LEGEND: ContributionLevel[] = [
  "NONE",
  "FIRST_QUARTILE",
  "SECOND_QUARTILE",
  "THIRD_QUARTILE",
  "FOURTH_QUARTILE",
];

const DAY_LABELS = ["", "Mon", "", "Wed", "", "Fri", ""];

function utcDay(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function dayTitle(date: string, count: number) {
  const label = utcDay(date).toLocaleDateString("en-US", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
  const amount =
    count === 0
      ? "No contributions"
      : `${count} contribution${count === 1 ? "" : "s"}`;
  return `${amount} on ${label}`;
}

async function fetchContributions(
  year: number,
): Promise<GithubContributions | null> {
  const base = import.meta.env.VITE_SUPABASE_URL;
  if (!base) return null;

  const res = await fetch(
    `${base}/functions/v1/github-contributions?year=${year}`,
  );
  if (!res.ok) return null;
  return (await res.json()) as GithubContributions;
}

const GithubContributionsSection = () => {
  const currentYear = new Date().getFullYear();
  const [year, setYear] = useState(currentYear);
  const [data, setData] = useState<GithubContributions | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    fetchContributions(year)
      .then((result) => {
        if (cancelled) return;
        if (result) {
          setData(result);
          setFailed(false);
        } else {
          setFailed(true);
        }
      })
      .catch((err) => {
        if (cancelled) return;
        console.error("github contributions request failed", err);
        setFailed(true);
      });

    return () => {
      cancelled = true;
    };
  }, [year]);

  const days = useMemo(
    () => (data?.weeks ?? []).flatMap((week) => week.days),
    [data],
  );

  const monthLabels = useMemo(() => {
    const weeks = data?.weeks ?? [];
    return weeks.map((week, i) => {
      const month = utcDay(week.firstDay).getUTCMonth();
      const previous = i > 0 ? utcDay(weeks[i - 1].firstDay).getUTCMonth() : -1;
      return month !== previous ? MONTHS[month] : null;
    });
  }, [data]);

  const years = useMemo(() => {
    const fromApi = (data?.contributionYears ?? [])
      .filter((y) => y <= currentYear)
      .sort((a, b) => b - a);
    const result = fromApi.length > 0 ? fromApi : [currentYear];
    for (let i = 1; i < FALLBACK_YEARS; i += 1) {
      const candidate = currentYear - i;
      if (!result.includes(candidate)) result.push(candidate);
    }
    return result.sort((a, b) => b - a);
  }, [data, currentYear]);

  if (!data) {
    if (failed) return null;

    return (
      <section className="mb-14">
        <Skeleton className="h-3 w-24 mb-4" />
        <Skeleton className="h-10 w-32 mb-4" />
        <Skeleton className="h-[81px] w-full" />
      </section>
    );
  }

  const switching = data.year !== year;

  return (
    <section className="mb-14">
      <div className="flex items-center justify-between mb-4">
        <p className="text-[11px] font-mono uppercase tracking-[0.1em] text-gray-400">
          05 — github
        </p>

        <DropdownMenu>
          <DropdownMenuTrigger className="flex items-center gap-1 text-[11px] font-mono uppercase tracking-[0.1em] text-gray-500 hover:text-primary transition-colors cursor-pointer">
            {year} <CaretUp size={12} />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-20">
            <DropdownMenuRadioGroup
              value={String(year)}
              onValueChange={(value) => setYear(Number(value))}
            >
              {years.map((option) => (
                <DropdownMenuRadioItem key={option} value={String(option)}>
                  {option}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="flex items-baseline gap-2 mb-4">
        <Counter
          value={data.total}
          intro
          fontSize="2.25rem"
          fontWeight={400}
          className="font-mono tracking-tight"
        />
        <a
          href={`https://github.com/${data.login}?tab=overview&from=${year}-01-01&to=${year}-12-31`}
          target="_blank"
          rel="noreferrer"
          className="text-[11px] font-mono uppercase tracking-[0.1em] text-gray-500 hover:text-primary flex items-center gap-1"
        >
          contributions in {year} <ArrowSquareOut size={12} />
        </a>
      </div>

      <div
        className={`overflow-x-auto scrollbar-thin transition-opacity ${
          switching ? "opacity-40" : "opacity-100"
        }`}
      >
        <div className="w-max">
          <div className="flex mb-1.5">
            <div style={{ width: DAY_LABEL_WIDTH, marginRight: GAP }} />
            <div className="relative h-3">
              {monthLabels.map((label, i) =>
                label ? (
                  <span
                    key={i}
                    className="absolute top-0 text-[9px] font-mono uppercase text-gray-400"
                    style={{ left: i * PITCH }}
                  >
                    {label}
                  </span>
                ) : null,
              )}
            </div>
          </div>

          <div className="flex">
            <div
              className="grid shrink-0"
              style={{
                width: DAY_LABEL_WIDTH,
                marginRight: GAP,
                gridTemplateRows: `repeat(7, ${CELL}px)`,
                gap: GAP,
              }}
            >
              {DAY_LABELS.map((label, i) => (
                <span
                  key={i}
                  className="text-[9px] font-mono text-gray-400 leading-none"
                >
                  {label}
                </span>
              ))}
            </div>

            <div
              className="grid grid-flow-col grid-rows-7"
              role="img"
              aria-label={`${data.total} public contributions on GitHub in ${year}`}
              style={{
                gridAutoColumns: `${CELL}px`,
                gridTemplateRows: `repeat(7, ${CELL}px)`,
                gap: GAP,
              }}
            >
              {days.map((day) => (
                <div
                  key={day.date}
                  title={dayTitle(day.date, day.count)}
                  className={`rounded-[2px] ${LEVEL_CLASS[day.level]}`}
                  style={{ width: CELL, height: CELL }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-1 mt-3">
        <span className="text-[9px] font-mono uppercase tracking-[0.1em] text-gray-400 mr-1">
          less
        </span>
        {LEGEND.map((level) => (
          <div
            key={level}
            className={`rounded-[2px] ${LEVEL_CLASS[level]}`}
            style={{ width: CELL, height: CELL }}
          />
        ))}
        <span className="text-[9px] font-mono uppercase tracking-[0.1em] text-gray-400 ml-1">
          more
        </span>
      </div>

      {/* {data.hasRestrictedContributions && (
        <p className="text-[11px] font-mono uppercase tracking-[0.08em] text-gray-400 mt-3">
          private contributions included — check profile settings
        </p>
      )} */}
    </section>
  );
};

export default GithubContributionsSection;

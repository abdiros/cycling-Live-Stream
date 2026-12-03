import React, { useState, useEffect, useCallback } from "react";
import { Bell, Calendar, Clock, Tv, Play, Check, RefreshCw } from "lucide-react";
import { resolveStreamSourceForRace } from "../data/streamSources";

export interface SelectedRaceStream {
  raceTitle: string;
  streamUrl: string;
}

interface RaceScheduleProps {
  onWatchLive?: (selected: SelectedRaceStream) => void;
  onNavigateAlerts?: () => void;
}

interface UciApiItem {
  name?: string;
  disciplineCode?: string;
  disciplineName?: string;
  classCode?: string;
  venue?: string;
  countryCode?: string;
  startDate?: string;
  endDate?: string;
}

interface ScheduleRow {
  race: string;
  coverage: string;
  time: string;
  channel: string;
  status: "LIVE" | "FREE" | "UPCOMING";
  streamUrl: string;
}

const UCI_API_URL = "https://uci-competition.tech.uci.ch/api/competitions";

const DISCIPLINES = [
  { code: "ALL", label: "All Races" },
  { code: "ROA", label: "Road" },
  { code: "CRO", label: "Cyclo-cross" },
  { code: "CTR", label: "Track" },
  { code: "GRA", label: "Gravel" },
  { code: "MTB", label: "MTB" },
  { code: "BMX", label: "BMX" }
] as const;

const MAJOR_CLASSES = new Set([
  "1.UWT",
  "2.UWT",
  "1.WWT",
  "2.WWT",
  "1.PRO",
  "2.PRO",
  "1.1",
  "2.1",
  "CDM",
  "CM",
  "C1",
  "1",
  "CC"
]);

const FREE_UCI_CLASSES = new Set(["CDM", "CM", "CPTG", "NCUP", "1.NCUP", "2.NCUP"]);

const FALLBACK_ROWS: ScheduleRow[] = [
  {
    race: "UCI WorldTour Live",
    coverage: "Daily Stage Coverage & Final Kilometers",
    time: "13:30 GMT",
    channel: "Eurosport 2 HD",
    status: "LIVE",
    streamUrl: resolveStreamSourceForRace("UCI WorldTour Live", "ROA")
  },
  {
    race: "Monument Classics & One-Day Races",
    coverage: "Full Broadcast & Highlight Replay Guide",
    time: "12:15 GMT",
    channel: "Eurosport / Discovery+",
    status: "UPCOMING",
    streamUrl: resolveStreamSourceForRace("Monument Classics", "ROA")
  },
  {
    race: "UCI Track, Gravel & Cyclo-cross",
    coverage: "Official Free Live Stream",
    time: "16:00 GMT",
    channel: "UCI YouTube",
    status: "FREE",
    streamUrl: resolveStreamSourceForRace("UCI Track, Gravel & Cyclo-cross", "CTR")
  }
];

function formatDateLabel(isoDate: string): string {
  if (!isoDate) return "-";
  const parsed = new Date(`${isoDate}T12:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
    timeZone: "UTC"
  });
}

export default function RaceSchedule({ onWatchLive, onNavigateAlerts }: RaceScheduleProps) {
  const [alertSaved, setAlertSaved] = useState(false);
  const [rows, setRows] = useState<ScheduleRow[]>(FALLBACK_ROWS);
  const [loading, setLoading] = useState(true);
  const [discipline, setDiscipline] = useState<string>("ALL");
  const [majorOnly, setMajorOnly] = useState<boolean>(false);

  const fetchUciSchedule = useCallback(async () => {
    setLoading(true);
    try {
      const today = new Date().toISOString().slice(0, 10);
      const url = new URL(UCI_API_URL);
      url.searchParams.set("dateFrom", today);
      url.searchParams.set("sortBy", "startDate");
      url.searchParams.set("sortOrder", "asc");
      url.searchParams.set("limit", "80");
      if (discipline !== "ALL") {
        url.searchParams.set("disciplineCode", discipline);
      }

      const res = await fetch(url.toString(), {
        headers: { Accept: "application/json" }
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const data: { items?: UciApiItem[] } = await res.json();
      const items = Array.isArray(data?.items) ? data.items : [];
      const defaultSelected = new Set(["ROA", "CRO", "CTR", "GRA", "MTB", "BMX"]);

      const liveRows: ScheduleRow[] = [];
      const upcomingRows: ScheduleRow[] = [];
      const seen = new Set<string>();

      for (const item of items) {
        const rawName = (item.name || "").replace(/\|/g, "-").replace(/\s+/g, " ").trim();
        if (!rawName) continue;

        const discCode = (item.disciplineCode || "").toUpperCase();
        const classCode = (item.classCode || "").toUpperCase();

        if (discipline === "ALL" && !defaultSelected.has(discCode)) {
          continue;
        }
        if (discipline !== "ALL" && discCode !== discipline) {
          continue;
        }
        if (majorOnly && !MAJOR_CLASSES.has(classCode)) {
          continue;
        }

        const dedupKey = rawName.toLowerCase().replace(/[^a-z0-9]+/g, "");
        if (!dedupKey || seen.has(dedupKey)) continue;
        seen.add(dedupKey);

        const start = item.startDate || "";
        const end = item.endDate || start;
        const isLive = start !== "" && start <= today && today <= end;
        const isFree = FREE_UCI_CLASSES.has(classCode);

        const discName = (item.disciplineName || discCode).trim();
        const location = [item.venue, item.countryCode].filter(Boolean).join(", ");
        const coverage = location ? `${discName} · ${location}` : `${discName} (${classCode || "UCI"})`;

        let channel = "Eurosport / Discovery+";
        if (isFree) {
          channel = "UCI YouTube / Eurosport";
        } else if (discCode === "CRO" && (classCode === "C1" || classCode === "C2")) {
          channel = "Sporza / Eurosport";
        }

        const row: ScheduleRow = {
          race: rawName,
          coverage,
          time: isLive ? "LIVE TODAY" : formatDateLabel(start),
          channel,
          status: isLive ? "LIVE" : isFree ? "FREE" : "UPCOMING",
          streamUrl: resolveStreamSourceForRace(rawName, discCode)
        };

        if (isLive) {
          liveRows.push(row);
        } else {
          upcomingRows.push(row);
        }
      }

      const merged = [...liveRows, ...upcomingRows].slice(0, 6);
      setRows(merged.length > 0 ? merged : FALLBACK_ROWS);
    } catch {
      setRows(FALLBACK_ROWS);
    } finally {
      setLoading(false);
    }
  }, [discipline, majorOnly]);

  useEffect(() => {
    fetchUciSchedule();
  }, [fetchUciSchedule]);

  return (
    <section
      className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg overflow-hidden shadow-sm dark:shadow-xl transition-colors"
      id="race-schedule"
    >
      {/* Card Header */}
      <div className="bg-neutral-50 dark:bg-neutral-950 px-3 sm:px-5 py-2.5 sm:py-3.5 border-b border-neutral-200 dark:border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className="p-1.5 sm:p-2 rounded-md bg-red-50 dark:bg-red-600/10 border border-red-200 dark:border-red-600/30 text-red-600 dark:text-red-500 shrink-0">
            <Calendar className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </div>
          <div className="min-w-0">
            <h3 className="font-display font-bold text-xs sm:text-base text-neutral-900 dark:text-white uppercase tracking-wide leading-tight">
              Today&apos;s Cycling Broadcast Schedule
            </h3>
            <p className="text-neutral-500 dark:text-neutral-400 text-[11px] sm:text-xs mt-0.5 line-clamp-1 sm:line-clamp-none">
              Live &amp; upcoming UCI WorldTour, Cyclo-cross, Track &amp; Gravel fixtures synced from the Official UCI Calendar.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setAlertSaved((prev) => !prev)}
          className="self-start sm:self-auto inline-flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white font-display font-bold uppercase text-[11px] sm:text-xs tracking-wider px-3 py-1.5 sm:px-4 sm:py-2 rounded shadow-sm transition-all cursor-pointer shrink-0"
        >
          {alertSaved ? <Check className="h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0" /> : <Bell className="h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0" />}
          <span>{alertSaved ? "Alerts Info Open" : "Get Live Race Alerts"}</span>
        </button>
      </div>

      {/* Discipline Filter Bar (compact horizontal strip on mobile) */}
      <div className="bg-neutral-50/70 dark:bg-neutral-950/70 px-3 sm:px-5 py-2 border-b border-neutral-200 dark:border-neutral-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div
          className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 sm:pb-0 sm:flex-wrap"
          role="group"
          aria-label="Filter races by UCI discipline"
        >
          {DISCIPLINES.map((item) => {
            const active = discipline === item.code;
            return (
              <button
                key={item.code}
                type="button"
                onClick={() => setDiscipline(item.code)}
                className={`px-2 sm:px-2.5 py-1 rounded text-[10px] sm:text-[11px] font-mono font-semibold border transition-colors cursor-pointer shrink-0 ${
                  active
                    ? "bg-red-600 border-red-600 text-white dark:bg-red-600/20 dark:border-red-600 dark:text-white"
                    : "bg-white dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:border-neutral-300 dark:hover:border-neutral-700"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setMajorOnly((prev) => !prev)}
            className={`px-2 sm:px-2.5 py-1 rounded text-[10px] sm:text-[11px] font-mono border transition-colors cursor-pointer ${
              majorOnly
                ? "bg-amber-100 border-amber-400 text-amber-800 dark:bg-amber-950/70 dark:border-amber-700 dark:text-amber-300"
                : "bg-white dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white"
            }`}
          >
            {majorOnly ? "Major Races: ON" : "Major Races"}
          </button>

          <button
            type="button"
            onClick={fetchUciSchedule}
            disabled={loading}
            aria-label="Refresh UCI schedule"
            className="inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded text-[10px] sm:text-[11px] font-mono bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300 hover:border-red-600 hover:text-red-600 dark:hover:text-white transition-colors cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`h-3 w-3 ${loading ? "animate-spin" : ""}`} />
            <span>Sync UCI</span>
          </button>
        </div>
      </div>

      {/* Optional Race Alerts Helper */}
      {alertSaved && (
        <div className="bg-neutral-50 dark:bg-neutral-950/80 border-b border-neutral-200 dark:border-neutral-800 px-3 sm:px-5 py-2.5 text-xs text-neutral-600 dark:text-neutral-300 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <span>
            Bookmark <strong className="text-neutral-900 dark:text-white">cyclinglivestream.com</strong> before stage start, or contact our team to request direct live stream updates.
          </span>
          {onNavigateAlerts && (
            <button
              type="button"
              onClick={onNavigateAlerts}
              className="self-start sm:self-auto shrink-0 bg-neutral-200 hover:bg-neutral-300 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-900 dark:text-white font-mono text-[11px] px-3 py-1.5 rounded cursor-pointer"
            >
              Contact for Alerts
            </button>
          )}
        </div>
      )}

      {/* Column Labels (Desktop) */}
      <div className="hidden md:grid md:grid-cols-12 gap-4 px-5 py-2.5 bg-neutral-50/80 dark:bg-neutral-950/60 border-b border-neutral-200 dark:border-neutral-800/80 text-[10px] font-mono uppercase tracking-wider text-neutral-500">
        <div className="col-span-5">Competition &amp; Coverage</div>
        <div className="col-span-2">Date / Time</div>
        <div className="col-span-3">Broadcaster</div>
        <div className="col-span-2 text-right">Stream</div>
      </div>

      {/* Broadcast Rows (Compact on phone for smooth scrolling) */}
      <div className="divide-y divide-neutral-200 dark:divide-neutral-800/80">
        {rows.map((row) => (
          <div
            key={`${row.race}-${row.time}`}
            className="px-3 sm:px-5 py-2 sm:py-3 hover:bg-neutral-50 dark:hover:bg-neutral-950/50 transition-colors flex flex-col md:grid md:grid-cols-12 md:items-center gap-1.5 md:gap-4"
          >
            <div className="md:col-span-5 flex flex-col gap-0.5 min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                <span
                  className={`inline-flex items-center gap-1 text-[9px] sm:text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border shrink-0 ${
                    row.status === "LIVE"
                      ? "bg-red-50 border-red-200 text-red-700 dark:bg-red-950/80 dark:border-red-700/60 dark:text-red-300"
                      : row.status === "FREE"
                      ? "bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-950/60 dark:border-emerald-800/50 dark:text-emerald-400"
                      : "bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-950/60 dark:border-amber-800/50 dark:text-amber-300"
                  }`}
                >
                  {row.status === "LIVE" && (
                    <span className="h-1.5 w-1.5 rounded-full bg-red-500 animate-pulse" />
                  )}
                  {row.status}
                </span>
                <span className="font-semibold text-xs sm:text-sm text-neutral-900 dark:text-white leading-snug truncate">
                  {row.race}
                </span>
              </div>
              <span className="text-[11px] sm:text-xs text-neutral-500 dark:text-neutral-400 truncate">
                {row.coverage}
              </span>
            </div>

            {/* Compact horizontal footer row on mobile, seamless grid cells on desktop */}
            <div className="flex items-center justify-between gap-2 md:contents">
              <div className="flex items-center gap-2.5 min-w-0 md:contents">
                <div className="md:col-span-2 flex items-center gap-1 text-[11px] sm:text-xs font-mono text-neutral-600 dark:text-neutral-300 shrink-0">
                  <Clock className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-neutral-400 dark:text-neutral-500 shrink-0" />
                  <span>{row.time}</span>
                </div>

                <div className="md:col-span-3 flex items-center gap-1 text-[11px] sm:text-xs text-neutral-600 dark:text-neutral-300 min-w-0">
                  <Tv className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-red-500 shrink-0" />
                  <span className="truncate">{row.channel}</span>
                </div>
              </div>

              <div className="md:col-span-2 md:text-right shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    onWatchLive?.({
                      raceTitle: row.race,
                      streamUrl: row.streamUrl
                    })
                  }
                  className="inline-flex items-center gap-1 bg-neutral-100 hover:bg-red-600 dark:bg-neutral-950 dark:hover:bg-red-600 border border-neutral-200 hover:border-red-600 dark:border-neutral-800 dark:hover:border-red-600 text-neutral-800 hover:text-white dark:text-neutral-200 dark:hover:text-white font-mono font-bold text-[10px] sm:text-[11px] uppercase px-2.5 py-1 sm:px-3 sm:py-1.5 rounded transition-all cursor-pointer"
                >
                  <Play className="h-2.5 w-2.5 sm:h-3 sm:w-3 fill-current" />
                  <span>Open Player</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

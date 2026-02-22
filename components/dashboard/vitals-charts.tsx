"use client"

import { useState, useEffect, useCallback, useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  BarChart,
  Bar,
  ComposedChart,
  Area,
  ResponsiveContainer,
  Tooltip,
  Cell,
} from "recharts"
import { Activity, Heart, Moon, Footprints, ChevronLeft, ChevronRight } from "lucide-react"
import { demoVitalsData } from "@/lib/data/demo-data"
import { useFitnessStore } from "@/lib/store/fitness-store"

type VitalKey = "steps" | "avgHeartRate" | "sleepHours"

function getWeekLabel(offset: number): string {
  if (offset === 0) return "This week"
  if (offset === -1) return "Last week"
  const sunday = new Date()
  const dow = sunday.getDay()
  sunday.setDate(sunday.getDate() - dow + offset * 7)
  const saturday = new Date(sunday)
  saturday.setDate(sunday.getDate() + 6)
  const fmt = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" })
  return `${fmt(sunday)} – ${fmt(saturday)}`
}

function EmptyChart({ icon: Icon, label, color }: { icon: any; label: string; color: string }) {
  return (
    <div className="flex flex-col items-center justify-center h-[200px] gap-3 select-none">
      <div className="rounded-full p-4" style={{ background: `${color}18` }}>
        <Icon className="h-8 w-8" style={{ color, opacity: 0.4 }} />
      </div>
      <div className="text-center">
        <p className="text-sm font-medium text-muted-foreground">No {label} data</p>
        <p className="text-xs text-muted-foreground/50 mt-0.5">No activity recorded this period</p>
      </div>
    </div>
  )
}

function StepsTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl border border-border bg-card px-3 py-2 shadow-lg text-xs">
      <p className="font-semibold text-foreground mb-1">{label}</p>
      <p className="text-emerald-500 dark:text-emerald-400">
        {Number(payload[0]?.value ?? 0).toLocaleString()} steps
      </p>
    </div>
  )
}

function HeartRateTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  const entry = payload[0]?.payload ?? {}
  return (
    <div className="rounded-xl border border-border bg-card px-3 py-2 shadow-lg text-xs space-y-1">
      <p className="font-semibold text-foreground">{label}</p>
      {entry.hrMax !== undefined && (
        <p className="text-rose-400">
          Max: <span className="font-bold">{entry.hrMax} bpm</span>
        </p>
      )}
      {entry.avgHeartRate !== undefined && (
        <p className="text-rose-500 dark:text-rose-400">
          Avg: <span className="font-bold">{entry.avgHeartRate} bpm</span>
        </p>
      )}
      {entry.hrMin !== undefined && (
        <p className="text-rose-300">
          Min: <span className="font-bold">{entry.hrMin} bpm</span>
        </p>
      )}
    </div>
  )
}

function SleepTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null
  const val = payload[0]?.value ?? 0
  const quality = val >= 7 ? "Great" : val >= 6 ? "Okay" : "Short"
  const qualityColor =
    val >= 7
      ? "text-indigo-500 dark:text-indigo-400"
      : val >= 6
      ? "text-amber-500 dark:text-amber-400"
      : "text-rose-500 dark:text-rose-400"
  return (
    <div className="rounded-xl border border-border bg-card px-3 py-2 shadow-lg text-xs space-y-0.5">
      <p className="font-semibold text-foreground">{label}</p>
      <p className="text-muted-foreground">
        {val}h <span className={`font-semibold ${qualityColor}`}>· {quality}</span>
      </p>
    </div>
  )
}

function StepsChart({ data }: { data: any[] }) {
  if (!data.some((d) => (d.steps ?? 0) > 0))
    return <EmptyChart icon={Footprints} label="steps" color="hsl(160 60% 45%)" />

  return (
    <ResponsiveContainer width="100%" height={200}>
      <LineChart data={data} margin={{ top: 8, right: 12, left: -8, bottom: 0 }}>
        <defs>
          <linearGradient id="stepsGlow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="hsl(160 60% 45%)" stopOpacity={0.15} />
            <stop offset="100%" stopColor="hsl(160 60% 45%)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" strokeOpacity={0.6} />
        <XAxis dataKey="day" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} className="text-muted-foreground dark:text-white" />
        <YAxis tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} tick={{  fontSize: 11 }} axisLine={false} tickLine={false} width={36} className="text-muted-foreground dark:text-white"/>
        <Area type="monotone" dataKey="steps" fill="url(#stepsGlow)" stroke="none" />
        <Tooltip content={<StepsTooltip />} cursor={{ stroke: "hsl(var(--border))", strokeWidth: 1, strokeDasharray: "4 2" }} />
        <Line
          type="monotone"
          dataKey="steps"
          stroke="hsl(160 60% 45%)"
          strokeWidth={2.5}
          dot={{ r: 4, fill: "hsl(160 60% 45%)", stroke: "hsl(var(--card))", strokeWidth: 2 }}
          activeDot={{ r: 6, fill: "hsl(160 60% 45%)", stroke: "hsl(var(--card))", strokeWidth: 2 }}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}

function HeartRateChart({ data }: { data: any[] }) {
  if (!data.some((d) => (d.avgHeartRate ?? 0) > 0))
    return <EmptyChart icon={Heart} label="heart rate" color="hsl(0 84% 60%)" />

    const enriched = data.map((d) => {
    // ✅ No heart-rate that day -> keep range undefined (no range bar)
    if (!d.avgHeartRate) {
        return { ...d, hrMin: undefined, hrMax: undefined }
    }

    return {
        ...d,
        // If Google didn't return min/max, we can still synthesize based on avg (optional)
        hrMin: d.hrMin ?? Math.max(40, d.avgHeartRate - 18),
        hrMax: d.hrMax ?? Math.min(180, d.avgHeartRate + 22),
    }
    })

  return (
    <ResponsiveContainer width="100%" height={200}>
      <ComposedChart data={enriched} margin={{ top: 8, right: 12, left: -8, bottom: 0 }}>
        <defs>
          <linearGradient id="hrRangeGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="hsl(0 84% 60%)" stopOpacity={0.35} />
            <stop offset="100%" stopColor="hsl(0 84% 60%)" stopOpacity={0.08} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" strokeOpacity={0.6} />
        <XAxis dataKey="day" tick={{  fontSize: 11 }} axisLine={false} tickLine={false} className="text-muted-foreground dark:text-white"/>
        <YAxis domain={[40, 160]} tick={{fontSize: 11 }} axisLine={false} tickLine={false} width={36} className="text-muted-foreground dark:text-white"/>
        <Tooltip content={<HeartRateTooltip />} cursor={{ fill: "hsl(var(--muted))", fillOpacity: 0.4 }} />
        {/* Invisible spacer lifts range bar to hrMin (only if data exists) */}
        <Bar
        dataKey={(d: any) => (d.avgHeartRate ? (d.hrMin ?? 0) : 0)}
        stackId="hr"
        fill="transparent"
        isAnimationActive={false}
        legendType="none"
        />

        {/* Shaded range bar hrMin→hrMax (only if data exists) */}
        <Bar
        dataKey={(d: any) => (d.avgHeartRate ? Math.max(0, (d.hrMax ?? 0) - (d.hrMin ?? 0)) : 0)}
        stackId="hr"
        fill="url(#hrRangeGrad)"
        stroke="hsl(0 84% 60%)"
        strokeWidth={1}
        strokeOpacity={0.4}
        radius={[4, 4, 0, 0]}
        />
        <Line
          type="monotone"
          dataKey="avgHeartRate"
          stroke="hsl(0 84% 60%)"
          strokeWidth={2.5}
          dot={{ r: 4, fill: "hsl(0 84% 60%)", stroke: "hsl(var(--card))", strokeWidth: 2 }}
          activeDot={{ r: 6, fill: "hsl(0 84% 60%)", stroke: "hsl(var(--card))", strokeWidth: 2 }}
        />
      </ComposedChart>
    </ResponsiveContainer>
  )
}

function SleepChart({ data }: { data: any[] }) {
  if (!data.some((d) => (d.sleepHours ?? 0) > 0))
    return <EmptyChart icon={Moon} label="sleep" color="hsl(240 60% 60%)" />

  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={data} margin={{ top: 8, right: 12, left: -8, bottom: 0 }} barCategoryGap="30%">
        <defs>
          <linearGradient id="sleepGood" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="hsl(240 60% 65%)" stopOpacity={0.95} />
            <stop offset="100%" stopColor="hsl(240 60% 55%)" stopOpacity={0.75} />
          </linearGradient>
          <linearGradient id="sleepOkay" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="hsl(38 92% 60%)" stopOpacity={0.9} />
            <stop offset="100%" stopColor="hsl(38 92% 50%)" stopOpacity={0.7} />
          </linearGradient>
          <linearGradient id="sleepPoor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="hsl(0 72% 60%)" stopOpacity={0.9} />
            <stop offset="100%" stopColor="hsl(0 72% 50%)" stopOpacity={0.7} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" strokeOpacity={0.6} vertical={false} />
        <XAxis dataKey="day" tick={{fontSize: 11 }} axisLine={false} tickLine={false} className="text-muted-foreground dark:text-white"/>
        <YAxis domain={[0, 12]} ticks={[0, 3, 6, 7, 9, 12]} tick={{fontSize: 11 }} axisLine={false} tickLine={false} width={28} className="text-muted-foreground dark:text-white" />
        <Tooltip content={<SleepTooltip />} cursor={{ fill: "hsl(var(--muted))", fillOpacity: 0.4 }} />
        <Bar dataKey="sleepHours" radius={[6, 6, 2, 2]} maxBarSize={48}>
          {data.map((entry, i) => {
            const h = entry.sleepHours ?? 0
            return <Cell key={i} fill={`url(#${h >= 7 ? "sleepGood" : h >= 6 ? "sleepOkay" : "sleepPoor"})`} />
          })}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

export function VitalsCharts() {
  const [activeVital, setActiveVital] = useState<VitalKey>("avgHeartRate")
  const [weekOffset, setWeekOffset] = useState(0)
  const [weekData, setWeekData] = useState<any[] | null>(null)
  const [loading, setLoading] = useState(false)

  const storeWeek = useFitnessStore((s) => s.week)

  // ✅ Always build a 7-day week, then overlay Google buckets into it.
const fetchWeek = useCallback(async (offset: number) => {
  setLoading(true)
  setWeekData(null)

  try {
    const [vitalsRes, sleepRes] = await Promise.all([
      fetch(`/api/fitness/week?offset=${offset}`, { cache: "no-store" }),
      fetch(`/api/fitness/sleep/week?offset=${offset}`, { cache: "no-store" }),
    ])

    if (!vitalsRes.ok) throw new Error("vitals fetch failed")

    const vitalsJson = await vitalsRes.json()
    const sleepJson = sleepRes.ok ? await sleepRes.json() : null

    const buckets = vitalsJson?.data?.bucket ?? []
    const sleepWeek = sleepJson?.week ?? []

    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

    // Create empty week structure
    const emptyWeek = days.map((d) => ({
      day: d,
      steps: 0,
      avgHeartRate: undefined as number | undefined,
      hrMin: undefined as number | undefined,
      hrMax: undefined as number | undefined,
      sleepHours: 0,
    }))

    // Map sleep by date
    const sleepByDate = new Map(
      sleepWeek.map((d: any) => [d.date, d.sleepHours])
    )

    // Overlay vitals buckets
    for (const bucket of buckets) {
      const date = new Date(Number(bucket.startTimeMillis))
      const dayIndex = date.getDay()
      const dateKey = date.toISOString().slice(0, 10)

      let steps = 0
      let avgHeartRate = 0
      let hrMin: number | undefined
      let hrMax: number | undefined

      for (const ds of bucket.dataset ?? []) {
        for (const pt of ds.point ?? []) {
          const type: string = ds.dataSourceId ?? ""

          if (type.includes("step_count")) {
            steps += pt.value?.[0]?.intVal ?? 0
          }

          if (type.includes("heart_rate")) {
            const avg = pt.value?.[0]?.fpVal ?? 0
            const max = pt.value?.[1]?.fpVal ?? avg
            const min = pt.value?.[2]?.fpVal ?? avg

            if (avg > 0) {
              avgHeartRate = Math.round(avg)
              hrMin = Math.round(min)
              hrMax = Math.round(max)
            }
          }
        }
      }

      emptyWeek[dayIndex] = {
        day: days[dayIndex],
        steps,
        avgHeartRate: avgHeartRate || undefined,
        hrMin,
        hrMax,
        sleepHours: sleepByDate.get(dateKey) ?? 0,
      }
    }

    // Fill sleep for days that had NO vitals bucket
    for (let i = 0; i < emptyWeek.length; i++) {
      const d = new Date(vitalsJson.weekStart)
      d.setDate(d.getDate() + i)
      const key = d.toISOString().slice(0, 10)

      if (!emptyWeek[i].sleepHours) {
        emptyWeek[i].sleepHours = sleepByDate.get(key) ?? 0
      }
    }

    setWeekData(emptyWeek)
  } catch (e) {
    console.error("fetchWeek failed:", e)
    setWeekData(null)
  } finally {
    setLoading(false)
  }
}, [])

  useEffect(() => {
    fetchWeek(weekOffset)
  }, [weekOffset, fetchWeek])

  // ✅ Data priority:
  // 1) fetched weekData (always 7 days)
  // 2) zustand store week (only for offset 0)
  // 3) demo (only for offset 0)
  const vitalsData: any[] = useMemo(() => {
    if (weekData && weekData.length === 7) return weekData

    if (weekOffset === 0 && storeWeek && storeWeek.length > 0) {
      // Ensure storeWeek is also 7 days (if not, pad it)
      const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
      const byDay = new Map(storeWeek.map((d: any) => [d.day, d]))
      return days.map((day) => ({
        day,
        steps: byDay.get(day)?.steps ?? 0,
        avgHeartRate: byDay.get(day)?.avgHeartRate ?? undefined,
        hrMin: byDay.get(day)?.hrMin ?? undefined,
        hrMax: byDay.get(day)?.hrMax ?? undefined,
        sleepHours: byDay.get(day)?.sleepHours ?? 0,
      }))
    }

    if (weekOffset === 0) {
      const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
      const byDay = new Map(
        demoVitalsData.map((d) => [
          d.day,
          {
            day: d.day,
            steps: d.steps ?? 0,
            sleepHours: d.sleepHours ?? 0,
            avgHeartRate: d.heartRate ?? undefined,
          },
        ])
      )
      return days.map((day) => byDay.get(day) ?? { day, steps: 0, sleepHours: 0, avgHeartRate: undefined })
    }

    // Historical week but fetch failed -> show empty 7 days
    return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => ({
      day: d,
      steps: 0,
      avgHeartRate: undefined,
      hrMin: undefined,
      hrMax: undefined,
      sleepHours: 0,
    }))
  }, [weekData, storeWeek, weekOffset])

  const avgSleep = useMemo(() => {
  const validDays = vitalsData.filter((d) => (d.sleepHours ?? 0) > 0)

  if (validDays.length === 0) return null

  const total = validDays.reduce((sum, d) => sum + d.sleepHours, 0)

  return Number((total / validDays.length).toFixed(1))
}, [vitalsData])

  // ✅ latest should use the MOST RECENT non-empty day (not always Saturday)
  const latestEntry = useMemo(() => {
    const reversed = [...vitalsData].reverse()
    return (
      reversed.find((d) => (d.steps ?? 0) > 0 || (d.avgHeartRate ?? 0) > 0 || (d.sleepHours ?? 0) > 0) ??
      vitalsData[vitalsData.length - 1] ??
      {}
    )
  }, [vitalsData])

  const tabs = [
    {
      key: "steps" as VitalKey,
      label: "Avg.Steps",
      unit: "",
      color: "hsl(160 60% 45%)",
      icon: Footprints,
      latest: (latestEntry.steps ?? 0) > 0 ? Number(latestEntry.steps).toLocaleString() : "—",
      normal: "8,000–10,000 / day",
      description: "Daily movement",
    },
    {
      key: "avgHeartRate" as VitalKey,
      label: "Avg.Heart Rate",
      unit: "bpm",
      color: "hsl(0 84% 60%)",
      icon: Heart,
      latest: latestEntry.avgHeartRate ?? "—",
      normal: "60–100 bpm",
      description: "Avg · Min · Max range",
    },
    {
      key: "sleepHours" as VitalKey,
      label: "Avg.Sleep",
      unit: "hrs",
      color: "hsl(240 60% 60%)",
      icon: Moon,
      latest: avgSleep ?? "—",
      normal: "7–9 hours",
      description: "Duration per night",
    },
  ]

  const active = tabs.find((t) => t.key === activeVital)!

  return (
    <Card className="border-border bg-card shadow-sm">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-foreground text-base font-semibold">
            <Activity className="h-4 w-4 text-primary" />
            Health Vitals
          </CardTitle>

          <div className="flex items-center gap-0.5">
            <button
              onClick={() => setWeekOffset((o) => o - 1)}
              className="flex items-center justify-center rounded-lg h-7 w-7 text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              aria-label="Previous week"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <Badge
              variant="outline"
              className="text-[11px] text-muted-foreground border-border min-w-[84px] h-7 justify-center cursor-default select-none rounded-lg"
            >
              {loading ? (
                <span className="inline-block w-14 h-2 rounded bg-muted-foreground/20 animate-pulse" />
              ) : (
                getWeekLabel(weekOffset)
              )}
            </Badge>

            <button
              onClick={() => setWeekOffset((o) => o + 1)}
              disabled={weekOffset >= 0}
              className={`flex items-center justify-center rounded-lg h-7 w-7 transition-colors ${
                weekOffset < 0
                  ? "text-muted-foreground hover:text-foreground hover:bg-muted"
                  : "text-muted-foreground/25 cursor-not-allowed"
              }`}
              aria-label="Next week"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-5">
        <div className="grid grid-cols-3 gap-2">
          {tabs.map((t) => {
            const Icon = t.icon
            const isActive = activeVital === t.key
            return (
              <button
                key={t.key}
                onClick={() => setActiveVital(t.key)}
                className={`
                  group relative flex flex-col items-center gap-1.5 rounded-xl px-2 py-3 text-center
                  transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring
                  ${isActive ? "bg-card shadow-md ring-1 ring-border" : "bg-muted/60 hover:bg-muted"}
                `}
              >
                {isActive && (
                  <span
                    className="absolute top-0 left-1/2 -translate-x-1/2 h-0.5 w-8 rounded-full"
                    style={{ background: t.color }}
                  />
                )}
                <Icon
                  className="h-4 w-4 transition-colors"
                  style={{ color: isActive ? t.color : "hsl(var(--muted-foreground))" }}
                />
                <span
                  className={`text-[11px] leading-tight font-medium transition-colors ${
                    isActive ? "text-foreground" : "text-muted-foreground"
                  }`}
                >
                  {t.label}
                </span>
                <span
                  className={`text-sm font-bold leading-none transition-colors ${
                    isActive ? "text-foreground" : "text-muted-foreground/70"
                  }`}
                >
                  {t.latest}
                  {t.unit && t.latest !== "—" && (
                    <span className="text-[10px] font-normal ml-0.5 text-muted-foreground">{t.unit}</span>
                  )}
                </span>
              </button>
            )
          })}
        </div>

        <div className="rounded-xl bg-muted/30 dark:bg-muted/20 p-3 -mx-1">
          {!loading && activeVital === "avgHeartRate" && vitalsData.some((d) => d.avgHeartRate) && (
            <div className="flex items-center gap-4 mb-3 px-1">
              <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <span className="inline-block w-8 h-3 rounded-sm" style={{ background: "hsl(0 84% 60%)", opacity: 0.3 }} />
                Min–Max range
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <span className="inline-block w-6 h-0.5 rounded-full" style={{ background: "hsl(0 84% 60%)" }} />
                Average
              </div>
            </div>
          )}

          {!loading && activeVital === "sleepHours" && vitalsData.some((d) => (d.sleepHours ?? 0) > 0) && (
            <div className="flex items-center gap-4 mb-3 px-1 flex-wrap">
              {[
                { label: "7+ h Great", color: "hsl(240 60% 60%)" },
                { label: "6–7 h Okay", color: "hsl(38 92% 55%)" },
                { label: "<6 h Short", color: "hsl(0 72% 55%)" },
              ].map((l) => (
                <div key={l.label} className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                  <span className="inline-block w-3 h-3 rounded-sm" style={{ background: l.color }} />
                  {l.label}
                </div>
              ))}
            </div>
          )}

          {loading ? (
            <div className="h-[200px] rounded-lg bg-muted/50 animate-pulse" />
          ) : (
            <>
              {activeVital === "steps" && <StepsChart data={vitalsData} />}
              {activeVital === "avgHeartRate" && <HeartRateChart data={vitalsData} />}
              {activeVital === "sleepHours" && <SleepChart data={vitalsData} />}
            </>
          )}
        </div>

        <p className="text-[11px] text-muted-foreground text-center -mt-1">
          {active.description} · Normal range:{" "}
          <span className="font-semibold text-foreground">{active.normal}</span>
        </p>
      </CardContent>
    </Card>
  )
}



// "use client"

// import { useState } from "react"
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
// import { Badge } from "@/components/ui/badge"
// import {
//   ChartContainer,
//   ChartTooltip,
//   ChartTooltipContent,
// } from "@/components/ui/chart"
// import {
//   LineChart,
//   Line,
//   XAxis,
//   YAxis,
//   CartesianGrid,
// } from "recharts"
// import { Heart, Activity, Moon } from "lucide-react"
// import { demoVitalsData } from "@/lib/data/demo-data"
// import { useFitnessStore } from "@/lib/store/fitness-store"

// type VitalKey = "heartRate" | "sleepHours"

// interface VitalConfig {
//   key: VitalKey
//   label: string
//   unit: string
//   color: string
//   icon: typeof Heart
//   min: number
//   max: number
//   latest: number
//   normal: string
// }

// export function VitalsCharts() {
//   const [activeVital, setActiveVital] = useState<VitalKey>("heartRate")

//   // 🔥 Pull fitness data from Zustand
//   const fitnessData = useFitnessStore((s) => s.data)

//   // ✅ Use real data if available, otherwise demo
//   const vitalsData =
//     fitnessData && fitnessData.length > 0
//       ? fitnessData
//       : demoVitalsData

//   // 🔥 Dynamic configs (NO hardcoded indexes)
//   const vitalConfigs: VitalConfig[] = [
//     {
//       key: "heartRate",
//       label: "Heart Rate",
//       unit: "bpm",
//       color: "hsl(0, 84%, 60%)",
//       icon: Heart,
//       min: 60,
//       max: 110,
//       latest:
//         vitalsData[vitalsData.length - 1]?.heartRate || 0,
//       normal: "60-100 bpm",
//     },
//     {
//       key: "sleepHours",
//       label: "Sleep",
//       unit: "hrs",
//       color: "hsl(240, 60%, 60%)",
//       icon: Moon,
//       min: 0,
//       max: 12,
//       latest:
//         vitalsData[vitalsData.length - 1]?.sleepHours || 0,
//       normal: "7-9 hours",
//     },
//   ]

//   const activeConfig =
//     vitalConfigs.find((v) => v.key === activeVital)!

//   const chartConfig = {
//     [activeVital]: {
//       label: activeConfig.label,
//       color: activeConfig.color,
//     },
//   }

//   return (
//     <Card className="border-border">
//       <CardHeader className="pb-2">
//         <div className="flex items-center justify-between">
//           <CardTitle className="flex items-center gap-2 text-foreground">
//             <Activity className="h-5 w-5 text-primary" />
//             Health Vitals
//           </CardTitle>
//           <Badge variant="outline" className="text-xs">
//             Last 7 days
//           </Badge>
//         </div>
//       </CardHeader>

//       <CardContent className="flex flex-col gap-4">
//         {/* Vital stat cards */}
//         <div className="grid grid-cols-2 gap-2 sm:grid-cols-2">
//           {vitalConfigs.map((v) => {
//             const Icon = v.icon
//             const isActive = activeVital === v.key

//             return (
//               <button
//                 key={v.key}
//                 onClick={() => setActiveVital(v.key)}
//                 className={`flex flex-col items-center gap-1 rounded-xl px-2 py-3 text-center transition-all ${
//                   isActive
//                     ? "bg-primary/10 ring-2 ring-primary/30 shadow-sm"
//                     : "bg-muted hover:bg-muted/80"
//                 }`}
//               >
//                 <Icon
//                   className="h-4 w-4"
//                   style={{ color: v.color }}
//                 />
//                 <span className="text-[10px] text-muted-foreground leading-tight">
//                   {v.label}
//                 </span>
//                 <span className="text-sm font-bold text-foreground">
//                   {v.latest}
//                   {v.unit && (
//                     <span className="text-[10px] font-normal text-muted-foreground ml-0.5">
//                       {v.unit}
//                     </span>
//                   )}
//                 </span>
//               </button>
//             )
//           })}
//         </div>

//         {/* Line chart */}
//         <ChartContainer
//           config={chartConfig}
//           className="h-[200px] w-full"
//         >
//           <LineChart
//             data={vitalsData}
//             margin={{
//               top: 5,
//               right: 10,
//               left: -10,
//               bottom: 0,
//             }}
//           >
//             <CartesianGrid
//               strokeDasharray="3 3"
//               className="stroke-border"
//             />
//             <XAxis
//               dataKey="day"
//               className="text-xs"
//               tick={{
//                 fill: "hsl(var(--muted-foreground))",
//                 fontSize: 12,
//               }}
//             />
//             <YAxis
//               domain={[activeConfig.min, activeConfig.max]}
//               className="text-xs"
//               tick={{
//                 fill: "hsl(var(--muted-foreground))",
//                 fontSize: 12,
//               }}
//               width={40}
//             />
//             <ChartTooltip
//               content={<ChartTooltipContent />}
//             />
//             <Line
//               type="monotone"
//               dataKey={activeVital}
//               stroke={activeConfig.color}
//               strokeWidth={2.5}
//               dot={{
//                 r: 4,
//                 fill: activeConfig.color,
//                 strokeWidth: 2,
//                 stroke: "hsl(var(--background))",
//               }}
//               activeDot={{ r: 6 }}
//             />
//           </LineChart>
//         </ChartContainer>

//         <p className="text-xs text-muted-foreground text-center">
//           Normal range for {activeConfig.label}:{" "}
//           <span className="font-medium text-foreground">
//             {activeConfig.normal}
//           </span>
//         </p>
//       </CardContent>
//     </Card>
//   )
// }


// "use client"

// import { useState } from "react"
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
// import { Badge } from "@/components/ui/badge"
// import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
// import {
//     ChartContainer,
//     ChartTooltip,
//     ChartTooltipContent,
// } from "@/components/ui/chart"
// import {
//     LineChart,
//     Line,
//     XAxis,
//     YAxis,
//     CartesianGrid,
//     ResponsiveContainer,
// } from "recharts"
// import { Heart, Wind, Thermometer, Brain, Activity, Moon } from "lucide-react"
// import { demoVitalsData } from "@/lib/data/demo-data"

// const vitalsData = demoVitalsData

// type VitalKey = "heartRate" | "oxygenSaturation" | "temperature" | "stressScore" | "respirationRate" | "sleepHours"

// interface VitalConfig {
//     key: VitalKey
//     label: string
//     unit: string
//     color: string
//     icon: typeof Heart
//     min: number
//     max: number
//     latest: number
//     normal: string
// }

// const vitalConfigs: VitalConfig[] = [
//     {
//         key: "heartRate", label: "Heart Rate", unit: "bpm", color: "hsl(0, 84%, 60%)",
//         icon: Heart, min: 60, max: 100, latest: vitalsData[6].heartRate, normal: "60-100 bpm",
//     },
//     {
//         key: "oxygenSaturation", label: "SpO₂", unit: "%", color: "hsl(210, 84%, 55%)",
//         icon: Activity, min: 94, max: 100, latest: vitalsData[6].oxygenSaturation, normal: "95-100%",
//     },
//     {
//         key: "temperature", label: "Temperature", unit: "°F", color: "hsl(30, 84%, 55%)",
//         icon: Thermometer, min: 96, max: 100, latest: vitalsData[6].temperature, normal: "97.0-99.0°F",
//     },
//     {
//         key: "stressScore", label: "Stress Score", unit: "", color: "hsl(280, 70%, 55%)",
//         icon: Brain, min: 0, max: 100, latest: vitalsData[6].stressScore, normal: "0-40 (low)",
//     },
//     {
//         key: "respirationRate", label: "Respiration", unit: "br/m", color: "hsl(160, 60%, 45%)",
//         icon: Wind, min: 10, max: 25, latest: vitalsData[6].respirationRate, normal: "12-20 br/min",
//     },
//     {
//         key: "sleepHours", label: "Sleep", unit: "hrs", color: "hsl(240, 60%, 60%)",
//         icon: Moon, min: 0, max: 12, latest: vitalsData[6].sleepHours, normal: "7-9 hours",
//     },
// ]

// export function VitalsCharts() {
//     const [activeVital, setActiveVital] = useState<VitalKey>("heartRate")
//     const activeConfig = vitalConfigs.find((v) => v.key === activeVital)!

//     const chartConfig = {
//         [activeVital]: {
//             label: activeConfig.label,
//             color: activeConfig.color,
//         },
//     }

//     return (
//         <Card className="border-border">
//             <CardHeader className="pb-2">
//                 <div className="flex items-center justify-between">
//                     <CardTitle className="flex items-center gap-2 text-foreground">
//                         <Activity className="h-5 w-5 text-primary" />
//                         Health Vitals
//                     </CardTitle>
//                     <Badge variant="outline" className="text-xs">Last 7 days</Badge>
//                 </div>
//             </CardHeader>
//             <CardContent className="flex flex-col gap-4">
//                 {/* Vital stat cards row */}
//                 <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
//                     {vitalConfigs.map((v) => {
//                         const Icon = v.icon
//                         const isActive = activeVital === v.key
//                         return (
//                             <button
//                                 key={v.key}
//                                 onClick={() => setActiveVital(v.key)}
//                                 className={`flex flex-col items-center gap-1 rounded-xl px-2 py-3 text-center transition-all ${isActive
//                                         ? "bg-primary/10 ring-2 ring-primary/30 shadow-sm"
//                                         : "bg-muted hover:bg-muted/80"
//                                     }`}
//                             >
//                                 <Icon className="h-4 w-4" style={{ color: v.color }} />
//                                 <span className="text-[10px] text-muted-foreground leading-tight">{v.label}</span>
//                                 <span className="text-sm font-bold text-foreground">
//                                     {v.latest}
//                                     {v.unit && <span className="text-[10px] font-normal text-muted-foreground ml-0.5">{v.unit}</span>}
//                                 </span>
//                             </button>
//                         )
//                     })}
//                 </div>

//                 {/* Line chart */}
//                 <ChartContainer config={chartConfig} className="h-[200px] w-full">
//                     <LineChart data={vitalsData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
//                         <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
//                         <XAxis dataKey="day" className="text-xs" tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} />
//                         <YAxis
//                             domain={[activeConfig.min, activeConfig.max]}
//                             className="text-xs"
//                             tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
//                             width={40}
//                         />
//                         <ChartTooltip content={<ChartTooltipContent />} />
//                         <Line
//                             type="monotone"
//                             dataKey={activeVital}
//                             stroke={activeConfig.color}
//                             strokeWidth={2.5}
//                             dot={{ r: 4, fill: activeConfig.color, strokeWidth: 2, stroke: "hsl(var(--background))" }}
//                             activeDot={{ r: 6 }}
//                         />
//                     </LineChart>
//                 </ChartContainer>

//                 <p className="text-xs text-muted-foreground text-center">
//                     Normal range for {activeConfig.label}: <span className="font-medium text-foreground">{activeConfig.normal}</span>
//                 </p>
//             </CardContent>
//         </Card>
//     )
// }

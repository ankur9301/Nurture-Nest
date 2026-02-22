import { getServerSession } from "next-auth"
import { authOptions } from "../../../auth/[...nextauth]/route"
import { NextResponse } from "next/server"

type DaySleep = { date: string; day: string; sleepHours: number }

function startOfWeekSunday(offset: number) {
  const today = new Date()
  const day = today.getDay() // 0=Sun
  const sunday = new Date(today)
  sunday.setDate(today.getDate() - day)
  sunday.setHours(0, 0, 0, 0)

  const start = new Date(sunday)
  start.setDate(start.getDate() + offset * 7)

  const end = new Date(start)
  end.setDate(start.getDate() + 7)

  return { start, end }
}

function fmtDate(d: Date) {
  return d.toISOString().slice(0, 10)
}

export async function GET(req: Request) {
  const session = await getServerSession(authOptions as any)
  if (!session || !(session as any).accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const accessToken = (session as any).accessToken
  const { searchParams } = new URL(req.url)
  const offset = Number(searchParams.get("offset") ?? 0)

  const { start, end } = startOfWeekSunday(offset)

  // Build empty Sun..Sat output (always 7 days)
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
  const week: DaySleep[] = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date(start)
    d.setDate(start.getDate() + i)
    return { date: fmtDate(d), day: days[i], sleepHours: 0 }
  })

  // 1) Get sleep sessions (activityType=72)
  const sessionsUrl =
    `https://www.googleapis.com/fitness/v1/users/me/sessions` +
    `?startTime=${encodeURIComponent(start.toISOString())}` +
    `&endTime=${encodeURIComponent(end.toISOString())}` +
    `&activityType=72`

  const sessRes = await fetch(sessionsUrl, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })

  const sessJson = await sessRes.json()

  // If user has no sleep sessions, return empty week (still 7 days)
  const sessions = sessJson?.session ?? []
  if (!Array.isArray(sessions) || sessions.length === 0) {
    return NextResponse.json({ weekStart: start, weekEnd: end, week })
  }

  // 2) For each session, aggregate sleep segments in that time window
  // Note: we’ll attribute the whole session to the day of session start.
  for (const s of sessions) {
    const sessionStart = Number(s.startTimeMillis)
    const sessionEnd = Number(s.endTimeMillis)
    if (!sessionStart || !sessionEnd || sessionEnd <= sessionStart) continue

    const aggRes = await fetch(
      "https://www.googleapis.com/fitness/v1/users/me/dataset:aggregate",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          aggregateBy: [{ dataTypeName: "com.google.sleep.segment" }],
          startTimeMillis: sessionStart,
          endTimeMillis: sessionEnd,
        }),
      }
    )

    const aggJson = await aggRes.json()

    // Sum durations of returned segments
    let sessionSleepMs = 0
    for (const bucket of aggJson?.bucket ?? []) {
      for (const dataset of bucket?.dataset ?? []) {
        for (const pt of dataset?.point ?? []) {
          const startN = Number(pt.startTimeNanos)
          const endN = Number(pt.endTimeNanos)
          if (endN > startN) sessionSleepMs += (endN - startN) / 1_000_000
        }
      }
    }

    const hours = sessionSleepMs / (1000 * 60 * 60)
    if (hours <= 0) continue

    const key = fmtDate(new Date(sessionStart))
    const idx = week.findIndex((d) => d.date === key)
    if (idx >= 0) {
      week[idx].sleepHours = Number((week[idx].sleepHours + hours).toFixed(1))
    }
  }

  return NextResponse.json({ weekStart: start, weekEnd: end, week })
}
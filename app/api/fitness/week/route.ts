import { getServerSession } from "next-auth"
import { authOptions } from "../../auth/[...nextauth]/route"
import { NextResponse } from "next/server"

export async function GET(req: Request) {
  const session = await getServerSession(authOptions as any)

  if (!session || !(session as any).accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const accessToken = (session as any).accessToken

  const { searchParams } = new URL(req.url)
  const offset = Number(searchParams.get("offset") ?? 0)

  const now = new Date()

  // 🔥 1. Find current week's Sunday (start)
  const today = new Date()
  const day = today.getDay() // 0 = Sunday
  const currentSunday = new Date(today)
  currentSunday.setDate(today.getDate() - day)
  currentSunday.setHours(0, 0, 0, 0)

  // 🔥 2. Apply week offset
  const start = new Date(currentSunday)
  start.setDate(start.getDate() + offset * 7)

  // 🔥 3. End = next Sunday
  const end = new Date(start)
  end.setDate(start.getDate() + 7)

  const payload = {
    aggregateBy: [
      { dataTypeName: "com.google.step_count.delta" },
      {
        dataSourceId:
          "derived:com.google.heart_rate.bpm:com.google.android.gms:merge_heart_rate_bpm",
      },
    ],
    bucketByTime: { durationMillis: 86400000 }, // 1 day buckets
    startTimeMillis: start.getTime(),
    endTimeMillis: end.getTime(),
  }

  const response = await fetch(
    "https://www.googleapis.com/fitness/v1/users/me/dataset:aggregate",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    }
  )

  const data = await response.json()

  return NextResponse.json({
    weekStart: start,
    weekEnd: end,
    data,
  })
}
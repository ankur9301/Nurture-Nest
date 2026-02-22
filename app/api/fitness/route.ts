import { getServerSession } from "next-auth"
import { authOptions } from "../auth/[...nextauth]/route"
import { NextResponse } from "next/server"
import fs from "fs"
import path from "path"

export async function GET() {
  const session = await getServerSession(authOptions as any)

  if (!session || !(session as any).accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const accessToken = (session as any).accessToken

  // --- Calculate Monday up to YESTERDAY (End of Saturday) ---
  const now = new Date()
  const dayOfWeek = now.getDay() 

  // 1. Calculate Monday 00:00:00
  const diffToMonday = (dayOfWeek === 0 ? -6 : 1) - dayOfWeek
  const monday = new Date(now)
  monday.setDate(now.getDate() + diffToMonday)
  monday.setHours(0, 0, 0, 0)

  // 2. Calculate End Time (Start of Today)
  const startOfToday = new Date(now)
  startOfToday.setHours(0, 0, 0, 0)

  const payload = {
    aggregateBy: [
      { dataTypeName: "com.google.step_count.delta" },
      { dataTypeName: "com.google.sleep.segment" },
      { dataSourceId: "derived:com.google.heart_rate.bpm:com.google.android.gms:merge_heart_rate_bpm" }
      // Oxygen Saturation is removed to avoid 403 errors until scopes are verified
    ],
    bucketByTime: { durationMillis: 86400000 },
    startTimeMillis: monday.getTime(),
    endTimeMillis: startOfToday.getTime()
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

  console.log("🔥 FULL RAW GOOGLE WEEK:", JSON.stringify(data, null, 2))

  // --- Store locally for inspection ---
  const filePath = path.join(process.cwd(), "fitness_debug.json")

  fs.writeFileSync(
    filePath,
    JSON.stringify(
      {
        last_updated: new Date().toISOString(),
        week_range: {
          start: monday.toISOString(),
          end: startOfToday.toISOString(),
        },
        raw: data,
      },
      null,
      2
    )
  )

  return NextResponse.json(data)
}



// import { getServerSession } from "next-auth"
// import { authOptions } from "../auth/[...nextauth]/route"
// import { NextResponse } from "next/server"

// export async function GET() {
//   const session = await getServerSession(authOptions as any)

//   if (!session || !(session as any).accessToken) {
//     return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
//   }

//   const accessToken = (session as any).accessToken

//   const endTime = Date.now()
//   const startTime = endTime - 7 * 24 * 60 * 60 * 1000

//   const response = await fetch(
//     "https://www.googleapis.com/fitness/v1/users/me/dataset:aggregate",
//     {
//       method: "POST",
//       headers: {
//         Authorization: `Bearer ${accessToken}`,
//         "Content-Type": "application/json",
//       },
//       body: JSON.stringify({
//         aggregateBy: [
//           { dataTypeName: "com.google.step_count.delta" },
//           { dataTypeName: "com.google.heart_rate.bpm" },
//           { dataTypeName: "com.google.sleep.segment" },
//         ],
//         bucketByTime: { durationMillis: 86400000 },
//         startTimeMillis: startTime,
//         endTimeMillis: endTime,
//       }),
//     }
//   )

//   const data = await response.json()

//   return NextResponse.json(data)
// }
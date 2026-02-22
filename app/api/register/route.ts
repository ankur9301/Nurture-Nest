import { NextResponse } from "next/server"

export async function POST(req: Request) {
  const body = await req.json()

  // TODO: connect to DB here later
  console.log("New signup:", body)

  return NextResponse.json({ success: true })
}
import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { getCalendarClient } from "@/lib/google-calendar"

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { searchParams } = new URL(req.url)
  const timeMin = searchParams.get("timeMin") || new Date().toISOString()
  const timeMax =
    searchParams.get("timeMax") ||
    new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()

  try {
    const calendar = getCalendarClient(session.accessToken)

    // Get list of all calendars the user has
    const calendarList = await calendar.calendarList.list()
    const calendars = calendarList.data.items || []

    // Fetch events from all calendars in parallel
    const eventsByCalendar = await Promise.all(
      calendars.map(async (cal) => {
        try {
          const res = await calendar.events.list({
            calendarId: cal.id!,
            timeMin,
            timeMax,
            singleEvents: true,
            orderBy: "startTime",
            maxResults: 250,
          })
          return (res.data.items || []).map((e) => ({
            ...e,
            calendarId: cal.id,
            calendarColor: cal.backgroundColor,
          }))
        } catch {
          return []
        }
      })
    )

    const events = eventsByCalendar.flat()
    return NextResponse.json(events)
  } catch (error) {
    console.error("Calendar API error:", error)
    return NextResponse.json({ error: "Failed to fetch events" }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await req.json()
  const { summary, description, start, end, calendarId = "primary" } = body

  try {
    const calendar = getCalendarClient(session.accessToken)
    const event = await calendar.events.insert({
      calendarId,
      requestBody: { summary, description, start, end },
    })
    return NextResponse.json(event.data)
  } catch (error) {
    console.error("Calendar insert error:", error)
    return NextResponse.json({ error: "Failed to create event" }, { status: 500 })
  }
}

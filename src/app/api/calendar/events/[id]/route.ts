import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { getCalendarClient } from "@/lib/google-calendar"

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions)
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const body = await req.json()
  const { calendarId = "primary", ...eventBody } = body

  try {
    const calendar = getCalendarClient(session.accessToken)
    const event = await calendar.events.patch({
      calendarId,
      eventId: params.id,
      requestBody: eventBody,
    })
    return NextResponse.json(event.data)
  } catch (error) {
    console.error("Calendar patch error:", error)
    return NextResponse.json({ error: "Failed to update event" }, { status: 500 })
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions)
  if (!session?.accessToken) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { searchParams } = new URL(req.url)
  const calendarId = searchParams.get("calendarId") || "primary"

  try {
    const calendar = getCalendarClient(session.accessToken)
    await calendar.events.delete({ calendarId, eventId: params.id })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Calendar delete error:", error)
    return NextResponse.json({ error: "Failed to delete event" }, { status: 500 })
  }
}

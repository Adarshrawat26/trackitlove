"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import FullCalendar from "@fullcalendar/react"
import timeGridPlugin from "@fullcalendar/timegrid"
import dayGridPlugin from "@fullcalendar/daygrid"
import interactionPlugin, {
  type DateSelectArg,
  type EventClickArg,
  type EventDropArg,
  type EventResizeDoneArg,
} from "@fullcalendar/interaction"
import { format, addDays } from "date-fns"
import { ChevronLeft, ChevronRight, Plus, CalendarDays } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { EventModal } from "./EventModal"
import { TimeBlockModal } from "./TimeBlockModal"
import { useCalendarStore } from "@/store/useCalendarStore"
import toast from "react-hot-toast"

interface GoogleEventRaw {
  id?: string | null
  summary?: string | null
  description?: string | null
  start?: { dateTime?: string | null; date?: string | null } | null
  end?: { dateTime?: string | null; date?: string | null } | null
  calendarColor?: string | null
  calendarId?: string | null
}

interface TimeBlockRaw {
  id: string
  title: string
  description?: string | null
  startTime: string
  endTime: string
  color: string
  category?: string | null
}

interface FCEvent {
  id: string
  title: string
  start: string
  end: string
  backgroundColor: string
  borderColor: string
  textColor: string
  extendedProps: {
    type: "google" | "timeblock"
    description?: string | null
    category?: string | null
    calendarId?: string | null
    color?: string
  }
}

export function CalendarView() {
  const calendarRef = useRef<FullCalendar>(null)
  const { currentWeekStart, goNextWeek, goPrevWeek, goToday } = useCalendarStore()

  const [events, setEvents] = useState<FCEvent[]>([])
  const [loading, setLoading] = useState(false)

  // Modals
  const [eventModal, setEventModal] = useState<{
    open: boolean
    data?: Partial<FCEvent["extendedProps"]> & {
      id?: string
      title?: string
      start?: string
      end?: string
      calendarId?: string
    }
  }>({ open: false })

  const [tbModal, setTbModal] = useState<{
    open: boolean
    data?: {
      id?: string
      title?: string
      startTime?: string
      endTime?: string
      color?: string
      category?: string
      description?: string
    }
  }>({ open: false })

  const weekEnd = addDays(currentWeekStart, 7)

  const fetchEvents = useCallback(async () => {
    setLoading(true)
    try {
      const timeMin = currentWeekStart.toISOString()
      const timeMax = weekEnd.toISOString()

      const [googleRes, tbRes] = await Promise.all([
        fetch(`/api/calendar/events?timeMin=${timeMin}&timeMax=${timeMax}`),
        fetch(`/api/timeblocks?start=${timeMin}&end=${timeMax}`),
      ])

      const googleEvents: GoogleEventRaw[] = googleRes.ok ? await googleRes.json() : []
      const timeBlocks: TimeBlockRaw[] = tbRes.ok ? await tbRes.json() : []

      const fcEvents: FCEvent[] = [
        ...googleEvents
          .filter((e) => e.id)
          .map((e) => ({
            id: `google-${e.id}`,
            title: e.summary || "(no title)",
            start: e.start?.dateTime || e.start?.date || "",
            end: e.end?.dateTime || e.end?.date || "",
            backgroundColor: e.calendarColor || "#4285F4",
            borderColor: e.calendarColor || "#4285F4",
            textColor: "#ffffff",
            extendedProps: {
              type: "google" as const,
              description: e.description,
              calendarId: e.calendarId,
              googleEventId: e.id,
            },
          })),
        ...timeBlocks.map((tb) => ({
          id: `tb-${tb.id}`,
          title: tb.category ? `[${tb.category}] ${tb.title}` : tb.title,
          start: tb.startTime,
          end: tb.endTime,
          backgroundColor: tb.color + "CC", // slight transparency
          borderColor: tb.color,
          textColor: "#ffffff",
          extendedProps: {
            type: "timeblock" as const,
            description: tb.description,
            category: tb.category,
            color: tb.color,
            blockId: tb.id,
          },
        })),
      ]

      setEvents(fcEvents)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [currentWeekStart]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    fetchEvents()
  }, [fetchEvents])

  // Sync FullCalendar's view to our store's week
  useEffect(() => {
    const api = calendarRef.current?.getApi()
    if (api) {
      api.gotoDate(currentWeekStart)
    }
  }, [currentWeekStart])

  // Drag-select to create a new time block
  const handleSelect = (arg: DateSelectArg) => {
    const start = arg.startStr
    const end = arg.endStr
    // Format for datetime-local input (strip seconds/tz)
    const fmt = (s: string) => s.slice(0, 16)
    setTbModal({
      open: true,
      data: { startTime: fmt(start), endTime: fmt(end) },
    })
    calendarRef.current?.getApi().unselect()
  }

  // Click on existing event
  const handleEventClick = (arg: EventClickArg) => {
    const { extendedProps, title, start, end, id } = arg.event
    if (extendedProps.type === "google") {
      setEventModal({
        open: true,
        data: {
          id: (extendedProps as any).googleEventId || id.replace("google-", ""),
          title,
          start: start?.toISOString(),
          end: end?.toISOString(),
          description: extendedProps.description,
          calendarId: extendedProps.calendarId || "primary",
        },
      })
    } else {
      const blockId = id.replace("tb-", "")
      setTbModal({
        open: true,
        data: {
          id: blockId,
          title: title.replace(/^\[.*?\]\s*/, ""), // strip category prefix
          startTime: start?.toISOString(),
          endTime: end?.toISOString(),
          color: extendedProps.color,
          category: extendedProps.category || undefined,
          description: extendedProps.description || undefined,
        },
      })
    }
  }

  // Drag-move event
  const handleEventDrop = async (arg: EventDropArg) => {
    const { event } = arg
    const { extendedProps } = event
    const start = event.start?.toISOString()
    const end = event.end?.toISOString()

    try {
      if (extendedProps.type === "google") {
        const gId = (extendedProps as any).googleEventId || event.id.replace("google-", "")
        await fetch(`/api/calendar/events/${gId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            start: { dateTime: start },
            end: { dateTime: end },
            calendarId: extendedProps.calendarId || "primary",
          }),
        })
      } else {
        const bId = event.id.replace("tb-", "")
        await fetch(`/api/timeblocks/${bId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ startTime: start, endTime: end }),
        })
      }
      toast.success("Event moved")
    } catch {
      arg.revert()
      toast.error("Failed to move event")
    }
  }

  // Resize event
  const handleEventResize = async (arg: EventResizeDoneArg) => {
    const { event } = arg
    const { extendedProps } = event
    const start = event.start?.toISOString()
    const end = event.end?.toISOString()

    try {
      if (extendedProps.type === "google") {
        const gId = (extendedProps as any).googleEventId || event.id.replace("google-", "")
        await fetch(`/api/calendar/events/${gId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            end: { dateTime: end },
            calendarId: extendedProps.calendarId || "primary",
          }),
        })
      } else {
        const bId = event.id.replace("tb-", "")
        await fetch(`/api/timeblocks/${bId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ startTime: start, endTime: end }),
        })
      }
      toast.success("Event resized")
    } catch {
      arg.revert()
      toast.error("Failed to resize event")
    }
  }

  const weekLabel = `${format(currentWeekStart, "MMM d")} – ${format(
    addDays(currentWeekStart, 6),
    "MMM d, yyyy"
  )}`

  return (
    <div className="flex h-full flex-col">
      {/* Toolbar */}
      <div className="flex items-center gap-3 border-b bg-white px-6 py-3">
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" onClick={goPrevWeek}>
            <ChevronLeft size={16} />
          </Button>
          <Button variant="ghost" size="sm" onClick={goNextWeek}>
            <ChevronRight size={16} />
          </Button>
          <Button variant="secondary" size="sm" onClick={goToday}>
            Today
          </Button>
        </div>

        <span className="flex-1 text-center text-sm font-medium text-gray-700">
          {weekLabel}
        </span>

        <div className="flex items-center gap-2">
          {loading && (
            <span className="text-xs text-gray-400">Syncing…</span>
          )}
          <Button
            size="sm"
            onClick={() => setTbModal({ open: true, data: undefined })}
            variant="secondary"
          >
            <CalendarDays size={14} />
            Time Block
          </Button>
          <Button
            size="sm"
            onClick={() => setEventModal({ open: true, data: undefined })}
          >
            <Plus size={14} />
            New Event
          </Button>
        </div>
      </div>

      {/* Calendar */}
      <div className="flex-1 overflow-auto p-4">
        <FullCalendar
          ref={calendarRef}
          plugins={[timeGridPlugin, dayGridPlugin, interactionPlugin]}
          initialView="timeGridWeek"
          headerToolbar={false}
          editable={true}
          selectable={true}
          selectMirror={true}
          events={events}
          select={handleSelect}
          eventClick={handleEventClick}
          eventDrop={handleEventDrop}
          eventResize={handleEventResize}
          slotMinTime="06:00:00"
          slotMaxTime="23:00:00"
          allDaySlot={true}
          nowIndicator={true}
          height="auto"
          firstDay={1}
          slotDuration="00:30:00"
          snapDuration="00:15:00"
          expandRows={true}
        />
      </div>

      {/* Modals */}
      <EventModal
        open={eventModal.open}
        onClose={() => setEventModal({ open: false })}
        initialData={eventModal.data as any}
        onSaved={fetchEvents}
      />
      <TimeBlockModal
        open={tbModal.open}
        onClose={() => setTbModal({ open: false })}
        initialData={tbModal.data}
        onSaved={fetchEvents}
      />
    </div>
  )
}

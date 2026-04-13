export interface GoogleEvent {
  id: string
  summary: string
  description?: string
  start: { dateTime?: string; date?: string; timeZone?: string }
  end: { dateTime?: string; date?: string; timeZone?: string }
  colorId?: string
  htmlLink?: string
  calendarId?: string
}

export interface TimeBlock {
  id: string
  title: string
  description?: string | null
  startTime: string
  endTime: string
  color: string
  category?: string | null
}

export interface CalendarEvent {
  id: string
  title: string
  start: string
  end: string
  backgroundColor?: string
  borderColor?: string
  extendedProps: {
    type: "google" | "timeblock"
    description?: string
    category?: string
    googleEventId?: string
    calendarId?: string
  }
}

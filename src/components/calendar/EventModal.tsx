"use client"

import { useState } from "react"
import { Modal } from "@/components/ui/Modal"
import { Button } from "@/components/ui/Button"
import toast from "react-hot-toast"

interface EventModalProps {
  open: boolean
  onClose: () => void
  initialData?: {
    id?: string
    title?: string
    description?: string
    start?: string
    end?: string
    calendarId?: string
  }
  onSaved: () => void
}

export function EventModal({ open, onClose, initialData, onSaved }: EventModalProps) {
  const isEdit = !!initialData?.id
  const [title, setTitle] = useState(initialData?.title || "")
  const [description, setDescription] = useState(initialData?.description || "")
  const [start, setStart] = useState(
    initialData?.start ? initialData.start.slice(0, 16) : ""
  )
  const [end, setEnd] = useState(
    initialData?.end ? initialData.end.slice(0, 16) : ""
  )
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title || !start || !end) return
    setLoading(true)

    try {
      const method = isEdit ? "PATCH" : "POST"
      const url = isEdit
        ? `/api/calendar/events/${initialData!.id}`
        : "/api/calendar/events"

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          summary: title,
          description,
          start: { dateTime: new Date(start).toISOString() },
          end: { dateTime: new Date(end).toISOString() },
          calendarId: initialData?.calendarId || "primary",
        }),
      })

      if (!res.ok) throw new Error("Failed")
      toast.success(isEdit ? "Event updated" : "Event created")
      onSaved()
      onClose()
    } catch {
      toast.error("Something went wrong")
    } finally {
      setLoading(false)
    }
  }

  async function handleDelete() {
    if (!initialData?.id) return
    setLoading(true)
    try {
      await fetch(
        `/api/calendar/events/${initialData.id}?calendarId=${initialData.calendarId || "primary"}`,
        { method: "DELETE" }
      )
      toast.success("Event deleted")
      onSaved()
      onClose()
    } catch {
      toast.error("Failed to delete")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? "Edit Event" : "New Google Calendar Event"}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Title *
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            placeholder="Event title"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Start *
            </label>
            <input
              type="datetime-local"
              value={start}
              onChange={(e) => setStart(e.target.value)}
              required
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              End *
            </label>
            <input
              type="datetime-local"
              value={end}
              onChange={(e) => setEnd(e.target.value)}
              required
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            placeholder="Optional description"
          />
        </div>

        <div className="flex gap-3 pt-2">
          {isEdit && (
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={handleDelete}
              disabled={loading}
            >
              Delete
            </Button>
          )}
          <div className="flex-1" />
          <Button type="button" variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" size="sm" disabled={loading}>
            {loading ? "Saving…" : isEdit ? "Save Changes" : "Create Event"}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

"use client"

import { useState } from "react"
import { Modal } from "@/components/ui/Modal"
import { Button } from "@/components/ui/Button"
import { type Habit } from "@/types/habit"
import toast from "react-hot-toast"

const ICONS = ["✅", "🏃", "📚", "💧", "🧘", "💪", "🎯", "🌱", "🍎", "😴", "✍️", "🎵"]
const COLORS = [
  "#10B981", "#3B82F6", "#F59E0B", "#EF4444",
  "#8B5CF6", "#EC4899", "#06B6D4", "#84CC16",
]

interface HabitModalProps {
  open: boolean
  onClose: () => void
  initialData?: Partial<Habit>
  onSaved: (habit: Habit) => void
}

export function HabitModal({ open, onClose, initialData, onSaved }: HabitModalProps) {
  const isEdit = !!initialData?.id
  const [name, setName] = useState(initialData?.name || "")
  const [description, setDescription] = useState(initialData?.description || "")
  const [icon, setIcon] = useState(initialData?.icon || "✅")
  const [color, setColor] = useState(initialData?.color || "#10B981")
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    setLoading(true)

    try {
      const method = isEdit ? "PATCH" : "POST"
      const url = isEdit ? `/api/habits/${initialData!.id}` : "/api/habits"
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), description: description.trim() || null, icon, color }),
      })
      if (!res.ok) throw new Error("Failed")
      const saved: Habit = await res.json()
      toast.success(isEdit ? "Habit updated" : "Habit created")
      onSaved({ ...saved, completions: saved.completions || [] })
      onClose()
    } catch {
      toast.error("Something went wrong")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={isEdit ? "Edit Habit" : "New Habit"}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            autoFocus
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            placeholder="e.g. Morning run, Read 20 pages…"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            placeholder="Optional"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Icon</label>
          <div className="flex flex-wrap gap-2">
            {ICONS.map((i) => (
              <button
                key={i}
                type="button"
                onClick={() => setIcon(i)}
                className={`rounded-lg border-2 p-1.5 text-xl transition-colors ${
                  icon === i ? "border-brand-500 bg-brand-50" : "border-gray-200"
                }`}
              >
                {i}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Color</label>
          <div className="flex gap-2">
            {COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className="h-7 w-7 rounded-full border-4 transition-transform hover:scale-110"
                style={{ backgroundColor: c, borderColor: color === c ? "#1e40af" : "transparent" }}
              />
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" size="sm" disabled={loading}>
            {loading ? "Saving…" : isEdit ? "Save Changes" : "Create Habit"}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

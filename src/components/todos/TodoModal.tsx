"use client"

import { useEffect, useState } from "react"
import { X, Plus } from "lucide-react"
import { Modal } from "@/components/ui/Modal"
import { Button } from "@/components/ui/Button"
import { type Todo, type Label, type Priority } from "@/types/todo"
import toast from "react-hot-toast"

const PRIORITIES: Priority[] = ["LOW", "MEDIUM", "HIGH", "URGENT"]

const LABEL_COLORS = [
  "#6B7280", "#EF4444", "#F97316", "#EAB308",
  "#22C55E", "#3B82F6", "#8B5CF6", "#EC4899",
]

interface TodoModalProps {
  open: boolean
  onClose: () => void
  initialData?: Partial<Todo>
  onSaved: (todo: Todo) => void
}

export function TodoModal({ open, onClose, initialData, onSaved }: TodoModalProps) {
  const isEdit = !!initialData?.id
  const [title, setTitle] = useState(initialData?.title || "")
  const [description, setDescription] = useState(initialData?.description || "")
  const [priority, setPriority] = useState<Priority>(initialData?.priority || "MEDIUM")
  const [dueDate, setDueDate] = useState(
    initialData?.dueDate ? initialData.dueDate.slice(0, 10) : ""
  )
  const [loading, setLoading] = useState(false)

  // Labels state
  const [allLabels, setAllLabels] = useState<Label[]>([])
  const [selectedIds, setSelectedIds] = useState<string[]>(
    initialData?.labels?.map((l) => l.id) || []
  )
  const [newLabelName, setNewLabelName] = useState("")
  const [newLabelColor, setNewLabelColor] = useState(LABEL_COLORS[5])
  const [showLabelForm, setShowLabelForm] = useState(false)
  const [creatingLabel, setCreatingLabel] = useState(false)

  // Reset form when initialData changes
  useEffect(() => {
    setTitle(initialData?.title || "")
    setDescription(initialData?.description || "")
    setPriority(initialData?.priority || "MEDIUM")
    setDueDate(initialData?.dueDate ? initialData.dueDate.slice(0, 10) : "")
    setSelectedIds(initialData?.labels?.map((l) => l.id) || [])
    setShowLabelForm(false)
    setNewLabelName("")
  }, [initialData, open])

  // Fetch labels when modal opens
  useEffect(() => {
    if (!open) return
    fetch("/api/labels")
      .then((r) => r.json())
      .then((data) => setAllLabels(Array.isArray(data) ? data : []))
      .catch(() => {})
  }, [open])

  function toggleLabel(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }

  async function handleCreateLabel() {
    if (!newLabelName.trim()) return
    setCreatingLabel(true)
    try {
      const res = await fetch("/api/labels", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newLabelName.trim(), color: newLabelColor }),
      })
      if (!res.ok) throw new Error()
      const label: Label = await res.json()
      setAllLabels((prev) => {
        const exists = prev.find((l) => l.id === label.id)
        return exists ? prev : [...prev, label].sort((a, b) => a.name.localeCompare(b.name))
      })
      setSelectedIds((prev) => [...prev, label.id])
      setNewLabelName("")
      setShowLabelForm(false)
    } catch {
      toast.error("Failed to create label")
    } finally {
      setCreatingLabel(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    setLoading(true)

    try {
      const method = isEdit ? "PATCH" : "POST"
      const url = isEdit ? `/api/todos/${initialData!.id}` : "/api/todos"
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim() || null,
          priority,
          dueDate: dueDate || null,
          labelIds: selectedIds,
        }),
      })
      if (!res.ok) throw new Error("Failed")
      const saved: Todo = await res.json()
      toast.success(isEdit ? "Task updated" : "Task created")
      onSaved(saved)
      onClose()
    } catch {
      toast.error("Something went wrong")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={isEdit ? "Edit Task" : "New Task"}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            autoFocus
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            placeholder="Task title"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            placeholder="Optional notes"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
            <div className="flex flex-wrap gap-2">
              {PRIORITIES.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPriority(p)}
                  className={`rounded-full border px-2.5 py-1 text-xs font-medium transition-colors ${
                    priority === p
                      ? "border-brand-600 bg-brand-600 text-white"
                      : "border-gray-200 text-gray-600 hover:border-brand-400"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            />
          </div>
        </div>

        {/* Labels */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Labels</label>
          <div className="flex flex-wrap gap-1.5">
            {allLabels.map((label) => {
              const selected = selectedIds.includes(label.id)
              return (
                <button
                  key={label.id}
                  type="button"
                  onClick={() => toggleLabel(label.id)}
                  className={`flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-all ${
                    selected
                      ? "border-transparent text-white"
                      : "border-gray-200 text-gray-600 hover:border-gray-300"
                  }`}
                  style={selected ? { backgroundColor: label.color } : {}}
                >
                  {!selected && (
                    <span
                      className="h-2 w-2 rounded-full shrink-0"
                      style={{ backgroundColor: label.color }}
                    />
                  )}
                  {selected && <X size={10} />}
                  {label.name}
                </button>
              )
            })}

            {!showLabelForm && (
              <button
                type="button"
                onClick={() => setShowLabelForm(true)}
                className="flex items-center gap-1 rounded-full border border-dashed border-gray-300 px-2.5 py-0.5 text-xs text-gray-400 hover:border-gray-400 hover:text-gray-600"
              >
                <Plus size={10} />
                New label
              </button>
            )}
          </div>

          {showLabelForm && (
            <div className="mt-2 flex items-center gap-2 rounded-lg border border-gray-200 p-2">
              <div className="flex gap-1">
                {LABEL_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setNewLabelColor(c)}
                    className={`h-4 w-4 rounded-full transition-transform ${
                      newLabelColor === c ? "scale-125 ring-2 ring-offset-1 ring-gray-400" : ""
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
              <input
                type="text"
                value={newLabelName}
                onChange={(e) => setNewLabelName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") { e.preventDefault(); handleCreateLabel() }
                  if (e.key === "Escape") setShowLabelForm(false)
                }}
                placeholder="Label name"
                autoFocus
                className="flex-1 text-xs outline-none placeholder-gray-400"
              />
              <button
                type="button"
                onClick={handleCreateLabel}
                disabled={!newLabelName.trim() || creatingLabel}
                className="text-xs font-medium text-brand-600 disabled:opacity-40"
              >
                Add
              </button>
              <button
                type="button"
                onClick={() => setShowLabelForm(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={12} />
              </button>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" size="sm" disabled={loading}>
            {loading ? "Saving…" : isEdit ? "Save Changes" : "Create Task"}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

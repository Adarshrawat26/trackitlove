"use client"

import { useState } from "react"
import { MoreHorizontal, Pencil, Trash2, Calendar } from "lucide-react"
import { type Todo } from "@/types/todo"
import { PriorityBadge } from "@/components/ui/Badge"
import { formatDate } from "@/lib/utils"
import { cn } from "@/lib/utils"
import toast from "react-hot-toast"

interface TodoItemProps {
  todo: Todo
  onToggle: (id: string, completed: boolean) => void
  onEdit: (todo: Todo) => void
  onDelete: (id: string) => void
}

export function TodoItem({ todo, onToggle, onEdit, onDelete }: TodoItemProps) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [toggling, setToggling] = useState(false)

  async function handleToggle() {
    setToggling(true)
    try {
      const res = await fetch(`/api/todos/${todo.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: !todo.completed }),
      })
      if (!res.ok) throw new Error("Failed")
      onToggle(todo.id, !todo.completed)
    } catch {
      toast.error("Failed to update task")
    } finally {
      setToggling(false)
    }
  }

  async function handleDelete() {
    try {
      await fetch(`/api/todos/${todo.id}`, { method: "DELETE" })
      onDelete(todo.id)
      toast.success("Task deleted")
    } catch {
      toast.error("Failed to delete")
    }
  }

  const isOverdue =
    !todo.completed &&
    todo.dueDate &&
    new Date(todo.dueDate) < new Date()

  return (
    <div
      className={cn(
        "group flex items-start gap-3 rounded-lg border px-4 py-3 transition-colors hover:bg-gray-50",
        todo.completed ? "border-gray-100 opacity-60" : "border-gray-200"
      )}
    >
      {/* Checkbox */}
      <button
        onClick={handleToggle}
        disabled={toggling}
        className={cn(
          "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border-2 transition-colors",
          todo.completed
            ? "border-green-500 bg-green-500 text-white"
            : "border-gray-300 hover:border-brand-500"
        )}
      >
        {todo.completed && (
          <svg className="h-3 w-3" viewBox="0 0 12 12" fill="none">
            <path
              d="M2 6l3 3 5-5"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </button>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p
          className={cn(
            "text-sm font-medium text-gray-900",
            todo.completed && "line-through text-gray-400"
          )}
        >
          {todo.title}
        </p>
        {todo.description && (
          <p className="mt-0.5 text-xs text-gray-500 line-clamp-1">
            {todo.description}
          </p>
        )}
        <div className="mt-1.5 flex flex-wrap items-center gap-2">
          <PriorityBadge priority={todo.priority} />
          {todo.labels?.map((label) => (
            <span
              key={label.id}
              className="rounded-full px-2 py-0.5 text-xs font-medium text-white"
              style={{ backgroundColor: label.color }}
            >
              {label.name}
            </span>
          ))}
          {todo.dueDate && (
            <span
              className={cn(
                "flex items-center gap-1 text-xs",
                isOverdue ? "text-red-500" : "text-gray-400"
              )}
            >
              <Calendar size={11} />
              {formatDate(todo.dueDate)}
            </span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="relative shrink-0 opacity-0 transition-opacity group-hover:opacity-100">
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="rounded p-1 text-gray-400 hover:bg-gray-200 hover:text-gray-600"
        >
          <MoreHorizontal size={16} />
        </button>
        {menuOpen && (
          <>
            <div
              className="fixed inset-0 z-10"
              onClick={() => setMenuOpen(false)}
            />
            <div className="absolute right-0 z-20 mt-1 w-36 rounded-lg border border-gray-200 bg-white py-1 shadow-lg">
              <button
                onClick={() => {
                  setMenuOpen(false)
                  onEdit(todo)
                }}
                className="flex w-full items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
              >
                <Pencil size={14} />
                Edit
              </button>
              <button
                onClick={() => {
                  setMenuOpen(false)
                  handleDelete()
                }}
                className="flex w-full items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
              >
                <Trash2 size={14} />
                Delete
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

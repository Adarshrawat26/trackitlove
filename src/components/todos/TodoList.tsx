"use client"

import { useEffect, useState } from "react"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { TodoItem } from "./TodoItem"
import { TodoModal } from "./TodoModal"
import { useTodoStore } from "@/store/useTodoStore"
import { type Todo } from "@/types/todo"
import { PRIORITY_ORDER } from "@/lib/utils"

type Filter = "all" | "today" | "high-priority"

const FILTERS: { label: string; value: Filter }[] = [
  { label: "All", value: "all" },
  { label: "Today", value: "today" },
  { label: "High Priority", value: "high-priority" },
]

interface TodoListProps {
  initialTodos: Todo[]
}

export function TodoList({ initialTodos }: TodoListProps) {
  const { todos, filter, setTodos, setFilter, addTodo, updateTodo, removeTodo } =
    useTodoStore()
  const [modalOpen, setModalOpen] = useState(false)
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    setTodos(initialTodos)
  }, [initialTodos, setTodos])

  async function applyFilter(f: Filter) {
    setFilter(f)
    setLoading(true)
    try {
      const res = await fetch(`/api/todos?filter=${f}`)
      if (res.ok) {
        const data = await res.json()
        setTodos(data)
      }
    } finally {
      setLoading(false)
    }
  }

  // Sort: incomplete first by priority, then complete at end
  const sorted = [...todos].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1
    return (PRIORITY_ORDER[a.priority] || 2) - (PRIORITY_ORDER[b.priority] || 2)
  })

  const incomplete = sorted.filter((t) => !t.completed)
  const complete = sorted.filter((t) => t.completed)

  function handleSaved(todo: Todo) {
    if (editingTodo) {
      updateTodo(todo.id, todo)
    } else {
      addTodo(todo)
    }
    setEditingTodo(null)
  }

  return (
    <div className="flex h-full flex-col">
      {/* Top bar */}
      <div className="flex items-center gap-4 border-b bg-white px-6 py-4">
        <div className="flex gap-1 rounded-lg border border-gray-200 p-1">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => applyFilter(f.value)}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                filter === f.value
                  ? "bg-brand-600 text-white"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex-1" />

        <Button
          size="sm"
          onClick={() => {
            setEditingTodo(null)
            setModalOpen(true)
          }}
        >
          <Plus size={14} />
          Add Task
        </Button>
      </div>

      {/* Task list */}
      <div className="flex-1 overflow-y-auto p-6">
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-gray-200 border-t-brand-600" />
          </div>
        ) : todos.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400">
            <p className="text-lg font-medium">No tasks yet</p>
            <p className="mt-1 text-sm">Create your first task to get started</p>
          </div>
        ) : (
          <div className="mx-auto max-w-2xl space-y-2">
            {incomplete.map((todo) => (
              <TodoItem
                key={todo.id}
                todo={todo}
                onToggle={(id, completed) => updateTodo(id, { completed })}
                onEdit={(t) => {
                  setEditingTodo(t)
                  setModalOpen(true)
                }}
                onDelete={removeTodo}
              />
            ))}

            {complete.length > 0 && (
              <>
                <div className="py-2 text-xs font-medium uppercase tracking-wide text-gray-400">
                  Completed ({complete.length})
                </div>
                {complete.map((todo) => (
                  <TodoItem
                    key={todo.id}
                    todo={todo}
                    onToggle={(id, completed) => updateTodo(id, { completed })}
                    onEdit={(t) => {
                      setEditingTodo(t)
                      setModalOpen(true)
                    }}
                    onDelete={removeTodo}
                  />
                ))}
              </>
            )}
          </div>
        )}
      </div>

      <TodoModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false)
          setEditingTodo(null)
        }}
        initialData={editingTodo || undefined}
        onSaved={handleSaved}
      />
    </div>
  )
}

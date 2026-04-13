"use client"

import { useEffect, useState } from "react"
import { Plus, Flame, Pencil, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/Button"
import { HabitHeatmap } from "./HabitHeatmap"
import { HabitModal } from "./HabitModal"
import { useHabitStore } from "@/store/useHabitStore"
import { type Habit } from "@/types/habit"
import { calculateStreak, todayString } from "@/lib/utils"
import { cn } from "@/lib/utils"
import toast from "react-hot-toast"

interface HabitListProps {
  initialHabits: Habit[]
}

export function HabitList({ initialHabits }: HabitListProps) {
  const { habits, selectedHabitId, setHabits, setSelectedHabit, toggleCompletion, addHabit, updateHabit, removeHabit } =
    useHabitStore()
  const [modalOpen, setModalOpen] = useState(false)
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null)
  const today = todayString()

  useEffect(() => {
    setHabits(initialHabits)
    if (initialHabits.length > 0) setSelectedHabit(initialHabits[0].id)
  }, [initialHabits, setHabits, setSelectedHabit])

  const selectedHabit = habits.find((h) => h.id === selectedHabitId)

  async function handleToggle(habitId: string) {
    // Optimistic update
    toggleCompletion(habitId, today)
    try {
      const res = await fetch("/api/habits/completions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ habitId, date: today }),
      })
      if (!res.ok) {
        // Revert
        toggleCompletion(habitId, today)
        toast.error("Failed to update habit")
      }
    } catch {
      toggleCompletion(habitId, today)
      toast.error("Failed to update habit")
    }
  }

  async function handleDelete(habit: Habit) {
    try {
      await fetch(`/api/habits/${habit.id}`, { method: "DELETE" })
      removeHabit(habit.id)
      if (selectedHabitId === habit.id) {
        const next = habits.find((h) => h.id !== habit.id)
        setSelectedHabit(next?.id || null)
      }
      toast.success("Habit deleted")
    } catch {
      toast.error("Failed to delete")
    }
  }

  function handleSaved(habit: Habit) {
    if (editingHabit) {
      updateHabit(habit.id, habit)
    } else {
      addHabit(habit)
      setSelectedHabit(habit.id)
    }
    setEditingHabit(null)
  }

  return (
    <div className="flex h-full gap-6 p-6">
      {/* Left panel: habit list */}
      <div className="flex w-72 shrink-0 flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide">
            Your Habits
          </h2>
          <Button
            size="sm"
            onClick={() => {
              setEditingHabit(null)
              setModalOpen(true)
            }}
          >
            <Plus size={14} />
            New
          </Button>
        </div>

        <div className="space-y-2">
          {habits.length === 0 && (
            <p className="text-sm text-gray-400 py-4 text-center">
              No habits yet. Create one!
            </p>
          )}
          {habits.map((habit) => {
            const streak = calculateStreak(habit.completions.map((c) => c.date))
            const isDoneToday = habit.completions.some((c) => c.date === today)

            return (
              <div
                key={habit.id}
                className={cn(
                  "group flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 transition-colors",
                  selectedHabitId === habit.id
                    ? "border-brand-200 bg-brand-50"
                    : "border-gray-200 bg-white hover:bg-gray-50"
                )}
                onClick={() => setSelectedHabit(habit.id)}
              >
                {/* Today toggle */}
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    handleToggle(habit.id)
                  }}
                  className={cn(
                    "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-lg transition-transform hover:scale-110",
                    isDoneToday ? "ring-2 ring-offset-1" : "opacity-70"
                  )}
                  style={{
                    backgroundColor: isDoneToday ? habit.color + "22" : "transparent",
                    ringColor: habit.color,
                  }}
                >
                  {habit.icon}
                </button>

                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {habit.name}
                  </p>
                  {streak > 0 && (
                    <p className="flex items-center gap-1 text-xs text-orange-500">
                      <Flame size={11} />
                      {streak} day streak
                    </p>
                  )}
                </div>

                {/* Edit/delete */}
                <div className="flex gap-1 opacity-0 group-hover:opacity-100">
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      setEditingHabit(habit)
                      setModalOpen(true)
                    }}
                    className="rounded p-1 text-gray-400 hover:text-gray-600"
                  >
                    <Pencil size={12} />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      handleDelete(habit)
                    }}
                    className="rounded p-1 text-gray-400 hover:text-red-500"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Right panel: heatmap */}
      <div className="flex-1 min-w-0">
        {selectedHabit ? (
          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <div className="mb-4 flex items-center gap-3">
              <span className="text-3xl">{selectedHabit.icon}</span>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  {selectedHabit.name}
                </h2>
                {selectedHabit.description && (
                  <p className="text-sm text-gray-500">{selectedHabit.description}</p>
                )}
              </div>
              <div className="ml-auto text-right">
                <p className="text-2xl font-bold" style={{ color: selectedHabit.color }}>
                  {calculateStreak(selectedHabit.completions.map((c) => c.date))}
                </p>
                <p className="text-xs text-gray-400">day streak</p>
              </div>
            </div>

            <HabitHeatmap
              completions={selectedHabit.completions.map((c) => c.date)}
              color={selectedHabit.color}
            />
          </div>
        ) : (
          <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-gray-200 text-gray-400">
            Select a habit to see its heatmap
          </div>
        )}
      </div>

      <HabitModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false)
          setEditingHabit(null)
        }}
        initialData={editingHabit || undefined}
        onSaved={handleSaved}
      />
    </div>
  )
}

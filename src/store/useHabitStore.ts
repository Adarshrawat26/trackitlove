"use client"

import { create } from "zustand"
import { type Habit } from "@/types/habit"

interface HabitStore {
  habits: Habit[]
  selectedHabitId: string | null
  setHabits: (habits: Habit[]) => void
  setSelectedHabit: (id: string | null) => void
  toggleCompletion: (habitId: string, date: string) => void
  addHabit: (habit: Habit) => void
  updateHabit: (id: string, updates: Partial<Habit>) => void
  removeHabit: (id: string) => void
}

export const useHabitStore = create<HabitStore>((set) => ({
  habits: [],
  selectedHabitId: null,
  setHabits: (habits) => set({ habits }),
  setSelectedHabit: (id) => set({ selectedHabitId: id }),
  toggleCompletion: (habitId, date) =>
    set((s) => ({
      habits: s.habits.map((h) => {
        if (h.id !== habitId) return h
        const exists = h.completions.some((c) => c.date === date)
        const completions = exists
          ? h.completions.filter((c) => c.date !== date)
          : [...h.completions, { id: `opt-${date}`, habitId, date }]
        return { ...h, completions }
      }),
    })),
  addHabit: (habit) => set((s) => ({ habits: [...s.habits, habit] })),
  updateHabit: (id, updates) =>
    set((s) => ({
      habits: s.habits.map((h) => (h.id === id ? { ...h, ...updates } : h)),
    })),
  removeHabit: (id) =>
    set((s) => ({ habits: s.habits.filter((h) => h.id !== id) })),
}))

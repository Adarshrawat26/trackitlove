"use client"

import { create } from "zustand"
import { startOfWeek, endOfWeek, addWeeks, subWeeks } from "date-fns"

interface CalendarStore {
  currentWeekStart: Date
  goNextWeek: () => void
  goPrevWeek: () => void
  goToday: () => void
}

export const useCalendarStore = create<CalendarStore>((set) => ({
  currentWeekStart: startOfWeek(new Date(), { weekStartsOn: 1 }),
  goNextWeek: () =>
    set((s) => ({ currentWeekStart: addWeeks(s.currentWeekStart, 1) })),
  goPrevWeek: () =>
    set((s) => ({ currentWeekStart: subWeeks(s.currentWeekStart, 1) })),
  goToday: () =>
    set({ currentWeekStart: startOfWeek(new Date(), { weekStartsOn: 1 }) }),
}))

import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { format, subDays, parseISO, isEqual } from "date-fns"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? parseISO(date) : date
  return format(d, "MMM d, yyyy")
}

export function todayString(): string {
  return format(new Date(), "yyyy-MM-dd")
}

/**
 * Calculate the current streak for a habit.
 * @param completions - Array of "YYYY-MM-DD" strings (all completions)
 * @returns number of consecutive days ending today or yesterday
 */
export function calculateStreak(completions: string[]): number {
  if (!completions.length) return 0

  const sorted = [...completions].sort().reverse() // descending
  const today = format(new Date(), "yyyy-MM-dd")
  const yesterday = format(subDays(new Date(), 1), "yyyy-MM-dd")

  // Start from today or yesterday
  let streak = 0
  let current = sorted[0] === today ? today : yesterday

  // If the most recent completion is not today or yesterday, streak is 0
  if (sorted[0] !== today && sorted[0] !== yesterday) return 0

  for (const date of sorted) {
    if (date === current) {
      streak++
      current = format(subDays(parseISO(current), 1), "yyyy-MM-dd")
    } else {
      break
    }
  }

  return streak
}

export const PRIORITY_COLORS: Record<string, string> = {
  LOW: "bg-slate-100 text-slate-600",
  MEDIUM: "bg-blue-100 text-blue-700",
  HIGH: "bg-orange-100 text-orange-700",
  URGENT: "bg-red-100 text-red-700",
}

export const PRIORITY_ORDER: Record<string, number> = {
  URGENT: 0,
  HIGH: 1,
  MEDIUM: 2,
  LOW: 3,
}

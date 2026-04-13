export interface HabitCompletion {
  id: string
  habitId: string
  date: string // "YYYY-MM-DD"
}

export interface Habit {
  id: string
  name: string
  description?: string | null
  icon: string
  color: string
  frequency: string
  createdAt: string
  completions: HabitCompletion[]
  streak?: number
}

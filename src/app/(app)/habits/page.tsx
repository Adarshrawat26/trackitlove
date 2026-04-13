import { prisma } from "@/lib/prisma"
import { HabitList } from "@/components/habits/HabitList"
import { type Habit } from "@/types/habit"
import { format, subYears } from "date-fns"

export default async function HabitsPage() {
  const oneYearAgo = format(subYears(new Date(), 1), "yyyy-MM-dd")

  const rawHabits = await prisma.habit.findMany({
    include: {
      completions: {
        where: { date: { gte: oneYearAgo } },
        orderBy: { date: "desc" },
      },
    },
    orderBy: { createdAt: "asc" },
  })

  const habits: Habit[] = rawHabits.map((h) => ({
    ...h,
    createdAt: h.createdAt.toISOString(),
    completions: h.completions.map((c) => ({
      id: c.id,
      habitId: c.habitId,
      date: c.date,
    })),
  }))

  return (
    <div className="flex h-full flex-col">
      <div className="border-b bg-white px-6 py-4">
        <h1 className="text-lg font-semibold text-gray-900">Habits</h1>
        <p className="text-sm text-gray-500">
          Track daily habits and build streaks
        </p>
      </div>
      <div className="flex-1 overflow-hidden">
        <HabitList initialHabits={habits} />
      </div>
    </div>
  )
}

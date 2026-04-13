"use client"

import { useMemo } from "react"
import { format, subDays, eachDayOfInterval, startOfWeek } from "date-fns"

interface HabitHeatmapProps {
  completions: string[] // "YYYY-MM-DD" strings
  color: string
}

export function HabitHeatmap({ completions, color }: HabitHeatmapProps) {
  const completionSet = useMemo(() => new Set(completions), [completions])

  // Generate last 52 weeks of days
  const today = new Date()
  const start = startOfWeek(subDays(today, 364), { weekStartsOn: 1 })
  const days = eachDayOfInterval({ start, end: today })

  // Group into weeks (columns)
  const weeks: Date[][] = []
  let currentWeek: Date[] = []

  days.forEach((day, i) => {
    currentWeek.push(day)
    if (currentWeek.length === 7 || i === days.length - 1) {
      weeks.push(currentWeek)
      currentWeek = []
    }
  })

  const monthLabels: { label: string; col: number }[] = []
  let lastMonth = -1
  weeks.forEach((week, col) => {
    const month = week[0].getMonth()
    if (month !== lastMonth) {
      monthLabels.push({ label: format(week[0], "MMM"), col })
      lastMonth = month
    }
  })

  return (
    <div className="w-full overflow-x-auto">
      {/* Month labels */}
      <div className="relative mb-1 flex h-4 text-xs text-gray-400">
        {monthLabels.map(({ label, col }) => (
          <span
            key={`${label}-${col}`}
            style={{ position: "absolute", left: col * 14 }}
          >
            {label}
          </span>
        ))}
      </div>

      {/* Grid */}
      <div className="flex gap-0.5">
        {weeks.map((week, wi) => (
          <div key={wi} className="flex flex-col gap-0.5">
            {week.map((day) => {
              const dateStr = format(day, "yyyy-MM-dd")
              const done = completionSet.has(dateStr)
              return (
                <div
                  key={dateStr}
                  title={`${dateStr}${done ? " ✓" : ""}`}
                  className="h-3 w-3 rounded-sm"
                  style={{
                    backgroundColor: done ? color : "#E5E7EB",
                    opacity: done ? 1 : 0.5,
                  }}
                />
              )
            })}
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="mt-2 flex items-center gap-1 text-xs text-gray-400">
        <span>Less</span>
        {[0.2, 0.4, 0.6, 0.8, 1].map((op, i) => (
          <div
            key={i}
            className="h-3 w-3 rounded-sm"
            style={{ backgroundColor: color, opacity: op }}
          />
        ))}
        <span>More</span>
      </div>
    </div>
  )
}

import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { getCalendarClient } from "@/lib/google-calendar"
import { format, startOfDay, endOfDay } from "date-fns"
import { calculateStreak, todayString } from "@/lib/utils"
import { Calendar, CheckSquare, Target, Flame } from "lucide-react"
import Link from "next/link"

function StatCard({
  icon,
  label,
  value,
  href,
  color,
}: {
  icon: React.ReactNode
  label: string
  value: string | number
  href: string
  color: string
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
    >
      <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${color}`}>
        {icon}
      </div>
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
      </div>
    </Link>
  )
}

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)
  const today = new Date()
  const todayStr = todayString()

  const userEmail = session?.user?.email ?? ""

  // Parallel fetches
  const [todos, habits, todayBlocks] = await Promise.all([
    prisma.todo.findMany({
      where: {
        userEmail,
        dueDate: { gte: startOfDay(today), lte: endOfDay(today) },
        completed: false,
      },
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
    prisma.habit.findMany({
      where: { userEmail },
      include: {
        completions: {
          where: { date: todayStr },
        },
      },
      orderBy: { createdAt: "asc" },
    }),
    prisma.timeBlock.findMany({
      where: {
        userEmail,
        startTime: { gte: startOfDay(today) },
        endTime: { lte: endOfDay(today) },
      },
      orderBy: { startTime: "asc" },
    }),
  ])

  // Fetch today's Google Calendar events
  let googleEvents: any[] = []
  if (session?.accessToken) {
    try {
      const calendar = getCalendarClient(session.accessToken)
      const calList = await calendar.calendarList.list()
      const cals = calList.data.items || []
      const allEvents = await Promise.all(
        cals.map(async (cal) => {
          try {
            const res = await calendar.events.list({
              calendarId: cal.id!,
              timeMin: startOfDay(today).toISOString(),
              timeMax: endOfDay(today).toISOString(),
              singleEvents: true,
              orderBy: "startTime",
              maxResults: 10,
            })
            return res.data.items || []
          } catch {
            return []
          }
        })
      )
      googleEvents = allEvents.flat()
    } catch {
      googleEvents = []
    }
  }

  const habitsCompleted = habits.filter((h) => h.completions.length > 0).length

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          Good {getTimeOfDay()}, {session?.user?.name?.split(" ")[0]} 👋
        </h1>
        <p className="mt-1 text-gray-500">
          {format(today, "EEEE, MMMM d, yyyy")}
        </p>
      </div>

      {/* Stats */}
      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          icon={<Calendar className="h-5 w-5 text-white" />}
          label="Events Today"
          value={googleEvents.length + todayBlocks.length}
          href="/calendar"
          color="bg-blue-500"
        />
        <StatCard
          icon={<CheckSquare className="h-5 w-5 text-white" />}
          label="Tasks Due Today"
          value={todos.length}
          href="/todos"
          color="bg-purple-500"
        />
        <StatCard
          icon={<Target className="h-5 w-5 text-white" />}
          label="Habits Done"
          value={`${habitsCompleted}/${habits.length}`}
          href="/habits"
          color="bg-green-500"
        />
        <StatCard
          icon={<Flame className="h-5 w-5 text-white" />}
          label="Best Streak"
          value={Math.max(
            0,
            ...habits.map((h) =>
              calculateStreak(h.completions.map((c) => c.date))
            )
          )}
          href="/habits"
          color="bg-orange-500"
        />
      </div>

      {/* 3-column layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Today's schedule */}
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">Today&apos;s Schedule</h2>
            <Link href="/calendar" className="text-xs text-brand-600 hover:underline">
              View calendar
            </Link>
          </div>

          {googleEvents.length === 0 && todayBlocks.length === 0 ? (
            <p className="text-sm text-gray-400 py-4 text-center">
              No events scheduled
            </p>
          ) : (
            <div className="space-y-2">
              {[
                ...googleEvents.map((e) => ({
                  time: e.start?.dateTime
                    ? format(new Date(e.start.dateTime), "h:mm a")
                    : "All day",
                  title: e.summary || "(no title)",
                  type: "google",
                  color: "#4285F4",
                })),
                ...todayBlocks.map((b) => ({
                  time: format(new Date(b.startTime), "h:mm a"),
                  title: b.title,
                  type: "block",
                  color: b.color,
                })),
              ]
                .sort((a, b) => a.time.localeCompare(b.time))
                .map((item, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div
                      className="h-2 w-2 rounded-full shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-xs text-gray-400 w-16 shrink-0">
                      {item.time}
                    </span>
                    <span className="text-sm text-gray-700 truncate">{item.title}</span>
                  </div>
                ))}
            </div>
          )}
        </div>

        {/* Today's todos */}
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">Due Today</h2>
            <Link href="/todos" className="text-xs text-brand-600 hover:underline">
              View all
            </Link>
          </div>

          {todos.length === 0 ? (
            <p className="text-sm text-gray-400 py-4 text-center">
              No tasks due today
            </p>
          ) : (
            <div className="space-y-2">
              {todos.map((todo) => (
                <div key={todo.id} className="flex items-start gap-2">
                  <div className="mt-1 h-4 w-4 rounded border-2 border-gray-300 shrink-0" />
                  <span className="text-sm text-gray-700">{todo.title}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Today's habits */}
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">Today&apos;s Habits</h2>
            <Link href="/habits" className="text-xs text-brand-600 hover:underline">
              View all
            </Link>
          </div>

          {habits.length === 0 ? (
            <p className="text-sm text-gray-400 py-4 text-center">
              No habits yet
            </p>
          ) : (
            <div className="space-y-3">
              {habits.map((habit) => {
                const done = habit.completions.length > 0
                return (
                  <div key={habit.id} className="flex items-center gap-3">
                    <div
                      className={`flex h-6 w-6 items-center justify-center rounded-full text-sm ${
                        done ? "opacity-100" : "opacity-40"
                      }`}
                    >
                      {habit.icon}
                    </div>
                    <span
                      className={`flex-1 text-sm ${
                        done ? "text-gray-900" : "text-gray-500"
                      }`}
                    >
                      {habit.name}
                    </span>
                    {done && (
                      <span className="text-xs text-green-500 font-medium">Done</span>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function getTimeOfDay(): string {
  const h = new Date().getHours()
  if (h < 12) return "morning"
  if (h < 17) return "afternoon"
  return "evening"
}

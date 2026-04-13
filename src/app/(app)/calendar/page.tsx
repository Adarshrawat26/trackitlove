import dynamic from "next/dynamic"

const CalendarView = dynamic(
  () => import("@/components/calendar/CalendarView").then((m) => m.CalendarView),
  { ssr: false, loading: () => <CalendarSkeleton /> }
)

function CalendarSkeleton() {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b bg-white px-6 py-3">
        <div className="h-8 w-64 animate-pulse rounded bg-gray-100" />
        <div className="flex-1" />
        <div className="h-8 w-28 animate-pulse rounded bg-gray-100" />
      </div>
      <div className="flex-1 p-4">
        <div className="h-full animate-pulse rounded-lg bg-gray-100" />
      </div>
    </div>
  )
}

export default function CalendarPage() {
  return (
    <div className="flex h-full flex-col">
      <div className="border-b bg-white px-6 py-4">
        <h1 className="text-lg font-semibold text-gray-900">Calendar</h1>
        <p className="text-sm text-gray-500">
          Manage events and block focused time
        </p>
      </div>
      <div className="flex-1 overflow-hidden">
        <CalendarView />
      </div>
    </div>
  )
}

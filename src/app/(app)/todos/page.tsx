import { prisma } from "@/lib/prisma"
import { TodoList } from "@/components/todos/TodoList"
import { type Todo } from "@/types/todo"

export default async function TodosPage() {
  const rawTodos = await prisma.todo.findMany({
    include: { labels: { include: { label: true } } },
    orderBy: [{ completed: "asc" }, { createdAt: "desc" }],
  })

  const todos: Todo[] = rawTodos.map((t) => ({
    ...t,
    priority: t.priority as Todo["priority"],
    dueDate: t.dueDate?.toISOString() ?? null,
    completedAt: t.completedAt?.toISOString() ?? null,
    createdAt: t.createdAt.toISOString(),
    updatedAt: t.updatedAt.toISOString(),
    labels: t.labels.map((tl) => tl.label),
  }))

  return (
    <div className="flex h-full flex-col">
      <div className="border-b bg-white px-6 py-4">
        <h1 className="text-lg font-semibold text-gray-900">To-Dos</h1>
        <p className="text-sm text-gray-500">Manage your tasks and stay on track</p>
      </div>
      <div className="flex-1 overflow-hidden">
        <TodoList initialTodos={todos} />
      </div>
    </div>
  )
}

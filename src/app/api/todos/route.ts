import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const filter = searchParams.get("filter")
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)

  const where =
    filter === "today"
      ? { userEmail: session.user.email, dueDate: { gte: today, lt: tomorrow } }
      : filter === "high-priority"
      ? { userEmail: session.user.email, priority: { in: ["HIGH", "URGENT"] }, completed: false }
      : { userEmail: session.user.email }

  const todos = await prisma.todo.findMany({
    where,
    include: { labels: { include: { label: true } } },
    orderBy: [{ completed: "asc" }, { createdAt: "desc" }],
  })

  const result = todos.map((t) => ({
    ...t,
    labels: t.labels.map((tl) => tl.label),
  }))

  return NextResponse.json(result)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await req.json()
  const { title, description, priority, dueDate, labelIds } = body

  const todo = await prisma.todo.create({
    data: {
      userEmail: session.user.email,
      title,
      description,
      priority: priority || "MEDIUM",
      dueDate: dueDate ? new Date(dueDate) : null,
      ...(labelIds?.length && {
        labels: {
          create: labelIds.map((id: string) => ({ labelId: id })),
        },
      }),
    },
    include: { labels: { include: { label: true } } },
  })

  return NextResponse.json(
    { ...todo, labels: todo.labels.map((tl) => tl.label) },
    { status: 201 }
  )
}

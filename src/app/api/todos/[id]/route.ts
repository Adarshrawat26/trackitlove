import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await req.json()
  const { title, description, priority, dueDate, completed, labelIds } = body

  // If labelIds provided, replace all labels
  const labelUpdate = labelIds !== undefined
    ? {
        labels: {
          deleteMany: {},
          create: labelIds.map((id: string) => ({ labelId: id })),
        },
      }
    : {}

  const todo = await prisma.todo.update({
    where: { id: params.id, userEmail: session.user.email },
    data: {
      ...(title !== undefined && { title }),
      ...(description !== undefined && { description }),
      ...(priority !== undefined && { priority }),
      ...(dueDate !== undefined && { dueDate: dueDate ? new Date(dueDate) : null }),
      ...(completed !== undefined && {
        completed,
        completedAt: completed ? new Date() : null,
      }),
      ...labelUpdate,
    },
    include: { labels: { include: { label: true } } },
  })

  return NextResponse.json({ ...todo, labels: todo.labels.map((tl) => tl.label) })
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  await prisma.todo.delete({ where: { id: params.id, userEmail: session.user.email } })
  return NextResponse.json({ success: true })
}

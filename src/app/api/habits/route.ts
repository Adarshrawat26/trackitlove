import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { format, subYears } from "date-fns"

export async function GET(_req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const oneYearAgo = format(subYears(new Date(), 1), "yyyy-MM-dd")

  const habits = await prisma.habit.findMany({
    where: { userEmail: session.user.email },
    include: {
      completions: {
        where: { date: { gte: oneYearAgo } },
        orderBy: { date: "desc" },
      },
    },
    orderBy: { createdAt: "asc" },
  })

  return NextResponse.json(habits)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await req.json()
  const { name, description, icon, color } = body

  const habit = await prisma.habit.create({
    data: {
      userEmail: session.user.email,
      name,
      description,
      icon: icon || "✅",
      color: color || "#10B981",
    },
    include: { completions: true },
  })

  return NextResponse.json(habit, { status: 201 })
}

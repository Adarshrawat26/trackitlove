import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const startStr = searchParams.get("start")
  const endStr = searchParams.get("end")

  const blocks = await prisma.timeBlock.findMany({
    where: {
      userEmail: session.user.email,
      ...(startStr && endStr
        ? {
            startTime: { gte: new Date(startStr) },
            endTime: { lte: new Date(endStr) },
          }
        : {}),
    },
    orderBy: { startTime: "asc" },
  })

  return NextResponse.json(blocks)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await req.json()
  const { title, description, startTime, endTime, color, category } = body

  const block = await prisma.timeBlock.create({
    data: {
      userEmail: session.user.email,
      title,
      description,
      startTime: new Date(startTime),
      endTime: new Date(endTime),
      color: color || "#3B82F6",
      category,
    },
  })

  return NextResponse.json(block, { status: 201 })
}

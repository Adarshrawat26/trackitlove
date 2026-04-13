import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(_req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const labels = await prisma.label.findMany({
    where: { userEmail: session.user.email },
    orderBy: { name: "asc" },
  })

  return NextResponse.json(labels)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.email) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await req.json()
  const { name, color } = body

  if (!name?.trim()) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 })
  }

  // upsert: if label with same name exists for this user, return it
  const label = await prisma.label.upsert({
    where: { name_userEmail: { name: name.trim(), userEmail: session.user.email } },
    update: { color: color || "#6B7280" },
    create: {
      userEmail: session.user.email,
      name: name.trim(),
      color: color || "#6B7280",
    },
  })

  return NextResponse.json(label, { status: 201 })
}

import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

// Toggle a habit completion for a given date
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { habitId, date } = await req.json()

  // Check if completion exists
  const existing = await prisma.habitCompletion.findUnique({
    where: { habitId_date: { habitId, date } },
  })

  if (existing) {
    // Remove (uncheck)
    await prisma.habitCompletion.delete({ where: { id: existing.id } })
    return NextResponse.json({ action: "removed", date })
  } else {
    // Add (check)
    const completion = await prisma.habitCompletion.create({
      data: { habitId, date },
    })
    return NextResponse.json({ action: "added", completion })
  }
}

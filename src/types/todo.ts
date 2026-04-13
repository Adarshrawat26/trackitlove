export type Priority = "LOW" | "MEDIUM" | "HIGH" | "URGENT"

export interface Label {
  id: string
  name: string
  color: string
}

export interface Todo {
  id: string
  title: string
  description?: string | null
  completed: boolean
  priority: Priority
  dueDate?: string | null
  labels: Label[]
  createdAt: string
  updatedAt: string
  completedAt?: string | null
}

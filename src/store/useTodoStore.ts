"use client"

import { create } from "zustand"
import { type Todo } from "@/types/todo"

type Filter = "all" | "today" | "high-priority"

interface TodoStore {
  todos: Todo[]
  filter: Filter
  setTodos: (todos: Todo[]) => void
  setFilter: (f: Filter) => void
  addTodo: (todo: Todo) => void
  updateTodo: (id: string, updates: Partial<Todo>) => void
  removeTodo: (id: string) => void
}

export const useTodoStore = create<TodoStore>((set) => ({
  todos: [],
  filter: "all",
  setTodos: (todos) => set({ todos }),
  setFilter: (filter) => set({ filter }),
  addTodo: (todo) => set((s) => ({ todos: [todo, ...s.todos] })),
  updateTodo: (id, updates) =>
    set((s) => ({
      todos: s.todos.map((t) => (t.id === id ? { ...t, ...updates } : t)),
    })),
  removeTodo: (id) =>
    set((s) => ({ todos: s.todos.filter((t) => t.id !== id) })),
}))

import type { Expense } from "@/types/expense"

const STORAGE_KEY = "expenses"
export const EXPENSES_UPDATED = "expenses-updated"

export function getExpenses(): Expense[] {
  if (typeof window === "undefined") return []
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]")
  } catch {
    return []
  }
}

export function saveExpense(expense: Expense): void {
  const expenses = getExpenses()
  localStorage.setItem(STORAGE_KEY, JSON.stringify([expense, ...expenses]))
  window.dispatchEvent(new Event(EXPENSES_UPDATED))
}

export function deleteExpense(id: string): void {
  const expenses = getExpenses().filter((e) => e.id !== id)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses))
  window.dispatchEvent(new Event(EXPENSES_UPDATED))
}

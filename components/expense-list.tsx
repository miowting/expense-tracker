"use client"

import { useEffect, useState } from "react"
import { Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { deleteExpense, EXPENSES_UPDATED, getExpenses } from "@/lib/expenses"
import { CATEGORY_COLORS, type Expense } from "@/types/expense"

function formatMonthHeader(yearMonth: string) {
  const [year, month] = yearMonth.split("-").map(Number)
  return new Date(year, month - 1, 1).toLocaleString("default", { month: "long", year: "numeric" })
}

function formatDay(isoDate: string) {
  const [year, month, day] = isoDate.split("-").map(Number)
  return new Date(year, month - 1, day).toLocaleDateString("default", { month: "short", day: "numeric" })
}

function groupByMonth(expenses: Expense[]): [string, Expense[]][] {
  const sorted = [...expenses].sort((a, b) => b.date.localeCompare(a.date))
  const map = new Map<string, Expense[]>()
  for (const expense of sorted) {
    const key = expense.date.slice(0, 7)
    if (!map.has(key)) map.set(key, [])
    map.get(key)!.push(expense)
  }
  return Array.from(map.entries())
}

export function ExpenseList() {
  const [expenses, setExpenses] = useState<Expense[]>([])

  useEffect(() => {
    setExpenses(getExpenses())
    const handler = () => setExpenses(getExpenses())
    window.addEventListener(EXPENSES_UPDATED, handler)
    return () => window.removeEventListener(EXPENSES_UPDATED, handler)
  }, [])

  if (expenses.length === 0) {
    return (
      <div className="rounded-2xl border bg-card px-6 py-12 shadow-sm text-center text-sm text-muted-foreground">
        No expenses yet. Add one above.
      </div>
    )
  }

  const groups = groupByMonth(expenses)

  return (
    <div className="space-y-6">
      {groups.map(([yearMonth, items]) => (
        <div key={yearMonth}>
          <p className="mb-2 px-1 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            {formatMonthHeader(yearMonth)}
          </p>
          <div className="rounded-2xl border bg-card shadow-sm overflow-hidden">
            {items.map((expense, idx) => (
              <div
                key={expense.id}
                className={`group flex items-center gap-3 px-4 py-3.5 ${idx !== 0 ? "border-t" : ""}`}
              >
                <span className="w-12 shrink-0 text-xs tabular-nums text-muted-foreground">
                  {formatDay(expense.date)}
                </span>

                <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${CATEGORY_COLORS[expense.category].badge}`}>
                  {expense.category}
                </span>

                <span className="flex-1 truncate text-sm text-muted-foreground">
                  {expense.description}
                </span>

                <span className="shrink-0 text-sm font-semibold tabular-nums">
                  ${expense.amount.toFixed(2)}
                </span>

                <Button
                  variant="ghost"
                  size="icon"
                  className="size-7 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                  onClick={() => deleteExpense(expense.id)}
                  aria-label="Delete expense"
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

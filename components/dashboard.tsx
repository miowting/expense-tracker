"use client"

import { useEffect, useState } from "react"
import { useTheme } from "next-themes"
import {
  BarChart,
  Bar,
  Cell,
  LabelList,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts"
import { getExpenses, EXPENSES_UPDATED } from "@/lib/expenses"
import { CATEGORY_COLORS, EXPENSE_CATEGORIES, type Expense, type ExpenseCategory } from "@/types/expense"

// Hex values matching the Tailwind *-400 classes used in CATEGORY_COLORS
const CATEGORY_HEX: Record<ExpenseCategory, string> = {
  Food:          "#fb923c",
  Transport:     "#60a5fa",
  Entertainment: "#c084fc",
  Bills:         "#f87171",
  Shopping:      "#f472b6",
  Other:         "#d1d5db",
}

function currentYearMonth() {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`
}

function buildDailyData(monthExpenses: Expense[], yearMonth: string) {
  const [y, m] = yearMonth.split("-").map(Number)
  const days = new Date(y, m, 0).getDate()
  return Array.from({ length: days }, (_, i) => {
    const day = i + 1
    const key = `${yearMonth}-${String(day).padStart(2, "0")}`
    const dayExpenses = monthExpenses.filter((e) => e.date === key)
    const amount = dayExpenses.reduce((s, e) => s + e.amount, 0)
    const dominant = EXPENSE_CATEGORIES.reduce<ExpenseCategory | null>((top, cat) => {
      const catTotal = dayExpenses.filter((e) => e.category === cat).reduce((s, e) => s + e.amount, 0)
      const topTotal = top ? dayExpenses.filter((e) => e.category === top).reduce((s, e) => s + e.amount, 0) : 0
      return catTotal > topTotal ? cat : top
    }, null)
    return { day: String(day), amount, dominant }
  })
}

function StatCard({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-2xl border bg-card p-5 shadow-sm">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className="mt-2 text-2xl font-semibold tracking-tight tabular-nums">{value}</p>
      {sub && <p className="mt-0.5 text-xs text-muted-foreground">{sub}</p>}
    </div>
  )
}

export function Dashboard() {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [mounted, setMounted] = useState(false)
  const { resolvedTheme } = useTheme()

  useEffect(() => {
    setMounted(true)
    setExpenses(getExpenses())
    const handler = () => setExpenses(getExpenses())
    window.addEventListener(EXPENSES_UPDATED, handler)
    return () => window.removeEventListener(EXPENSES_UPDATED, handler)
  }, [])

  if (!mounted) return null

  const isDark = resolvedTheme === "dark"
  const chart = {
    grid:     isDark ? "#27272a" : "#f4f4f5",
    axis:     isDark ? "#71717a" : "#a1a1aa",
    cursor:   isDark ? "#27272a" : "#f4f4f5",
    label:    isDark ? "#a1a1aa" : "#71717a",
    emptyBar: isDark ? "#3f3f46" : "#e4e4e7",
  }

  const yearMonth = currentYearMonth()
  const [y, m] = yearMonth.split("-").map(Number)
  const monthName = new Date(y, m - 1, 1).toLocaleString("default", { month: "long", year: "numeric" })

  const monthExpenses = expenses.filter((e) => e.date.startsWith(yearMonth))
  const total = monthExpenses.reduce((s, e) => s + e.amount, 0)
  const count = monthExpenses.length
  const avg = count > 0 ? total / count : 0

  const byCategory = EXPENSE_CATEGORIES
    .map((cat) => ({
      category: cat as ExpenseCategory,
      amount: monthExpenses.filter((e) => e.category === cat).reduce((s, e) => s + e.amount, 0),
    }))
    .filter((c) => c.amount > 0)
    .sort((a, b) => b.amount - a.amount)

  const maxAmount = byCategory[0]?.amount ?? 1
  const dailyData = buildDailyData(monthExpenses, yearMonth)

  return (
    <div className="space-y-4">

      {/* Stat cards */}
      <div className="grid grid-cols-3 gap-3">
        <StatCard label="Spent this month" value={`$${total.toFixed(2)}`} />
        <StatCard label="Transactions" value={String(count)} />
        <StatCard label="Avg. per transaction" value={avg > 0 ? `$${avg.toFixed(2)}` : "—"} />
      </div>

      {monthExpenses.length === 0 ? (
        <div className="rounded-2xl border bg-card px-6 py-12 shadow-sm text-center text-sm text-muted-foreground">
          No expenses recorded for {monthName} yet.
        </div>
      ) : (
        <>
          {/* Category breakdown */}
          <div className="rounded-2xl border bg-card p-5 shadow-sm">
            <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              By Category
            </p>
            <div className="space-y-3.5">
              {byCategory.map(({ category, amount }) => (
                <div key={category} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2">
                      <span className={`size-2 shrink-0 rounded-full ${CATEGORY_COLORS[category].dot}`} />
                      {category}
                    </span>
                    <span className="flex items-center gap-3 tabular-nums">
                      <span className="text-xs text-muted-foreground">
                        {total > 0 ? Math.round((amount / total) * 100) : 0}%
                      </span>
                      <span className="w-16 text-right font-medium">${amount.toFixed(2)}</span>
                    </span>
                  </div>
                  <div className="h-1 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${CATEGORY_COLORS[category].bar}`}
                      style={{ width: `${(amount / maxAmount) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Daily bar chart */}
          <div className="rounded-2xl border bg-card p-5 shadow-sm">
            <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Daily Spending — {monthName}
            </p>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={dailyData} margin={{ top: 24, right: 4, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={chart.grid} />
                <XAxis
                  dataKey="day"
                  tick={{ fontSize: 10, fill: chart.axis }}
                  tickLine={false}
                  axisLine={false}
                  interval={Math.ceil(dailyData.length / 10) - 1}
                />
                <YAxis
                  tick={{ fontSize: 10, fill: chart.axis }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v: number) => `$${v}`}
                  width={48}
                />
                <Tooltip
                  cursor={{ fill: chart.cursor }}
                  content={({ active, payload, label }) => {
                    if (!active || !payload?.length || !(payload[0].value as number)) return null
                    const entry = dailyData.find((d) => d.day === label)
                    return (
                      <div className="rounded-xl border bg-popover px-3 py-2.5 shadow-lg text-sm">
                        <p className="text-xs text-muted-foreground mb-0.5">Day {label}</p>
                        <p className="font-semibold tabular-nums">
                          ${(payload[0].value as number).toFixed(2)}
                        </p>
                        {entry?.dominant && (
                          <p className="mt-0.5 text-xs text-muted-foreground">{entry.dominant}</p>
                        )}
                      </div>
                    )
                  }}
                />
                <Bar dataKey="amount" radius={[4, 4, 0, 0]} maxBarSize={28}>
                  {dailyData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.dominant ? CATEGORY_HEX[entry.dominant] : chart.emptyBar} />
                  ))}
                  <LabelList
                    dataKey="amount"
                    position="top"
                    formatter={(v: number) => (v > 0 ? `$${v.toFixed(0)}` : "")}
                    style={{ fontSize: 9, fill: chart.label }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </div>
  )
}

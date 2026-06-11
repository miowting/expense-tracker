export type ExpenseCategory =
  | "Food"
  | "Transport"
  | "Entertainment"
  | "Bills"
  | "Shopping"
  | "Other"

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  "Food",
  "Transport",
  "Entertainment",
  "Bills",
  "Shopping",
  "Other",
]

export const CATEGORY_COLORS: Record<ExpenseCategory, { badge: string; dot: string; bar: string }> = {
  Food:          { badge: "bg-orange-100 text-orange-700", dot: "bg-orange-500",  bar: "bg-orange-400" },
  Transport:     { badge: "bg-blue-100 text-blue-700",     dot: "bg-blue-500",    bar: "bg-blue-400"   },
  Entertainment: { badge: "bg-purple-100 text-purple-700", dot: "bg-purple-500",  bar: "bg-purple-400" },
  Bills:         { badge: "bg-red-100 text-red-700",       dot: "bg-red-500",     bar: "bg-red-400"    },
  Shopping:      { badge: "bg-pink-100 text-pink-700",     dot: "bg-pink-500",    bar: "bg-pink-400"   },
  Other:         { badge: "bg-gray-100 text-gray-700",     dot: "bg-gray-400",    bar: "bg-gray-300"   },
}

export interface Expense {
  id: string
  amount: number
  category: ExpenseCategory
  date: string
  description?: string
  createdAt: string
}

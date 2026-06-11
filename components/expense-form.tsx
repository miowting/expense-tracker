"use client"

import { useState } from "react"
import { toast } from "sonner"
import { PlusIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { saveExpense } from "@/lib/expenses"
import { EXPENSE_CATEGORIES, type ExpenseCategory } from "@/types/expense"

function todayISO() {
  return new Date().toISOString().split("T")[0]
}

export function ExpenseForm() {
  const [amount, setAmount] = useState("")
  const [category, setCategory] = useState<ExpenseCategory | "">("")
  const [date, setDate] = useState(todayISO())
  const [description, setDescription] = useState("")

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const parsed = parseFloat(amount)
    if (!parsed || parsed <= 0 || !category) return

    saveExpense({
      id: crypto.randomUUID(),
      amount: parsed,
      category: category as ExpenseCategory,
      date,
      description: description.trim() || undefined,
      createdAt: new Date().toISOString(),
    })

    setAmount("")
    setCategory("")
    setDate(todayISO())
    setDescription("")
    toast.success("Expense added")
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl border bg-card p-6 shadow-sm">
      <h2 className="mb-5 font-semibold">Add Expense</h2>

      <div className="grid gap-4 sm:grid-cols-2">
        {/* Amount */}
        <div className="space-y-1.5">
          <Label htmlFor="amount" className="text-xs text-muted-foreground">Amount</Label>
          <div className="relative">
            <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-muted-foreground text-sm select-none">$</span>
            <Input
              id="amount"
              type="number"
              min="0.01"
              step="0.01"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="pl-7"
              required
            />
          </div>
        </div>

        {/* Category */}
        <div className="space-y-1.5">
          <Label htmlFor="category" className="text-xs text-muted-foreground">Category</Label>
          <Select value={category} onValueChange={(v) => setCategory(v as ExpenseCategory)}>
            <SelectTrigger id="category" className="w-full h-9">
              <SelectValue placeholder="Select category" />
            </SelectTrigger>
            <SelectContent>
              {EXPENSE_CATEGORIES.map((cat) => (
                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Date */}
        <div className="space-y-1.5">
          <Label htmlFor="date" className="text-xs text-muted-foreground">Date</Label>
          <Input
            id="date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </div>

        {/* Description */}
        <div className="space-y-1.5">
          <Label htmlFor="description" className="text-xs text-muted-foreground">
            Description <span className="text-muted-foreground/60">(optional)</span>
          </Label>
          <Input
            id="description"
            type="text"
            placeholder="What was this for?"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
      </div>

      <div className="mt-5 flex justify-end">
        <Button type="submit" size="sm" className="gap-1.5">
          <PlusIcon className="size-3.5" />
          Add Expense
        </Button>
      </div>
    </form>
  )
}

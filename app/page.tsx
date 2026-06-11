import { ExpenseForm } from "@/components/expense-form"
import { Dashboard } from "@/components/dashboard"
import { ExpenseList } from "@/components/expense-list"
import { ThemeToggle } from "@/components/theme-toggle"

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-[800px] px-6 py-10">

        {/* Header */}
        <header className="mb-10 flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Expense Tracker</h1>
            <p className="mt-1 text-sm text-muted-foreground">Track and manage your spending</p>
          </div>
          <ThemeToggle />
        </header>

        <div className="space-y-8">

          {/* Add expense */}
          <ExpenseForm />

          {/* Monthly overview */}
          <section>
            <SectionLabel>Overview</SectionLabel>
            <Dashboard />
          </section>

          {/* All expenses */}
          <section>
            <SectionLabel>Transactions</SectionLabel>
            <ExpenseList />
          </section>

        </div>
      </div>
    </div>
  )
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
      {children}
    </p>
  )
}

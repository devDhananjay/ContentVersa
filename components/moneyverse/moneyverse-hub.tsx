"use client";

import { GlassSelect } from "@/components/ui/glass-select";
import * as React from "react";
import { LocaleLink } from "@/components/i18n/locale-link";
import {
  ArrowRight,
  Bell,
  ChevronLeft,
  ChevronRight,
  IndianRupee,
  Loader2,
  Plus,
  Trash2,
  TrendingDown,
} from "lucide-react";
import { toast } from "sonner";
import { useSession } from "@/components/auth/use-session";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  EXPENSE_CATEGORIES,
  PAYMENT_METHODS,
  REMINDER_TYPES,
  categoryEmoji,
  categoryLabel,
} from "@/lib/moneyverse/categories";
import { formatMonthLabel, monthKey, parseMonthKey } from "@/lib/moneyverse/dates";
import type { MoneyMonthSummary } from "@/lib/moneyverse/types";
import type { MoneyExpenseCategory, MoneyPaymentMethod } from "@prisma/client";
import { cn } from "@/lib/utils";
import { ExpenseScreenshotScan } from "@/components/moneyverse/expense-screenshot-scan";
import type { ScreenshotScanResult } from "@/lib/moneyverse/screenshot-scan";
import { useDictionary } from "@/components/i18n/use-dictionary";

function formatInr(n: number) {
  return n.toLocaleString("en-IN");
}

function shiftMonth(key: string, delta: number) {
  const p = parseMonthKey(key);
  if (!p) return monthKey();
  const d = new Date(p.start);
  d.setMonth(d.getMonth() + delta);
  return monthKey(d);
}

export function MoneyVerseHub() {
  const { t, locale } = useDictionary();
  const hi = locale === "hi";
  const { isSignedIn, loading: sessionLoading } = useSession();
  const [month, setMonth] = React.useState(monthKey());
  const [snapshot, setSnapshot] = React.useState<MoneyMonthSummary | null>(null);
  const [failedMonth, setFailedMonth] = React.useState<string | null>(null);
  const [revision, setRevision] = React.useState(0);
  const summary = snapshot?.month === month ? snapshot : null;
  const failed = failedMonth === month;

  const [saving, setSaving] = React.useState(false);
  const [savingReminder, setSavingReminder] = React.useState(false);

  const [amount, setAmount] = React.useState("");
  const [category, setCategory] = React.useState<MoneyExpenseCategory>("FOOD");
  const [method, setMethod] = React.useState<MoneyPaymentMethod>("UPI");
  const [note, setNote] = React.useState("");
  const [scannedSpentAt, setScannedSpentAt] = React.useState<string | undefined>();

  const [budgetEdits, setBudgetEdits] = React.useState<Record<string, string>>({});

  const [remTitle, setRemTitle] = React.useState("");
  const [remType, setRemType] = React.useState<"CREDIT_CARD" | "SIP" | "CUSTOM">("CREDIT_CARD");
  const [remDay, setRemDay] = React.useState("5");
  const [remAmount, setRemAmount] = React.useState("");

  React.useEffect(() => {
    if (sessionLoading || !isSignedIn) return;
    const controller = new AbortController();
    async function load() {
      try {
        const res = await fetch(`/api/moneyverse/summary?month=${month}`, {
          cache: "no-store",
          credentials: "include",
          signal: controller.signal,
        });
        if (!res.ok) throw new Error("MoneyVerse summary unavailable");
        const data = await res.json() as MoneyMonthSummary;
        if (controller.signal.aborted) return;
        if (!data.loggedIn || data.error) throw new Error("MoneyVerse summary unavailable");
        setSnapshot(data);
        setFailedMonth(null);
        setBudgetEdits(Object.fromEntries(data.budgets.map((budget) => [budget.category, String(budget.limitAmount)])));
      } catch {
        if (!controller.signal.aborted) setFailedMonth(month);
      }
    }
    void load();
    return () => controller.abort();
  }, [month, revision, isSignedIn, sessionLoading]);

  function selectMonth(delta: number) {
    setFailedMonth(null);
    setMonth((current) => shiftMonth(current, delta));
  }

  async function updateMoney(path: string, options: RequestInit, error: string) {
    try {
      const res = await fetch(path, { ...options, credentials: "include" });
      if (!res.ok) {
        toast.error(res.status === 401 ? t("moneyverseUi.signInToSave") : error);
        return false;
      }
      setFailedMonth(null);
      setRevision((current) => current + 1);
      return true;
    } catch {
      toast.error(error);
      return false;
    }
  }

  async function addExpense(e: React.FormEvent) {
    e.preventDefault();
    const val = parseInt(amount, 10);
    if (!val || val <= 0) {
      toast.error("Enter a valid amount");
      return;
    }
    setSaving(true);
    try {
      const saved = await updateMoney("/api/moneyverse/summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: val, category, method, note: note.trim() || undefined, spentAt: scannedSpentAt }),
      }, hi ? "खर्च सेव नहीं हो सका" : "Could not save expense");
      if (!saved) return;
      setAmount("");
      setNote("");
      setScannedSpentAt(undefined);
      toast.success("Expense added");
    } finally {
      setSaving(false);
    }
  }

  async function deleteExpense(id: string) {
    const removed = await updateMoney(`/api/moneyverse/expenses/${id}`, { method: "DELETE" },
      hi ? "खर्च हटाया नहीं जा सका" : "Could not remove expense");
    if (removed) toast.success(hi ? "खर्च हटा दिया गया" : "Expense removed");
  }

  async function saveBudget(cat: MoneyExpenseCategory) {
    const val = parseInt(budgetEdits[cat] ?? "0", 10);
    if (!Number.isFinite(val) || val < 0) return;
    const saved = await updateMoney("/api/moneyverse/budgets", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ category: cat, limitAmount: val }),
    }, hi ? "बजट सेव नहीं हो सका" : "Could not save budget");
    if (saved) toast.success(hi ? "बजट अपडेट हो गया" : "Budget updated");
  }

  async function addReminder(e: React.FormEvent) {
    e.preventDefault();
    if (!remTitle.trim()) return;
    setSavingReminder(true);
    try {
      const saved = await updateMoney("/api/moneyverse/reminders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: remType, title: remTitle.trim(), dueDay: parseInt(remDay, 10) || 1,
          amount: remAmount ? parseInt(remAmount, 10) : null,
        }),
      }, hi ? "रिमाइंडर सेव नहीं हो सका" : "Could not save reminder");
      if (saved) {
        setRemTitle("");
        setRemAmount("");
        toast.success(hi ? "रिमाइंडर जोड़ दिया गया" : "Reminder added");
      }
    } finally {
      setSavingReminder(false);
    }
  }

  async function deleteReminder(id: string) {
    await updateMoney(`/api/moneyverse/reminders/${id}`, { method: "DELETE" },
      hi ? "रिमाइंडर हटाया नहीं जा सका" : "Could not remove reminder");
  }

  const loading = !summary && !failed;
  const maxCategory = Math.max(...(summary?.byCategory.map((c) => c.amount) ?? [1]), 1);

  const scrollTarget = "scroll-mt-[calc(var(--site-header-offset)+1rem)]";
  const nextStep = summary && (!summary.expenseCount ? {
    id: "add-expense", label: hi ? "पहला खर्च जोड़ें" : "Add your first expense",
  } : !summary.totalBudget ? {
    id: "budget-planner", label: hi ? "मासिक बजट बनाएँ" : "Set a monthly budget",
  } : !summary.reminders.length ? {
    id: "money-reminders", label: hi ? "पेमेंट रिमाइंडर बनाएँ" : "Set a payment reminder",
  } : null);

  if (sessionLoading || !isSignedIn) {
    return (
      <section id="money-workspace" className={`rounded-3xl border bg-card p-5 sm:p-7 ${scrollTarget}`} aria-busy={sessionLoading}>
        {sessionLoading ? (
          <p className="flex items-center gap-2 text-sm text-muted-foreground" role="status">
            <Loader2 aria-hidden="true" className="size-4 motion-safe:animate-spin" />
            {hi ? "खर्च ट्रैकर खुल रहा है…" : "Loading your expense tracker…"}
          </p>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0">
              <h2 className="font-display text-2xl font-semibold">{hi ? "अपना खर्च ट्रैकर खोलें" : "Your expense tracker"}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{hi ? "खर्च, बजट और रिमाइंडर सेव करने के लिए साइन इन करें।" : "Sign in to log expenses, plan a budget and save reminders."}</p>
            </div>
            <LocaleLink href={`/auth/sign-in?next=${encodeURIComponent(locale === "hi" ? "/hi/moneyverse" : "/moneyverse")}`}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground">
              {t("moneyverseUi.signInToSave")} <ArrowRight aria-hidden="true" className="size-4" />
            </LocaleLink>
          </div>
        )}
      </section>
    );
  }

  return (
    <div id="money-workspace" className={`space-y-6 ${scrollTarget}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-semibold">{hi ? "मासिक खर्च" : "Monthly overview"}</h2>
        <div className="flex items-center gap-2">
          <Button type="button" size="icon" variant="outline" className="size-11"
            aria-label={hi ? "पिछला महीना" : "Previous month"} onClick={() => selectMonth(-1)}>
            <ChevronLeft aria-hidden="true" className="size-4" />
          </Button>
          <span className="min-w-28 text-center text-sm font-semibold">{formatMonthLabel(month)}</span>
          <Button type="button" size="icon" variant="outline" className="size-11"
            aria-label={hi ? "अगला महीना" : "Next month"} onClick={() => selectMonth(1)}>
            <ChevronRight aria-hidden="true" className="size-4" />
          </Button>
        </div>
      </div>
      {loading && <p role="status" className="text-sm text-muted-foreground">{hi ? "मासिक विवरण लोड हो रहा है…" : "Loading monthly overview…"}</p>}
      {failed && (
        <div role="alert" className="rounded-2xl border bg-card p-4 text-sm">
          <p>{hi ? "मासिक विवरण लोड नहीं हुआ।" : "The monthly overview could not be loaded."}</p>
          <button type="button" onClick={() => { setFailedMonth(null); setRevision((current) => current + 1); }}
            className="mt-1 min-h-11 font-semibold underline underline-offset-4">{hi ? "फिर कोशिश करें" : "Try again"}</button>
        </div>
      )}
      {nextStep && (
        <a href={`#${nextStep.id}`} className="inline-flex min-h-11 items-center gap-2 rounded-full border bg-card px-4 text-sm font-semibold hover:bg-muted">
          {nextStep.label} <ArrowRight aria-hidden="true" className="size-4" />
        </a>
      )}
      {summary && (
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-4">
            <p className="text-[10px] font-bold uppercase text-muted-foreground">Spent</p>
            <p className="font-display text-2xl font-bold text-emerald-700 dark:text-emerald-300">
              ₹{formatInr(summary?.totalSpent ?? 0)}
            </p>
            <p className="text-[11px] text-muted-foreground">
              {summary?.expenseCount ?? 0} transactions
            </p>
          </div>
          <div className="rounded-2xl border border-border/60 bg-card/50 p-4">
            <p className="text-[10px] font-bold uppercase text-muted-foreground">Budget left</p>
            <p className="font-display text-2xl font-bold">
              ₹{formatInr(summary?.budgetRemaining ?? 0)}
            </p>
            <p className="text-[11px] text-muted-foreground">
              of ₹{formatInr(summary?.totalBudget ?? 0)} planned
            </p>
          </div>
          <div className="rounded-2xl border border-border/60 bg-card/50 p-4">
            <p className="text-[10px] font-bold uppercase text-muted-foreground">Reminders</p>
            <p className="font-display text-2xl font-bold">
              {summary?.reminders.length ?? 0}
            </p>
            <p className="text-[11px] text-muted-foreground">credit card · SIP · custom</p>
          </div>
        </div>

      )}

      <div id="screenshot-scan-ocr" className="space-y-2">
          <ExpenseScreenshotScan
            disabled={saving}
            onScan={(data: ScreenshotScanResult) => {
              setAmount(String(data.amount));
              setCategory(data.category);
              setMethod(data.method);
              setNote(data.note);
              setScannedSpentAt(data.spentAt);
            }}
          />
          <p className="text-center text-[11px] text-muted-foreground">
            <LocaleLink href="/moneyverse/screenshot-scan" className="font-medium text-violet-700 hover:underline dark:text-violet-300">
              Screenshot Scan (OCR)
            </LocaleLink>{" "}
            — dedicated page with guide & FAQ
          </p>
      </div>

      <section id="add-expense" className={`rounded-2xl border bg-card p-4 sm:p-6 ${scrollTarget}`}>
        <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
          <Plus className="h-3.5 w-3.5" />
          {t("moneyverseUi.addExpense")}
        </p>
        <form onSubmit={addExpense} className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Label htmlFor="mv-amount">{t("moneyverseUi.amount")}</Label>
            <Input
              id="mv-amount"
              type="number"
              min={1}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="500"
              className="mt-1"
              disabled={saving}
            />
          </div>
          <div>
            <Label htmlFor="mv-cat">{t("moneyverseUi.category")}</Label>
            <GlassSelect
              id="mv-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value as MoneyExpenseCategory)}
              className="mt-1 h-10 w-full px-3 text-sm"
              disabled={saving}
            >
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.emoji} {c.label}
                </option>
              ))}
            </GlassSelect>
          </div>
          <div>
            <Label htmlFor="mv-method">Payment</Label>
            <GlassSelect
              id="mv-method"
              value={method}
              onChange={(e) => setMethod(e.target.value as MoneyPaymentMethod)}
              className="mt-1 h-10 w-full px-3 text-sm"
              disabled={saving}
            >
              {PAYMENT_METHODS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </GlassSelect>
          </div>
          <div>
            <Label htmlFor="mv-note">{t("moneyverseUi.note")}</Label>
            <Input
              id="mv-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t("moneyverseUi.merchantPlaceholder")}
              className="mt-1"
              disabled={saving}
            />
          </div>
          <div className="md:col-span-2 lg:col-span-4">
            <Button
              type="submit"
              disabled={saving}
              className="bg-emerald-500 text-black hover:bg-emerald-400"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <IndianRupee className="h-4 w-4" />}
              {t("moneyverseUi.save")}
            </Button>
          </div>
        </form>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-border/60 bg-card/50 p-5 md:p-6">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
            <TrendingDown className="h-3.5 w-3.5" />
            Monthly report
          </p>
          {summary?.byCategory.length ? (
            <ul className="mt-4 space-y-3">
              {summary.byCategory.map((row) => (
                <li key={row.category}>
                  <div className="flex justify-between text-sm">
                    <span>
                      {categoryEmoji(row.category)} {categoryLabel(row.category)}
                    </span>
                    <span className="font-semibold">₹{formatInr(row.amount)}</span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-emerald-500/70"
                      style={{ width: `${(row.amount / maxCategory) * 100}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-muted-foreground">
              {t("moneyverseUi.noExpenses")}
            </p>
          )}
        </section>

        <section id="budget-planner" className={`rounded-2xl border bg-card p-4 sm:p-6 ${scrollTarget}`}>
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
            Budget planner
          </p>
          <ul className="mt-4 space-y-2">
            {EXPENSE_CATEGORIES.map((c) => {
              const live = summary?.budgets.find((b) => b.category === c.id);
              return (
                <li
                  key={c.id}
                  className="flex flex-wrap items-center gap-2 rounded-lg border border-border/40 bg-muted/10 px-3 py-2"
                >
                  <span className="flex-1 text-sm">
                    {c.emoji} {c.label}
                  </span>
                  <Input
                    type="number"
                    min={0}
                    className="h-8 w-24"
                    placeholder="₹/mo"
                    value={budgetEdits[c.id] ?? ""}
                    onChange={(e) =>
                      setBudgetEdits((prev) => ({ ...prev, [c.id]: e.target.value }))
                    }
                    disabled={loading || failed}
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-8"
                    disabled={loading || failed}
                    onClick={() => saveBudget(c.id)}
                  >
                    Set
                  </Button>
                  {live && live.limitAmount > 0 ? (
                    <span
                      className={cn(
                        "w-full text-[10px]",
                        live.percentUsed >= 90 ? "text-red-400" : "text-muted-foreground"
                      )}
                    >
                      ₹{formatInr(live.spent)} / ₹{formatInr(live.limitAmount)} (
                      {live.percentUsed}%)
                    </span>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <section id="money-reminders" className={`rounded-2xl border bg-card p-4 sm:p-6 ${scrollTarget}`}>
        <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
          <Bell className="h-3.5 w-3.5" />
          Reminders
        </p>
        <form onSubmit={addReminder} className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <GlassSelect
            value={remType}
            onChange={(e) => setRemType(e.target.value as typeof remType)}
            className="h-10 px-3 text-sm"
            disabled={loading || failed}
          >
            {REMINDER_TYPES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </GlassSelect>
          <Input
            placeholder="Title e.g. HDFC card"
            value={remTitle}
            onChange={(e) => setRemTitle(e.target.value)}
            disabled={loading || failed}
          />
          <Input
            type="number"
            min={1}
            max={31}
            placeholder="Due day"
            value={remDay}
            onChange={(e) => setRemDay(e.target.value)}
            disabled={loading || failed}
          />
          <Input
            type="number"
            placeholder="Amount ₹ (opt)"
            value={remAmount}
            onChange={(e) => setRemAmount(e.target.value)}
            disabled={loading || failed}
          />
          <Button type="submit" loading={savingReminder} disabled={loading || failed} variant="outline" className="border-emerald-500/30">
            Add reminder
          </Button>
        </form>
        <ul className="mt-4 space-y-2">
          {summary?.reminders.map((r) => (
            <li
              key={r.id}
              className="flex items-center justify-between gap-2 rounded-xl border border-border/40 bg-muted/10 px-4 py-3"
            >
              <div>
                <p className="text-sm font-semibold">{r.title}</p>
                <p className="text-[11px] text-muted-foreground">
                  {REMINDER_TYPES.find((t) => t.id === r.type)?.label} · day {r.dueDay}
                  {r.amount ? ` · ₹${formatInr(r.amount)}` : ""} · in {r.daysUntilDue}d
                </p>
              </div>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="text-muted-foreground hover:text-red-400"
                onClick={() => deleteReminder(r.id)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </li>
          ))}
          {!summary?.reminders.length ? (
            <p className="text-sm text-muted-foreground">{t("moneyverseUi.noReminders")}</p>
          ) : null}
        </ul>
      </section>

      {summary?.expenses.length ? (
        <section className={`rounded-2xl border bg-card p-4 sm:p-6 ${scrollTarget}`}>
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
            Recent expenses
          </p>
          <ul className="mt-4 divide-y divide-border/40">
            {summary.expenses.map((ex) => (
              <li key={ex.id} className="flex items-center justify-between gap-2 py-3 first:pt-0">
                <div className="min-w-0 break-words">
                  <p className="text-sm font-medium">
                    {categoryEmoji(ex.category)} ₹{formatInr(ex.amount)}
                    {ex.note ? (
                      <span className="font-normal text-muted-foreground"> · {ex.note}</span>
                    ) : null}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {categoryLabel(ex.category)} · {ex.method} ·{" "}
                    {new Date(ex.spentAt).toLocaleDateString("en-IN")}
                  </p>
                </div>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  className="size-11 shrink-0"
                  aria-label={hi ? "खर्च हटाएँ" : "Remove expense"}
                  onClick={() => deleteExpense(ex.id)}
                >
                  <Trash2 className="h-4 w-4 text-muted-foreground" />
                </Button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

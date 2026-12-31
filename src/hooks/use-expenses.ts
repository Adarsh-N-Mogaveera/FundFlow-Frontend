import { useState, useEffect, useCallback } from "react";
import { Expense } from "@/lib/types";
import { apiFetch } from "@/lib/api";

export function useExpenses() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [selectedMonth, setSelectedMonth] = useState<string>(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    return `${year}-${month}`;
  });
  const [isLoading, setIsLoading] = useState(false);

  const fetchExpenses = useCallback(async () => {
    setIsLoading(true);
    try {
      const [year, month] = selectedMonth.split("-");
      const res = await apiFetch(`/api/expenses?year=${year}&month=${month}`);
      if (res.ok) {
        const data = await res.json();
        setExpenses(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error("Error fetching expenses:", error);
    } finally {
      setIsLoading(false);
    }
  }, [selectedMonth]);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  const addExpense = async (expenseData: Omit<Expense, "id">) => {
    const res = await apiFetch("/api/expenses", {
      method: "POST",
      body: JSON.stringify(expenseData),
    });

    if (!res.ok) {
      throw new Error("Failed to add expense");
    }

    const saved: Expense = await res.json();
    if (saved.date.startsWith(selectedMonth)) {
      setExpenses((prev) => [saved, ...prev]);
    }
    return saved;
  };

  const updateExpense = async (id: string, expenseData: Omit<Expense, "id">) => {
    const res = await apiFetch(`/api/expenses/${id}`, {
      method: "PUT",
      body: JSON.stringify(expenseData),
    });

    if (!res.ok) {
      throw new Error("Failed to update expense");
    }

    const updated: Expense = await res.json();
    setExpenses((prev) => prev.map((e) => (e.id === id ? updated : e)));
    return updated;
  };

  const deleteExpense = async (id: string) => {
    const res = await apiFetch(`/api/expenses/${id}`, {
      method: "DELETE",
    });

    if (!res.ok) {
      throw new Error("Failed to delete expense");
    }

    setExpenses((prev) => prev.filter((e) => e.id !== id));
  };

  return {
    expenses,
    selectedMonth,
    setSelectedMonth,
    isLoading,
    addExpense,
    updateExpense,
    deleteExpense,
    refreshExpenses: fetchExpenses,
  };
}

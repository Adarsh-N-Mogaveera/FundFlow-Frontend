import { useState, useEffect, useCallback } from "react";
import { Budget, ExpenseCategory } from "@/lib/types";
import { apiFetch } from "@/lib/api";

export function useBudgets() {
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchBudgets = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await apiFetch("/api/budgets");
      if (res.ok) {
        const data = await res.json();
        setBudgets(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error("Error fetching budgets:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBudgets();
  }, [fetchBudgets]);

  const setBudget = async (category: ExpenseCategory, limit: number) => {
    // Optimistically update UI immediately while typing
    setBudgets((prev) => {
      const exists = prev.some((b) => b.category === category);
      if (exists) {
        return prev.map((b) => (b.category === category ? { ...b, limit } : b));
      }
      return [...prev, { id: `temp-${category}`, category, limit }];
    });

    try {
      const res = await apiFetch(`/api/budgets/${category}`, {
        method: "PUT",
        body: JSON.stringify({ limit }),
      });

      if (res.ok) {
        const saved: Budget = await res.json();
        setBudgets((prev) =>
          prev.map((b) => (b.category === category ? saved : b))
        );
      }
    } catch (error) {
      console.error("Error saving budget:", error);
    }
  };

  const getBudget = (category: ExpenseCategory) =>
    budgets.find((b) => b.category === category);

  return {
    budgets,
    isLoading,
    setBudget,
    getBudget,
    refreshBudgets: fetchBudgets,
  };
}

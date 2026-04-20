import { useState, useCallback, useMemo } from 'react';
import { useTrip } from '../context/TripContext';
import { sumByCategory, totalExpenses, getBudgetPercentage } from '../utils/formatCurrency';
import { EXPENSE_CHART_COLORS } from '../utils/constants';

/**
 * useBudget — provides computed budget data for the currently selected trip.
 * Handles add/update/delete expense operations.
 */
export function useBudget(tripId) {
  const { expenses, addExpense, updateExpense, deleteExpense, selectedTrip } = useTrip();

  const budget = selectedTrip?.totalBudget ?? 0;

  // Memoized totals to avoid re-calculating on every render
  const totalSpent = useMemo(() => totalExpenses(expenses), [expenses]);
  const remaining  = useMemo(() => Math.max(0, budget - totalSpent), [budget, totalSpent]);
  const pct        = useMemo(() => getBudgetPercentage(totalSpent, budget), [totalSpent, budget]);
  const isOverBudget = totalSpent > budget && budget > 0;

  // Category breakdown for charts
  const categoryTotals = useMemo(() => sumByCategory(expenses), [expenses]);

  // Recharts-compatible pie data
  const pieData = useMemo(() =>
    Object.entries(categoryTotals).map(([name, value]) => ({
      name,
      value: parseFloat(value.toFixed(2)),
      fill: EXPENSE_CHART_COLORS[name] ?? '#94a3b8',
    })),
    [categoryTotals]
  );

  // Actions
  const handleAddExpense = useCallback(async (data) => {
    if (!tripId) return;
    return addExpense(tripId, data);
  }, [tripId, addExpense]);

  const handleUpdateExpense = useCallback(async (expId, data) => {
    if (!tripId) return;
    return updateExpense(tripId, expId, data);
  }, [tripId, updateExpense]);

  const handleDeleteExpense = useCallback(async (expId) => {
    if (!tripId) return;
    return deleteExpense(tripId, expId);
  }, [tripId, deleteExpense]);

  return {
    expenses,
    budget,
    totalSpent,
    remaining,
    pct,
    isOverBudget,
    categoryTotals,
    pieData,
    addExpense:    handleAddExpense,
    updateExpense: handleUpdateExpense,
    deleteExpense: handleDeleteExpense,
  };
}

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { budgetApi } from '../api/budgetApi';
import type { AppData, Debt, Goal, RecurringTransaction, Transaction } from '../types';

interface BudgetContextValue extends AppData {
  isLoading: boolean;
  error: string | null;
  addTransaction: (transaction: Omit<Transaction, 'id'>) => void;
  updateTransaction: (id: string, transaction: Omit<Transaction, 'id'>) => void;
  deleteTransaction: (id: string) => void;
  addRecurringTransaction: (transaction: Omit<RecurringTransaction, 'id'>) => void;
  updateRecurringTransaction: (id: string, transaction: Omit<RecurringTransaction, 'id'>) => void;
  deleteRecurringTransaction: (id: string) => void;
  addDebt: (debt: Omit<Debt, 'id'>) => void;
  updateDebt: (id: string, debt: Omit<Debt, 'id'>) => void;
  deleteDebt: (id: string) => void;
  addGoal: (goal: Omit<Goal, 'id'>) => void;
  updateGoal: (id: string, goal: Omit<Goal, 'id'>) => void;
  deleteGoal: (id: string) => void;
}

const emptyData: AppData = {
  transactions: [],
  recurringTransactions: [],
  debts: [],
  goals: [],
};

const BudgetContext = createContext<BudgetContextValue | undefined>(undefined);

const LEGACY_STORAGE_KEY = 'home-economics-data';
const MIGRATION_FLAG_KEY = 'home-economics-backend-migrated';

const normalizeData = (data: Partial<AppData>): AppData => ({
  transactions: data.transactions ?? [],
  recurringTransactions: data.recurringTransactions ?? [],
  debts: data.debts ?? [],
  goals: data.goals ?? [],
});

const mergeById = <T extends { id: string }>(primaryItems: T[], fallbackItems: T[]): T[] => {
  const mergedItems = new Map<string, T>();
  fallbackItems.forEach((item) => mergedItems.set(item.id, item));
  primaryItems.forEach((item) => mergedItems.set(item.id, item));
  return Array.from(mergedItems.values());
};

const getLegacyData = (): AppData | null => {
  const legacyData = localStorage.getItem(LEGACY_STORAGE_KEY);
  if (!legacyData || localStorage.getItem(MIGRATION_FLAG_KEY)) {
    return null;
  }

  try {
    return normalizeData(JSON.parse(legacyData) as Partial<AppData>);
  } catch {
    return null;
  }
};

const mergeBudgetData = (backendData: AppData, legacyData: AppData): AppData => ({
  transactions: mergeById(legacyData.transactions, backendData.transactions),
  recurringTransactions: mergeById(legacyData.recurringTransactions, backendData.recurringTransactions),
  debts: mergeById(legacyData.debts, backendData.debts),
  goals: mergeById(legacyData.goals, backendData.goals),
});

const reportError = (error: unknown) => {
  console.error(error);
  return error instanceof Error ? error.message : 'Beklenmeyen bir hata oluştu.';
};

export function BudgetProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AppData>(emptyData);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    budgetApi
      .getBudget()
      .then(async (budgetData) => {
        if (!isMounted) {
          return;
        }
        const normalizedBudgetData = normalizeData(budgetData);
        const legacyData = getLegacyData();

        if (legacyData) {
          const migratedData = mergeBudgetData(normalizedBudgetData, legacyData);
          const savedData = await budgetApi.replaceBudget(migratedData);
          localStorage.setItem(MIGRATION_FLAG_KEY, 'true');
          setData(normalizeData(savedData));
        } else {
          setData(normalizedBudgetData);
        }
        setError(null);
      })
      .catch((requestError: unknown) => {
        if (!isMounted) {
          return;
        }
        setError(`Backend'e bağlanılamadı: ${reportError(requestError)}`);
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const value = useMemo<BudgetContextValue>(
    () => ({
      ...data,
      isLoading,
      error,
      addTransaction: (transaction) => {
        budgetApi
          .createTransaction(transaction)
          .then((createdTransaction) => {
            setData((currentData) => ({
              ...currentData,
              transactions: [createdTransaction, ...currentData.transactions],
            }));
            setError(null);
          })
          .catch((requestError: unknown) => setError(reportError(requestError)));
      },
      updateTransaction: (id, transaction) => {
        budgetApi
          .updateTransaction(id, transaction)
          .then((updatedTransaction) => {
            setData((currentData) => ({
              ...currentData,
              transactions: currentData.transactions.map((currentTransaction) =>
                currentTransaction.id === id ? updatedTransaction : currentTransaction,
              ),
            }));
            setError(null);
          })
          .catch((requestError: unknown) => setError(reportError(requestError)));
      },
      deleteTransaction: (id) => {
        budgetApi
          .deleteTransaction(id)
          .then(() => {
            setData((currentData) => ({
              ...currentData,
              transactions: currentData.transactions.filter((transaction) => transaction.id !== id),
            }));
            setError(null);
          })
          .catch((requestError: unknown) => setError(reportError(requestError)));
      },
      addRecurringTransaction: (transaction) => {
        budgetApi
          .createRecurringTransaction(transaction)
          .then((createdTransaction) => {
            setData((currentData) => ({
              ...currentData,
              recurringTransactions: [createdTransaction, ...currentData.recurringTransactions],
            }));
            setError(null);
          })
          .catch((requestError: unknown) => setError(reportError(requestError)));
      },
      updateRecurringTransaction: (id, transaction) => {
        budgetApi
          .updateRecurringTransaction(id, transaction)
          .then((updatedTransaction) => {
            setData((currentData) => ({
              ...currentData,
              recurringTransactions: currentData.recurringTransactions.map((currentTransaction) =>
                currentTransaction.id === id ? updatedTransaction : currentTransaction,
              ),
            }));
            setError(null);
          })
          .catch((requestError: unknown) => setError(reportError(requestError)));
      },
      deleteRecurringTransaction: (id) => {
        budgetApi
          .deleteRecurringTransaction(id)
          .then(() => {
            setData((currentData) => ({
              ...currentData,
              recurringTransactions: currentData.recurringTransactions.filter((transaction) => transaction.id !== id),
            }));
            setError(null);
          })
          .catch((requestError: unknown) => setError(reportError(requestError)));
      },
      addDebt: (debt) => {
        budgetApi
          .createDebt(debt)
          .then((createdDebt) => {
            setData((currentData) => ({ ...currentData, debts: [createdDebt, ...currentData.debts] }));
            setError(null);
          })
          .catch((requestError: unknown) => setError(reportError(requestError)));
      },
      updateDebt: (id, debt) => {
        budgetApi
          .updateDebt(id, debt)
          .then((updatedDebt) => {
            setData((currentData) => ({
              ...currentData,
              debts: currentData.debts.map((currentDebt) => (currentDebt.id === id ? updatedDebt : currentDebt)),
            }));
            setError(null);
          })
          .catch((requestError: unknown) => setError(reportError(requestError)));
      },
      deleteDebt: (id) => {
        budgetApi
          .deleteDebt(id)
          .then(() => {
            setData((currentData) => ({ ...currentData, debts: currentData.debts.filter((debt) => debt.id !== id) }));
            setError(null);
          })
          .catch((requestError: unknown) => setError(reportError(requestError)));
      },
      addGoal: (goal) => {
        budgetApi
          .createGoal(goal)
          .then((createdGoal) => {
            setData((currentData) => ({ ...currentData, goals: [createdGoal, ...currentData.goals] }));
            setError(null);
          })
          .catch((requestError: unknown) => setError(reportError(requestError)));
      },
      updateGoal: (id, goal) => {
        budgetApi
          .updateGoal(id, goal)
          .then((updatedGoal) => {
            setData((currentData) => ({
              ...currentData,
              goals: currentData.goals.map((currentGoal) => (currentGoal.id === id ? updatedGoal : currentGoal)),
            }));
            setError(null);
          })
          .catch((requestError: unknown) => setError(reportError(requestError)));
      },
      deleteGoal: (id) => {
        budgetApi
          .deleteGoal(id)
          .then(() => {
            setData((currentData) => ({ ...currentData, goals: currentData.goals.filter((goal) => goal.id !== id) }));
            setError(null);
          })
          .catch((requestError: unknown) => setError(reportError(requestError)));
      },
    }),
    [data, error, isLoading],
  );

  return <BudgetContext.Provider value={value}>{children}</BudgetContext.Provider>;
}

export const useBudget = () => {
  const context = useContext(BudgetContext);
  if (!context) {
    throw new Error('useBudget must be used within BudgetProvider');
  }

  return context;
};

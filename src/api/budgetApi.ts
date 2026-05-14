import type { AppData, Debt, Goal, RecurringTransaction, Transaction } from '../types';

type CollectionName = 'transactions' | 'recurringTransactions' | 'debts' | 'goals';

const collectionEndpoints: Record<CollectionName, string> = {
  transactions: '/api/transactions',
  recurringTransactions: '/api/recurring-transactions',
  debts: '/api/debts',
  goals: '/api/goals',
};

const requestJson = async <T>(url: string, options?: RequestInit): Promise<T> => {
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    ...options,
  });

  if (!response.ok) {
    throw new Error(`API request failed: ${response.status}`);
  }

  return response.json() as Promise<T>;
};

export const budgetApi = {
  getBudget: () => requestJson<AppData>('/api/budget'),
  replaceBudget: (data: AppData) =>
    requestJson<AppData>('/api/budget', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  createTransaction: (transaction: Omit<Transaction, 'id'>) =>
    requestJson<Transaction>(collectionEndpoints.transactions, {
      method: 'POST',
      body: JSON.stringify(transaction),
    }),
  updateTransaction: (id: string, transaction: Omit<Transaction, 'id'>) =>
    requestJson<Transaction>(`${collectionEndpoints.transactions}/${id}`, {
      method: 'PUT',
      body: JSON.stringify(transaction),
    }),
  deleteTransaction: (id: string) =>
    requestJson<{ ok: true }>(`${collectionEndpoints.transactions}/${id}`, {
      method: 'DELETE',
    }),
  createRecurringTransaction: (transaction: Omit<RecurringTransaction, 'id'>) =>
    requestJson<RecurringTransaction>(collectionEndpoints.recurringTransactions, {
      method: 'POST',
      body: JSON.stringify(transaction),
    }),
  updateRecurringTransaction: (id: string, transaction: Omit<RecurringTransaction, 'id'>) =>
    requestJson<RecurringTransaction>(`${collectionEndpoints.recurringTransactions}/${id}`, {
      method: 'PUT',
      body: JSON.stringify(transaction),
    }),
  deleteRecurringTransaction: (id: string) =>
    requestJson<{ ok: true }>(`${collectionEndpoints.recurringTransactions}/${id}`, {
      method: 'DELETE',
    }),
  createDebt: (debt: Omit<Debt, 'id'>) =>
    requestJson<Debt>(collectionEndpoints.debts, {
      method: 'POST',
      body: JSON.stringify(debt),
    }),
  updateDebt: (id: string, debt: Omit<Debt, 'id'>) =>
    requestJson<Debt>(`${collectionEndpoints.debts}/${id}`, {
      method: 'PUT',
      body: JSON.stringify(debt),
    }),
  deleteDebt: (id: string) =>
    requestJson<{ ok: true }>(`${collectionEndpoints.debts}/${id}`, {
      method: 'DELETE',
    }),
  createGoal: (goal: Omit<Goal, 'id'>) =>
    requestJson<Goal>(collectionEndpoints.goals, {
      method: 'POST',
      body: JSON.stringify(goal),
    }),
  updateGoal: (id: string, goal: Omit<Goal, 'id'>) =>
    requestJson<Goal>(`${collectionEndpoints.goals}/${id}`, {
      method: 'PUT',
      body: JSON.stringify(goal),
    }),
  deleteGoal: (id: string) =>
    requestJson<{ ok: true }>(`${collectionEndpoints.goals}/${id}`, {
      method: 'DELETE',
    }),
};

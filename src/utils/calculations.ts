import type { Debt, Goal, MonthlySummary, RecurringTransaction, Transaction } from '../types';

const padDatePart = (value: number): string => String(value).padStart(2, '0');

const getMonthKey = (date: Date): string => `${date.getFullYear()}-${padDatePart(date.getMonth() + 1)}`;

export const getCurrentMonthKey = (): string => getMonthKey(new Date());

const addMonths = (date: Date, months: number): Date => {
  const nextDate = new Date(date);
  nextDate.setMonth(nextDate.getMonth() + months);
  return nextDate;
};

export const getMonthlyTransactions = (
  transactions: Transaction[],
  monthKey = getCurrentMonthKey(),
): Transaction[] => transactions.filter((transaction) => transaction.date.startsWith(monthKey));

const isRecurringTransactionActiveInMonth = (transaction: RecurringTransaction, monthKey: string): boolean => {
  const startMonth = transaction.startDate.slice(0, 7);
  const endMonth = transaction.endDate?.slice(0, 7);

  if (startMonth > monthKey) {
    return false;
  }

  return !endMonth || endMonth >= monthKey;
};

export const getRecurringTransactionsForMonth = (
  recurringTransactions: RecurringTransaction[],
  monthKey = getCurrentMonthKey(),
): Transaction[] =>
  recurringTransactions
    .filter((transaction) => isRecurringTransactionActiveInMonth(transaction, monthKey))
    .map((transaction) => ({
      id: `${transaction.id}-${monthKey}`,
      type: transaction.type,
      title: transaction.title,
      category: transaction.category,
      amount: transaction.amount,
      date: `${monthKey}-${transaction.startDate.slice(8, 10)}`,
      note: transaction.note,
    }));

export const getTransactionsForMonth = (
  transactions: Transaction[],
  recurringTransactions: RecurringTransaction[] = [],
  monthKey = getCurrentMonthKey(),
): Transaction[] => [
  ...getMonthlyTransactions(transactions, monthKey),
  ...getRecurringTransactionsForMonth(recurringTransactions, monthKey),
];

export const calculateMonthlySummary = (transactions: Transaction[]): MonthlySummary => {
  const income = transactions
    .filter((transaction) => transaction.type === 'income')
    .reduce((total, transaction) => total + transaction.amount, 0);

  const expense = transactions
    .filter((transaction) => transaction.type === 'expense')
    .reduce((total, transaction) => total + transaction.amount, 0);

  const balance = income - expense;
  const savingsRate = income > 0 ? (balance / income) * 100 : 0;

  return { income, expense, balance, savingsRate };
};

export const getCategoryExpenses = (transactions: Transaction[]) => {
  const totals = transactions
    .filter((transaction) => transaction.type === 'expense')
    .reduce<Record<string, number>>((accumulator, transaction) => {
      accumulator[transaction.category] = (accumulator[transaction.category] ?? 0) + transaction.amount;
      return accumulator;
    }, {});

  return Object.entries(totals)
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);
};

export const getMonthlyCashFlow = (
  transactions: Transaction[],
  recurringTransactions: RecurringTransaction[] = [],
  monthCount = 12,
) => {
  const startDate = new Date();
  startDate.setDate(1);

  return Array.from({ length: monthCount }, (_, index) => {
    const month = getMonthKey(addMonths(startDate, index));
    const monthSummary = calculateMonthlySummary(getTransactionsForMonth(transactions, recurringTransactions, month));

    return {
      month,
      income: monthSummary.income,
      expense: monthSummary.expense,
      balance: monthSummary.balance,
    };
  });
};

export const getMonthlyProjection = (
  transactions: Transaction[],
  debts: Debt[],
  goals: Goal[],
  recurringTransactions: RecurringTransaction[] = [],
  monthCount = 12,
) => {
  const monthlyGoalContribution = goals.reduce((total, goal) => total + goal.monthlyContribution, 0);
  const startDate = new Date();
  startDate.setDate(1);

  return Array.from({ length: monthCount }, (_, index) => {
    const month = getMonthKey(addMonths(startDate, index));
    const monthSummary = calculateMonthlySummary(getTransactionsForMonth(transactions, recurringTransactions, month));
    const debtPayment = debts.reduce((total, debt) => {
      return index < debt.remainingMonths ? total + debt.monthlyInstallment : total;
    }, 0);
    const plannedExpense = monthSummary.expense + debtPayment + monthlyGoalContribution;
    const availableMoney = monthSummary.income - plannedExpense;

    return {
      month,
      income: monthSummary.income,
      baseExpense: monthSummary.expense,
      debtPayment,
      goalContribution: monthlyGoalContribution,
      plannedExpense,
      availableMoney,
      savingsRate: monthSummary.income > 0 ? (availableMoney / monthSummary.income) * 100 : 0,
    };
  });
};

export const getDebtTotals = (debts: Debt[]) => ({
  totalDebt: debts.reduce((total, debt) => total + debt.totalAmount, 0),
  monthlyDebtPayment: debts.reduce((total, debt) => total + debt.monthlyInstallment, 0),
});

export const getGoalTotals = (goals: Goal[]) => ({
  totalTarget: goals.reduce((total, goal) => total + goal.targetAmount, 0),
  totalSaved: goals.reduce((total, goal) => total + goal.currentAmount, 0),
  monthlyGoalContribution: goals.reduce((total, goal) => total + goal.monthlyContribution, 0),
});

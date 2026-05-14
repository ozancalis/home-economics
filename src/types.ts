export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  type: TransactionType;
  title: string;
  category: string;
  amount: number;
  date: string;
  note?: string;
}

export interface RecurringTransaction {
  id: string;
  type: TransactionType;
  title: string;
  category: string;
  amount: number;
  startDate: string;
  endDate?: string;
  frequency: 'monthly';
  note?: string;
}

export interface Debt {
  id: string;
  name: string;
  totalAmount: number;
  monthlyInstallment: number;
  remainingMonths: number;
}

export interface Goal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  monthlyContribution: number;
}

export interface AppData {
  transactions: Transaction[];
  recurringTransactions: RecurringTransaction[];
  debts: Debt[];
  goals: Goal[];
}

export interface MonthlySummary {
  income: number;
  expense: number;
  balance: number;
  savingsRate: number;
}

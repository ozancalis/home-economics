import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import AddCircleIcon from '@mui/icons-material/AddCircle';
import PaidIcon from '@mui/icons-material/Paid';
import SavingsIcon from '@mui/icons-material/Savings';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import { Box, Button, Grid, LinearProgress, Stack, Typography } from '@mui/material';
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import PageHeader from '../components/PageHeader';
import SectionCard from '../components/SectionCard';
import SummaryCard from '../components/SummaryCard';
import { useBudget } from '../context/BudgetContext';
import {
  calculateMonthlySummary,
  getCategoryExpenses,
  getCurrentMonthKey,
  getDebtTotals,
  getGoalTotals,
  getMonthlyCashFlow,
  getTransactionsForMonth,
} from '../utils/calculations';
import { formatCurrency, formatPercent } from '../utils/formatters';

type PageKey = 'dashboard' | 'transactions' | 'debts' | 'goals' | 'reports';

const chartColors = ['#0f766e', '#7c3aed', '#d97706', '#2563eb', '#dc2626', '#059669'];

interface DashboardProps {
  onNavigate: (page: PageKey) => void;
}

export default function Dashboard({ onNavigate }: DashboardProps) {
  const { transactions, recurringTransactions, debts, goals } = useBudget();
  const currentMonthKey = getCurrentMonthKey();
  const monthlyTransactions = getTransactionsForMonth(transactions, recurringTransactions, currentMonthKey);
  const summary = calculateMonthlySummary(monthlyTransactions);
  const { monthlyDebtPayment } = getDebtTotals(debts);
  const totalMonthlyExpense = summary.expense + monthlyDebtPayment;
  const balanceAfterDebt = summary.income - totalMonthlyExpense;
  const savingsRateAfterDebt = summary.income > 0 ? (balanceAfterDebt / summary.income) * 100 : 0;
  const categoryData = [
    ...getCategoryExpenses(monthlyTransactions),
    ...(monthlyDebtPayment > 0 ? [{ category: 'Borç taksitleri', amount: monthlyDebtPayment }] : []),
  ];
  const cashFlowData = getMonthlyCashFlow(transactions, recurringTransactions, 12).map((month, index) => {
    const debtPayment = debts.reduce((total, debt) => (index < debt.remainingMonths ? total + debt.monthlyInstallment : total), 0);
    return { ...month, expense: month.expense + debtPayment };
  });
  const { totalTarget, totalSaved } = getGoalTotals(goals);
  const goalProgress = totalTarget > 0 ? (totalSaved / totalTarget) * 100 : 0;

  return (
    <>
      <PageHeader title="Dashboard" subtitle="Aylık bütçe durumunu, borçlarını ve hedeflerini tek ekranda izle." />
      <Grid container spacing={2.5}>
        <Grid item xs={12} sm={6} lg={3}>
          <SummaryCard
            title="Aylık gelir"
            value={formatCurrency(summary.income)}
            helper="Tek seferlik ve tekrarlı gelirler"
            icon={<PaidIcon />}
            color="#0f766e"
          />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <SummaryCard
            title="Aylık gider"
            value={formatCurrency(totalMonthlyExpense)}
            helper={`${formatCurrency(summary.expense)} gider + ${formatCurrency(monthlyDebtPayment)} borç`}
            icon={<ShoppingCartIcon />}
            color="#b42318"
          />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <SummaryCard
            title="Kalan para"
            value={formatCurrency(balanceAfterDebt)}
            helper={`Borç sonrası tasarruf oranı ${formatPercent(savingsRateAfterDebt)}`}
            icon={<SavingsIcon />}
            color="#2563eb"
          />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <SummaryCard
            title="Aylık borç taksiti"
            value={formatCurrency(monthlyDebtPayment)}
            helper={`${debts.length} aktif borç kaydı`}
            icon={<AccountBalanceIcon />}
            color="#7c3aed"
          />
        </Grid>
        <Grid item xs={12} lg={8}>
          <SectionCard title="Gelir-Gider Grafiği">
            <Box sx={{ height: 320 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={cashFlowData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" />
                  <YAxis tickFormatter={(value) => `${Number(value) / 1000}K`} />
                  <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                  <Bar dataKey="income" name="Gelir" fill="#0f766e" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="expense" name="Gider + borç" fill="#b42318" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </SectionCard>
        </Grid>
        <Grid item xs={12} lg={4}>
          <SectionCard title="Kategori Bazlı Gider">
            <Box sx={{ height: 320 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={categoryData} dataKey="amount" nameKey="category" innerRadius={58} outerRadius={105} paddingAngle={3}>
                    {categoryData.map((item, index) => (
                      <Cell key={item.category} fill={chartColors[index % chartColors.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                </PieChart>
              </ResponsiveContainer>
            </Box>
          </SectionCard>
        </Grid>
        <Grid item xs={12} md={6}>
          <SectionCard title="Hedef İlerlemesi">
            <Stack spacing={1.5}>
              <Typography variant="h5">{formatPercent(goalProgress)}</Typography>
              <LinearProgress variant="determinate" value={Math.min(goalProgress, 100)} sx={{ height: 10, borderRadius: 5 }} />
              <Typography color="text.secondary">
                {formatCurrency(totalSaved)} / {formatCurrency(totalTarget)} birikti.
              </Typography>
            </Stack>
          </SectionCard>
        </Grid>
        <Grid item xs={12} md={6}>
          <SectionCard title="Hızlı İşlemler">
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
              <Button startIcon={<AddCircleIcon />} variant="contained" onClick={() => onNavigate('transactions')}>
                İşlem ekle
              </Button>
              <Button startIcon={<AccountBalanceIcon />} variant="outlined" onClick={() => onNavigate('debts')}>
                Borç ekle
              </Button>
              <Button startIcon={<SavingsIcon />} variant="outlined" onClick={() => onNavigate('goals')}>
                Hedef ekle
              </Button>
            </Stack>
          </SectionCard>
        </Grid>
      </Grid>
    </>
  );
}

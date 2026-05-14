import { Box, Grid, Paper, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import PageHeader from '../components/PageHeader';
import SectionCard from '../components/SectionCard';
import { useBudget } from '../context/BudgetContext';
import {
  calculateMonthlySummary,
  getCategoryExpenses,
  getCurrentMonthKey,
  getMonthlyCashFlow,
  getMonthlyProjection,
  getTransactionsForMonth,
} from '../utils/calculations';
import { formatCurrency, formatPercent } from '../utils/formatters';

const chartColors = ['#0f766e', '#7c3aed', '#d97706', '#2563eb', '#dc2626', '#059669'];

export default function Reports() {
  const { transactions, recurringTransactions, debts, goals } = useBudget();
  const currentMonthKey = getCurrentMonthKey();
  const monthlyTransactions = getTransactionsForMonth(transactions, recurringTransactions, currentMonthKey);
  const summary = calculateMonthlySummary(monthlyTransactions);
  const categoryData = getCategoryExpenses(monthlyTransactions);
  const cashFlowData = getMonthlyCashFlow(transactions, recurringTransactions);
  const projectionData = getMonthlyProjection(transactions, debts, goals, recurringTransactions, 12);

  return (
    <>
      <PageHeader title="Raporlar" subtitle="Gelir, gider, borç etkisi ve kategori dağılımlarını analiz et." />
      <Grid container spacing={2.5}>
        <Grid item xs={12} lg={8}>
          <SectionCard title="Aylık Gelir-Gider">
            <Box sx={{ height: 360 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={cashFlowData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" />
                  <YAxis tickFormatter={(value) => `${Number(value) / 1000}K`} />
                  <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                  <Legend />
                  <Bar dataKey="income" name="Gelir" fill="#0f766e" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="expense" name="Gider" fill="#b42318" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </SectionCard>
        </Grid>
        <Grid item xs={12} lg={4}>
          <SectionCard title="Bu Ayın Özeti">
            <Stack spacing={2}>
              <ReportLine label="Gelir" value={formatCurrency(summary.income)} />
              <ReportLine label="Gider" value={formatCurrency(summary.expense)} />
              <ReportLine label="Kalan para" value={formatCurrency(summary.balance)} />
              <ReportLine label="Tasarruf oranı" value={formatPercent(summary.savingsRate)} />
            </Stack>
          </SectionCard>
        </Grid>
        <Grid item xs={12}>
          <SectionCard title="12 Aylık Nakit Akışı Projeksiyonu">
            <Box sx={{ height: 340, mb: 3 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={projectionData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" />
                  <YAxis tickFormatter={(value) => `${Number(value) / 1000}K`} />
                  <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                  <Legend />
                  <Line type="monotone" dataKey="income" name="Gelir" stroke="#0f766e" strokeWidth={3} dot={false} />
                  <Line type="monotone" dataKey="debtPayment" name="Borç taksiti" stroke="#7c3aed" strokeWidth={3} />
                  <Line type="monotone" dataKey="availableMoney" name="Kullanılabilir para" stroke="#2563eb" strokeWidth={3} />
                </LineChart>
              </ResponsiveContainer>
            </Box>
            <TableContainer component={Paper} variant="outlined">
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Ay</TableCell>
                    <TableCell align="right">Gelir</TableCell>
                    <TableCell align="right">Normal gider</TableCell>
                    <TableCell align="right">Borç taksiti</TableCell>
                    <TableCell align="right">Hedef katkısı</TableCell>
                    <TableCell align="right">Kullanılabilir para</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {projectionData.map((month) => (
                    <TableRow key={month.month}>
                      <TableCell>{month.month}</TableCell>
                      <TableCell align="right">{formatCurrency(month.income)}</TableCell>
                      <TableCell align="right">{formatCurrency(month.baseExpense)}</TableCell>
                      <TableCell align="right">{formatCurrency(month.debtPayment)}</TableCell>
                      <TableCell align="right">{formatCurrency(month.goalContribution)}</TableCell>
                      <TableCell align="right">
                        <Typography color={month.availableMoney >= 0 ? 'success.main' : 'error.main'} fontWeight={700}>
                          {formatCurrency(month.availableMoney)}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </SectionCard>
        </Grid>
        <Grid item xs={12} lg={5}>
          <SectionCard title="Kategori Dağılımı">
            <Box sx={{ height: 330 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={categoryData} dataKey="amount" nameKey="category" outerRadius={115} label>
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
        <Grid item xs={12} lg={7}>
          <SectionCard title="Kategori Bazlı Gider Toplamı">
            <Stack spacing={1.5}>
              {categoryData.map((item) => (
                <Stack key={item.category} direction="row" justifyContent="space-between" gap={2}>
                  <Typography>{item.category}</Typography>
                  <Typography fontWeight={700}>{formatCurrency(item.amount)}</Typography>
                </Stack>
              ))}
            </Stack>
          </SectionCard>
        </Grid>
      </Grid>
    </>
  );
}

function ReportLine({ label, value }: { label: string; value: string }) {
  return (
    <Stack direction="row" justifyContent="space-between" gap={2}>
      <Typography color="text.secondary">{label}</Typography>
      <Typography fontWeight={700}>{value}</Typography>
    </Stack>
  );
}

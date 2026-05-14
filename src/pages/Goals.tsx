import AddIcon from '@mui/icons-material/Add';
import CloseIcon from '@mui/icons-material/Close';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import FlagIcon from '@mui/icons-material/Flag';
import SaveIcon from '@mui/icons-material/Save';
import SavingsIcon from '@mui/icons-material/Savings';
import { Button, Grid, IconButton, LinearProgress, Stack, TextField, Tooltip, Typography } from '@mui/material';
import type { FormEvent } from 'react';
import { useState } from 'react';
import PageHeader from '../components/PageHeader';
import SectionCard from '../components/SectionCard';
import SummaryCard from '../components/SummaryCard';
import { useBudget } from '../context/BudgetContext';
import type { Goal } from '../types';
import { getGoalTotals } from '../utils/calculations';
import { formatCurrency, formatPercent } from '../utils/formatters';

const initialForm = {
  name: '',
  targetAmount: '',
  currentAmount: '',
  monthlyContribution: '',
};

type GoalForm = typeof initialForm;

const toForm = (goal: Goal): GoalForm => ({
  name: goal.name,
  targetAmount: String(goal.targetAmount),
  currentAmount: String(goal.currentAmount),
  monthlyContribution: String(goal.monthlyContribution),
});

export default function Goals() {
  const { goals, addGoal, updateGoal, deleteGoal } = useBudget();
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const { totalTarget, totalSaved, monthlyGoalContribution } = getGoalTotals(goals);

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const targetAmount = Number(form.targetAmount);
    const currentAmount = Number(form.currentAmount);
    const monthlyContribution = Number(form.monthlyContribution);
    if (!form.name.trim() || targetAmount <= 0 || currentAmount < 0 || monthlyContribution < 0) {
      return;
    }

    const goalPayload = { name: form.name.trim(), targetAmount, currentAmount, monthlyContribution };
    if (editingId) {
      updateGoal(editingId, goalPayload);
    } else {
      addGoal(goalPayload);
    }

    resetForm();
  };

  const handleEdit = (goal: Goal) => {
    setEditingId(goal.id);
    setForm(toForm(goal));
  };

  return (
    <>
      <PageHeader title="Hedefler" subtitle="Birikim hedeflerini ekle, düzenle veya sil." />
      <Grid container spacing={2.5}>
        <Grid item xs={12} md={4}>
          <SummaryCard title="Hedef toplamı" value={formatCurrency(totalTarget)} helper="Planlanan hedeflerin toplamı" icon={<FlagIcon />} />
        </Grid>
        <Grid item xs={12} md={4}>
          <SummaryCard
            title="Mevcut birikim"
            value={formatCurrency(totalSaved)}
            helper="Hedeflere ayrılmış toplam tutar"
            icon={<SavingsIcon />}
            color="#0f766e"
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <SummaryCard
            title="Aylık katkı"
            value={formatCurrency(monthlyGoalContribution)}
            helper="Hedeflere ayrılan aylık plan"
            icon={<SavingsIcon />}
            color="#2563eb"
          />
        </Grid>
        <Grid item xs={12} lg={4}>
          <SectionCard title={editingId ? 'Hedefi Güncelle' : 'Yeni Hedef'}>
            <Stack component="form" spacing={2} onSubmit={handleSubmit}>
              <TextField label="Hedef adı" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
              <TextField
                label="Hedef tutar"
                type="number"
                inputProps={{ min: 0, step: 100 }}
                value={form.targetAmount}
                onChange={(event) => setForm({ ...form, targetAmount: event.target.value })}
              />
              <TextField
                label="Mevcut tutar"
                type="number"
                inputProps={{ min: 0, step: 100 }}
                value={form.currentAmount}
                onChange={(event) => setForm({ ...form, currentAmount: event.target.value })}
              />
              <TextField
                label="Aylık katkı"
                type="number"
                inputProps={{ min: 0, step: 100 }}
                value={form.monthlyContribution}
                onChange={(event) => setForm({ ...form, monthlyContribution: event.target.value })}
              />
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                <Button startIcon={editingId ? <SaveIcon /> : <AddIcon />} type="submit" variant="contained" size="large" fullWidth>
                  {editingId ? 'Güncelle' : 'Hedef ekle'}
                </Button>
                {editingId ? (
                  <Button startIcon={<CloseIcon />} variant="outlined" size="large" fullWidth onClick={resetForm}>
                    Vazgeç
                  </Button>
                ) : null}
              </Stack>
            </Stack>
          </SectionCard>
        </Grid>
        <Grid item xs={12} lg={8}>
          <SectionCard title="Hedef Listesi">
            <Stack spacing={2}>
              {goals.map((goal) => {
                const progress = goal.targetAmount > 0 ? (goal.currentAmount / goal.targetAmount) * 100 : 0;
                const remainingAmount = Math.max(goal.targetAmount - goal.currentAmount, 0);
                const remainingMonths =
                  goal.monthlyContribution > 0 ? Math.ceil(remainingAmount / goal.monthlyContribution) : undefined;

                return (
                  <Stack
                    key={goal.id}
                    spacing={1.25}
                    sx={{
                      borderBottom: '1px solid #e5e7eb',
                      pb: 2,
                      bgcolor: editingId === goal.id ? 'action.selected' : 'transparent',
                      borderRadius: 1,
                      px: editingId === goal.id ? 1 : 0,
                    }}
                  >
                    <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" gap={1}>
                      <Typography fontWeight={700}>{goal.name}</Typography>
                      <Stack direction="row" alignItems="center" justifyContent={{ xs: 'space-between', sm: 'flex-end' }} gap={1}>
                        <Typography>{formatPercent(progress)}</Typography>
                        <Tooltip title="Düzenle">
                          <IconButton aria-label="Düzenle" onClick={() => handleEdit(goal)} size="small">
                            <EditIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Sil">
                          <IconButton
                            aria-label="Sil"
                            color="error"
                            onClick={() => {
                              deleteGoal(goal.id);
                              if (editingId === goal.id) {
                                resetForm();
                              }
                            }}
                            size="small"
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Stack>
                    </Stack>
                    <Typography color="text.secondary" variant="body2">
                      {formatCurrency(goal.currentAmount)} / {formatCurrency(goal.targetAmount)}
                      {remainingMonths ? `, yaklaşık ${remainingMonths} ay kaldı` : ''}
                    </Typography>
                    <LinearProgress variant="determinate" value={Math.min(progress, 100)} sx={{ height: 8, borderRadius: 4 }} />
                  </Stack>
                );
              })}
            </Stack>
          </SectionCard>
        </Grid>
      </Grid>
    </>
  );
}

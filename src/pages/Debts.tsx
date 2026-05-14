import AddIcon from '@mui/icons-material/Add';
import CloseIcon from '@mui/icons-material/Close';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import SaveIcon from '@mui/icons-material/Save';
import { Button, Grid, IconButton, LinearProgress, Stack, TextField, Tooltip, Typography } from '@mui/material';
import type { FormEvent } from 'react';
import { useState } from 'react';
import PageHeader from '../components/PageHeader';
import SectionCard from '../components/SectionCard';
import SummaryCard from '../components/SummaryCard';
import { useBudget } from '../context/BudgetContext';
import type { Debt } from '../types';
import { getDebtTotals } from '../utils/calculations';
import { formatCurrency } from '../utils/formatters';

const initialForm = {
  name: '',
  totalAmount: '',
  monthlyInstallment: '',
  remainingMonths: '',
};

type DebtForm = typeof initialForm;

const toForm = (debt: Debt): DebtForm => ({
  name: debt.name,
  totalAmount: String(debt.totalAmount),
  monthlyInstallment: String(debt.monthlyInstallment),
  remainingMonths: String(debt.remainingMonths),
});

export default function Debts() {
  const { debts, addDebt, updateDebt, deleteDebt } = useBudget();
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const { totalDebt, monthlyDebtPayment } = getDebtTotals(debts);

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const totalAmount = Number(form.totalAmount);
    const monthlyInstallment = Number(form.monthlyInstallment);
    const remainingMonths = Number(form.remainingMonths);
    if (!form.name.trim() || totalAmount <= 0 || monthlyInstallment <= 0 || remainingMonths <= 0) {
      return;
    }

    const debtPayload = { name: form.name.trim(), totalAmount, monthlyInstallment, remainingMonths };
    if (editingId) {
      updateDebt(editingId, debtPayload);
    } else {
      addDebt(debtPayload);
    }

    resetForm();
  };

  const handleEdit = (debt: Debt) => {
    setEditingId(debt.id);
    setForm(toForm(debt));
  };

  return (
    <>
      <PageHeader title="Borçlar" subtitle="Borçlarını, aylık taksitlerini ve kalan sürelerini ekle, düzenle veya sil." />
      <Grid container spacing={2.5}>
        <Grid item xs={12} md={6} lg={3}>
          <SummaryCard title="Toplam borç" value={formatCurrency(totalDebt)} helper="Tüm borç kayıtlarının toplamı" icon={<AddIcon />} />
        </Grid>
        <Grid item xs={12} md={6} lg={3}>
          <SummaryCard
            title="Aylık taksit"
            value={formatCurrency(monthlyDebtPayment)}
            helper="Bu ay ödenecek toplam taksit"
            icon={<AddIcon />}
            color="#7c3aed"
          />
        </Grid>
        <Grid item xs={12} lg={4}>
          <SectionCard title={editingId ? 'Borcu Güncelle' : 'Yeni Borç'}>
            <Stack component="form" spacing={2} onSubmit={handleSubmit}>
              <TextField label="Borç adı" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
              <TextField
                label="Toplam borç"
                type="number"
                inputProps={{ min: 0, step: 100 }}
                value={form.totalAmount}
                onChange={(event) => setForm({ ...form, totalAmount: event.target.value })}
              />
              <TextField
                label="Aylık taksit"
                type="number"
                inputProps={{ min: 0, step: 100 }}
                value={form.monthlyInstallment}
                onChange={(event) => setForm({ ...form, monthlyInstallment: event.target.value })}
              />
              <TextField
                label="Kalan ay"
                type="number"
                inputProps={{ min: 1, step: 1 }}
                value={form.remainingMonths}
                onChange={(event) => setForm({ ...form, remainingMonths: event.target.value })}
              />
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                <Button startIcon={editingId ? <SaveIcon /> : <AddIcon />} type="submit" variant="contained" size="large" fullWidth>
                  {editingId ? 'Güncelle' : 'Borç ekle'}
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
          <SectionCard title="Borç Listesi">
            <Stack spacing={2}>
              {debts.map((debt) => {
                const expectedTotal = debt.monthlyInstallment * debt.remainingMonths;
                const paidRatio = debt.totalAmount > 0 ? Math.max(0, 100 - (expectedTotal / debt.totalAmount) * 100) : 0;
                return (
                  <Stack
                    key={debt.id}
                    spacing={1.25}
                    sx={{
                      borderBottom: '1px solid #e5e7eb',
                      pb: 2,
                      bgcolor: editingId === debt.id ? 'action.selected' : 'transparent',
                      borderRadius: 1,
                      px: editingId === debt.id ? 1 : 0,
                    }}
                  >
                    <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" gap={1}>
                      <Typography fontWeight={700}>{debt.name}</Typography>
                      <Stack direction="row" alignItems="center" justifyContent={{ xs: 'space-between', sm: 'flex-end' }} gap={1}>
                        <Typography>{formatCurrency(debt.totalAmount)}</Typography>
                        <Tooltip title="Düzenle">
                          <IconButton aria-label="Düzenle" onClick={() => handleEdit(debt)} size="small">
                            <EditIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Sil">
                          <IconButton
                            aria-label="Sil"
                            color="error"
                            onClick={() => {
                              deleteDebt(debt.id);
                              if (editingId === debt.id) {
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
                      {formatCurrency(debt.monthlyInstallment)} aylık taksit, {debt.remainingMonths} ay kaldı
                    </Typography>
                    <LinearProgress variant="determinate" value={Math.min(paidRatio, 100)} sx={{ height: 8, borderRadius: 4 }} />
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

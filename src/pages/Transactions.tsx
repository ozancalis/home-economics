import AddIcon from '@mui/icons-material/Add';
import CloseIcon from '@mui/icons-material/Close';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import SaveIcon from '@mui/icons-material/Save';
import {
  Button,
  Chip,
  FormControlLabel,
  Grid,
  IconButton,
  MenuItem,
  Paper,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import PageHeader from '../components/PageHeader';
import SectionCard from '../components/SectionCard';
import { useBudget } from '../context/BudgetContext';
import type { RecurringTransaction, Transaction, TransactionType } from '../types';
import { formatCurrency } from '../utils/formatters';

const incomeCategories = ['Maaş', 'Ek gelir', 'Yatırım', 'Diğer gelir'];
const expenseCategories = ['Ev', 'Market', 'Ulaşım', 'Fatura', 'Sağlık', 'Eğlence', 'Diğer gider'];

const getToday = () => new Date().toISOString().slice(0, 10);

const initialForm = {
  type: 'expense' as TransactionType,
  title: '',
  category: 'Market',
  amount: '',
  date: getToday(),
  note: '',
  isRecurring: false,
  endDate: '',
};

type TransactionForm = typeof initialForm;
type EditMode = 'single' | 'recurring';

const toTransactionForm = (transaction: Transaction): TransactionForm => ({
  type: transaction.type,
  title: transaction.title,
  category: transaction.category,
  amount: String(transaction.amount),
  date: transaction.date,
  note: transaction.note ?? '',
  isRecurring: false,
  endDate: '',
});

const toRecurringForm = (transaction: RecurringTransaction): TransactionForm => ({
  type: transaction.type,
  title: transaction.title,
  category: transaction.category,
  amount: String(transaction.amount),
  date: transaction.startDate,
  note: transaction.note ?? '',
  isRecurring: true,
  endDate: transaction.endDate ?? '',
});

export default function Transactions() {
  const {
    transactions,
    recurringTransactions,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    addRecurringTransaction,
    updateRecurringTransaction,
    deleteRecurringTransaction,
  } = useBudget();
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editMode, setEditMode] = useState<EditMode | null>(null);
  const [validationError, setValidationError] = useState('');
  const categories = form.type === 'income' ? incomeCategories : expenseCategories;

  const resetForm = (type = form.type) => {
    setForm({ ...initialForm, date: getToday(), type, category: type === 'income' ? 'Maaş' : 'Market' });
    setEditingId(null);
    setEditMode(null);
    setValidationError('');
  };

  const saveTransaction = () => {
    const amount = Number(form.amount);

    if (!form.title.trim()) {
      setValidationError('Başlık alanı zorunlu.');
      return;
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      setValidationError('Tutar 0’dan büyük olmalı.');
      return;
    }
    if (!form.date) {
      setValidationError(form.isRecurring ? 'Başlangıç tarihi zorunlu.' : 'Tarih zorunlu.');
      return;
    }
    if (form.isRecurring && form.endDate && form.endDate < form.date) {
      setValidationError('Bitiş tarihi başlangıç tarihinden önce olamaz.');
      return;
    }

    setValidationError('');

    if (form.isRecurring) {
      const recurringPayload = {
        type: form.type,
        title: form.title.trim(),
        category: form.category,
        amount,
        startDate: form.date,
        endDate: form.endDate || undefined,
        frequency: 'monthly' as const,
        note: form.note.trim() || undefined,
      };

      if (editingId && editMode === 'recurring') {
        updateRecurringTransaction(editingId, recurringPayload);
      } else {
        addRecurringTransaction(recurringPayload);
      }
    } else {
      const transactionPayload = {
        type: form.type,
        title: form.title.trim(),
        category: form.category,
        amount,
        date: form.date,
        note: form.note.trim() || undefined,
      };

      if (editingId && editMode === 'single') {
        updateTransaction(editingId, transactionPayload);
      } else {
        addTransaction(transactionPayload);
      }
    }

    resetForm(form.type);
  };

  const handleTypeChange = (type: TransactionType) => {
    setForm({ ...form, type, category: type === 'income' ? 'Maaş' : 'Market' });
  };

  const handleEditTransaction = (transaction: Transaction) => {
    setEditingId(transaction.id);
    setEditMode('single');
    setValidationError('');
    setForm(toTransactionForm(transaction));
  };

  const handleEditRecurringTransaction = (transaction: RecurringTransaction) => {
    setEditingId(transaction.id);
    setEditMode('recurring');
    setValidationError('');
    setForm(toRecurringForm(transaction));
  };

  const formTitle = editingId ? (form.isRecurring ? 'Tekrarlı İşlemi Güncelle' : 'İşlemi Güncelle') : 'Yeni İşlem';

  return (
    <>
      <PageHeader title="Gelir-Gider İşlemleri" subtitle="Gelir ve gider kayıtlarını tek seferlik ya da her ay tekrarlı şekilde yönet." />
      <Grid container spacing={2.5}>
        <Grid item xs={12} lg={4}>
          <SectionCard title={formTitle}>
            <Stack
              component="form"
              spacing={2}
              noValidate
              onSubmit={(event) => {
                event.preventDefault();
                saveTransaction();
              }}
            >
              <TextField
                select
                label="İşlem türü"
                value={form.type}
                onChange={(event) => handleTypeChange(event.target.value as TransactionType)}
              >
                <MenuItem value="income">Gelir</MenuItem>
                <MenuItem value="expense">Gider</MenuItem>
              </TextField>
              <TextField label="Başlık" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} />
              <TextField
                select
                label="Kategori"
                value={form.category}
                onChange={(event) => setForm({ ...form, category: event.target.value })}
              >
                {categories.map((category) => (
                  <MenuItem key={category} value={category}>
                    {category}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                label="Tutar"
                type="number"
                inputProps={{ min: 0, step: 100 }}
                value={form.amount}
                onChange={(event) => setForm({ ...form, amount: event.target.value })}
              />
              <TextField
                label={form.isRecurring ? 'Başlangıç tarihi' : 'Tarih'}
                type="date"
                InputLabelProps={{ shrink: true }}
                value={form.date}
                onChange={(event) => setForm({ ...form, date: event.target.value })}
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={form.isRecurring}
                    disabled={editMode === 'single' || editMode === 'recurring'}
                    onChange={(event) => setForm({ ...form, isRecurring: event.target.checked })}
                  />
                }
                label="Her ay tekrarla"
              />
              {form.isRecurring ? (
                <TextField
                  label="Bitiş tarihi"
                  type="date"
                  InputLabelProps={{ shrink: true }}
                  helperText="Boş bırakırsan süresiz devam eder."
                  value={form.endDate}
                  onChange={(event) => setForm({ ...form, endDate: event.target.value })}
                />
              ) : null}
              <TextField label="Not" value={form.note} onChange={(event) => setForm({ ...form, note: event.target.value })} />
              {validationError ? (
                <Typography color="error" variant="body2">
                  {validationError}
                </Typography>
              ) : null}
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                <Button
                  startIcon={editingId ? <SaveIcon /> : <AddIcon />}
                  type="button"
                  variant="contained"
                  size="large"
                  fullWidth
                  onClick={saveTransaction}
                >
                  {editingId ? 'Güncelle' : 'İşlem ekle'}
                </Button>
                {editingId ? (
                  <Button startIcon={<CloseIcon />} variant="outlined" size="large" fullWidth onClick={() => resetForm()}>
                    Vazgeç
                  </Button>
                ) : null}
              </Stack>
            </Stack>
          </SectionCard>
        </Grid>
        <Grid item xs={12} lg={8}>
          <Stack spacing={2.5}>
            <SectionCard title="Tek Seferlik İşlemler">
              <TransactionTable
                transactions={transactions}
                editingId={editMode === 'single' ? editingId : null}
                onEdit={handleEditTransaction}
                onDelete={(id) => {
                  deleteTransaction(id);
                  if (editingId === id && editMode === 'single') {
                    resetForm();
                  }
                }}
              />
            </SectionCard>
            <SectionCard title="Tekrarlı İşlemler">
              {recurringTransactions.length > 0 ? (
                <RecurringTransactionTable
                  transactions={recurringTransactions}
                  editingId={editMode === 'recurring' ? editingId : null}
                  onEdit={handleEditRecurringTransaction}
                  onDelete={(id) => {
                    deleteRecurringTransaction(id);
                    if (editingId === id && editMode === 'recurring') {
                      resetForm();
                    }
                  }}
                />
              ) : (
                <Typography color="text.secondary">Henüz tekrarlı işlem yok.</Typography>
              )}
            </SectionCard>
          </Stack>
        </Grid>
      </Grid>
    </>
  );
}

function TransactionTable({
  transactions,
  editingId,
  onEdit,
  onDelete,
}: {
  transactions: Transaction[];
  editingId: string | null;
  onEdit: (transaction: Transaction) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <TableContainer component={Paper} variant="outlined">
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Tarih</TableCell>
            <TableCell>Başlık</TableCell>
            <TableCell>Kategori</TableCell>
            <TableCell>Tür</TableCell>
            <TableCell align="right">Tutar</TableCell>
            <TableCell align="right">İşlemler</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {transactions.map((transaction) => (
            <TableRow key={transaction.id} selected={editingId === transaction.id}>
              <TableCell>{transaction.date}</TableCell>
              <TableCell>{transaction.title}</TableCell>
              <TableCell>{transaction.category}</TableCell>
              <TableCell>
                <TransactionTypeChip type={transaction.type} />
              </TableCell>
              <TableCell align="right">{formatCurrency(transaction.amount)}</TableCell>
              <TableCell align="right">
                <RowActions onEdit={() => onEdit(transaction)} onDelete={() => onDelete(transaction.id)} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

function RecurringTransactionTable({
  transactions,
  editingId,
  onEdit,
  onDelete,
}: {
  transactions: RecurringTransaction[];
  editingId: string | null;
  onEdit: (transaction: RecurringTransaction) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <TableContainer component={Paper} variant="outlined">
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Başlangıç</TableCell>
            <TableCell>Bitiş</TableCell>
            <TableCell>Başlık</TableCell>
            <TableCell>Kategori</TableCell>
            <TableCell>Tür</TableCell>
            <TableCell align="right">Aylık tutar</TableCell>
            <TableCell align="right">İşlemler</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {transactions.map((transaction) => (
            <TableRow key={transaction.id} selected={editingId === transaction.id}>
              <TableCell>{transaction.startDate}</TableCell>
              <TableCell>{transaction.endDate ?? 'Süresiz'}</TableCell>
              <TableCell>{transaction.title}</TableCell>
              <TableCell>{transaction.category}</TableCell>
              <TableCell>
                <TransactionTypeChip type={transaction.type} />
              </TableCell>
              <TableCell align="right">{formatCurrency(transaction.amount)}</TableCell>
              <TableCell align="right">
                <RowActions onEdit={() => onEdit(transaction)} onDelete={() => onDelete(transaction.id)} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

function TransactionTypeChip({ type }: { type: TransactionType }) {
  return <Chip label={type === 'income' ? 'Gelir' : 'Gider'} color={type === 'income' ? 'success' : 'error'} size="small" />;
}

function RowActions({ onEdit, onDelete }: { onEdit: () => void; onDelete: () => void }) {
  return (
    <>
      <Tooltip title="Düzenle">
        <IconButton aria-label="Düzenle" onClick={onEdit} size="small">
          <EditIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      <Tooltip title="Sil">
        <IconButton aria-label="Sil" color="error" onClick={onDelete} size="small">
          <DeleteIcon fontSize="small" />
        </IconButton>
      </Tooltip>
    </>
  );
}

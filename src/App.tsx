import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import AnalyticsIcon from '@mui/icons-material/Analytics';
import FlagIcon from '@mui/icons-material/Flag';
import HomeIcon from '@mui/icons-material/Home';
import HomeWorkIcon from '@mui/icons-material/HomeWork';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import SavingsIcon from '@mui/icons-material/Savings';
import {
  Alert,
  AppBar,
  Box,
  Container,
  CssBaseline,
  Drawer,
  LinearProgress,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  ThemeProvider,
  Toolbar,
  Typography,
  createTheme,
  useMediaQuery,
} from '@mui/material';
import { useMemo, useState } from 'react';
import { useBudget } from './context/BudgetContext';
import Dashboard from './pages/Dashboard';
import Debts from './pages/Debts';
import Goals from './pages/Goals';
import Reports from './pages/Reports';
import Transactions from './pages/Transactions';

type PageKey = 'dashboard' | 'transactions' | 'debts' | 'goals' | 'reports';

const drawerWidth = 248;

const pages: Array<{ key: PageKey; label: string; icon: React.ReactNode }> = [
  { key: 'dashboard', label: 'Dashboard', icon: <HomeIcon /> },
  { key: 'transactions', label: 'Gelir-Gider İşlemleri', icon: <ReceiptLongIcon /> },
  { key: 'debts', label: 'Borçlar', icon: <AccountBalanceWalletIcon /> },
  { key: 'goals', label: 'Hedefler', icon: <FlagIcon /> },
  { key: 'reports', label: 'Raporlar', icon: <AnalyticsIcon /> },
];

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#0f766e' },
    secondary: { main: '#7c3aed' },
    background: { default: '#f6f7f9', paper: '#ffffff' },
    success: { main: '#16803c' },
    warning: { main: '#b45309' },
    error: { main: '#b42318' },
  },
  typography: {
    fontFamily: 'Inter, Arial, sans-serif',
    h4: { fontWeight: 700 },
    h5: { fontWeight: 700 },
    h6: { fontWeight: 700 },
  },
  shape: { borderRadius: 8 },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          border: '1px solid #e5e7eb',
          boxShadow: '0 10px 30px rgba(15, 23, 42, 0.06)',
        },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { textTransform: 'none', fontWeight: 700 } },
    },
  },
});

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageKey>('dashboard');
  const { error, isLoading } = useBudget();
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));

  const pageContent = useMemo(() => {
    switch (currentPage) {
      case 'transactions':
        return <Transactions />;
      case 'debts':
        return <Debts />;
      case 'goals':
        return <Goals />;
      case 'reports':
        return <Reports />;
      default:
        return <Dashboard onNavigate={setCurrentPage} />;
    }
  }, [currentPage]);

  const navigation = (
    <Box sx={{ height: '100%', px: 2, py: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 1, mb: 3 }}>
        <HomeWorkIcon color="primary" fontSize="large" />
        <Box>
          <Typography variant="h6">Ev Ekonomisi</Typography>
          <Typography color="text.secondary" variant="body2">
            Bütçe takip MVP
          </Typography>
        </Box>
      </Box>
      <List disablePadding>
        {pages.map((page) => (
          <ListItemButton
            key={page.key}
            selected={currentPage === page.key}
            onClick={() => setCurrentPage(page.key)}
            sx={{ borderRadius: 2, mb: 0.75 }}
          >
            <ListItemIcon sx={{ minWidth: 42 }}>{page.icon}</ListItemIcon>
            <ListItemText primary={page.label} />
          </ListItemButton>
        ))}
      </List>
    </Box>
  );

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
        {isDesktop ? (
          <Drawer
            variant="permanent"
            PaperProps={{ sx: { width: drawerWidth, borderRight: '1px solid #e5e7eb' } }}
          >
            {navigation}
          </Drawer>
        ) : (
          <AppBar position="sticky" color="inherit" elevation={0} sx={{ borderBottom: '1px solid #e5e7eb' }}>
            <Toolbar sx={{ overflowX: 'auto', gap: 1 }}>
              {pages.map((page) => (
                <ListItemButton
                  key={page.key}
                  selected={currentPage === page.key}
                  onClick={() => setCurrentPage(page.key)}
                  sx={{ minWidth: 'max-content', borderRadius: 2 }}
                >
                  <ListItemIcon sx={{ minWidth: 34 }}>{page.icon}</ListItemIcon>
                  <ListItemText primary={page.label} />
                </ListItemButton>
              ))}
            </Toolbar>
          </AppBar>
        )}
        <Box component="main" sx={{ ml: { md: `${drawerWidth}px` }, py: { xs: 2, md: 4 } }}>
          <Container maxWidth="xl">
            {isLoading ? <LinearProgress sx={{ mb: 2 }} /> : null}
            {error ? (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            ) : null}
            {pageContent}
          </Container>
        </Box>
      </Box>
    </ThemeProvider>
  );
}

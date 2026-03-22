import { useState, useCallback, useRef } from 'react';
import { ThemeProvider, createTheme, CssBaseline, Box } from '@mui/material';
import { RoleProvider } from './context/RoleContext';
import { SnackbarProvider } from './context/SnackbarContext';
import AppHeader from './components/layout/AppHeader';
import TabLayout from './components/layout/TabLayout';

/**
 * MUI Theme
 * Clean light theme with a professional blue primary palette.
 */
const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#2563eb',
      dark: '#1d4ed8',
      light: '#3b82f6',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#7c3aed',
    },
    background: {
      default: '#f8fafc',
      paper:   '#ffffff',
    },
    divider: 'rgba(15, 23, 42, 0.08)',
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica Neue", Arial, sans-serif',
    h6: { fontWeight: 700 },
  },
  shape: {
    borderRadius: 10,
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: { boxShadow: 'none' },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: { backgroundImage: 'none' },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 6 },
      },
    },
  },
});

const HEADER_HEIGHT = 64;

export default function App() {
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [backgroundLoading, setBackgroundLoading] = useState(false);

  // Ref to the active tab's refetch – set by TabLayout via callback
  const manualRefetchRef = useRef(null);

  const handleToggleAutoRefresh = useCallback(() => {
    setAutoRefresh(prev => !prev);
  }, []);

  const handleManualRefresh = useCallback(() => {
    manualRefetchRef.current?.();
  }, []);

  // TabLayout calls this to register the active tab's refetch function
  const handleRefetchRegister = useCallback((refetchFn) => {
    manualRefetchRef.current = refetchFn;
  }, []);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <RoleProvider>
        <SnackbarProvider>
          {/* Fixed App Header */}
          <AppHeader
            autoRefresh={autoRefresh}
            onToggleAutoRefresh={handleToggleAutoRefresh}
            onManualRefresh={handleManualRefresh}
            backgroundLoading={backgroundLoading}
          />

          {/* Main Content – offset by header height */}
          <Box
            component="main"
            sx={{
              mt: `${HEADER_HEIGHT}px`,
              minHeight: `calc(100vh - ${HEADER_HEIGHT}px)`,
              backgroundColor: 'background.default',
            }}
          >
            <TabLayout
              autoRefresh={autoRefresh}
              onBackgroundLoadingChange={setBackgroundLoading}
              onRefetchRegister={handleRefetchRegister}
            />
          </Box>
        </SnackbarProvider>
      </RoleProvider>
    </ThemeProvider>
  );
}

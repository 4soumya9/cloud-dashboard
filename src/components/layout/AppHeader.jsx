import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  FormControlLabel,
  Switch,
  IconButton,
  Tooltip,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  CircularProgress,
  Chip,
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import CloudIcon from '@mui/icons-material/Cloud';
import { useRole } from '../../context/RoleContext';

/**
 * AppHeader
 * Top application bar containing:
 * - App logo + title
 * - Background loading indicator
 * - Role selector dropdown
 * - Auto-refresh toggle switch
 * - Manual refresh button
 */
export default function AppHeader({
  autoRefresh,
  onToggleAutoRefresh,
  onManualRefresh,
  backgroundLoading = false,
}) {
  const { currentRole, setCurrentRole } = useRole();

  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
        borderBottom: '1px solid rgba(148,163,184,0.12)',
        zIndex: theme => theme.zIndex.drawer + 10,
      }}
    >
      <Toolbar sx={{ minHeight: 64, px: { xs: 2, sm: 3 } }}>
        {/* Logo + Title */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
          <CloudIcon sx={{ color: '#38bdf8', fontSize: 28 }} />
          <Typography
            variant="h6"
            fontWeight={700}
            sx={{
              color: '#f8fafc',
              letterSpacing: '-0.02em',
              fontSize: '1.1rem',
            }}
          >
            Cloud Monitor
          </Typography>
          <Chip
            label="LIVE"
            size="small"
            sx={{
              ml: 0.5,
              backgroundColor: '#16a34a20',
              color: '#4ade80',
              border: '1px solid #4ade8040',
              fontSize: '0.6rem',
              height: 18,
              fontWeight: 700,
              letterSpacing: '0.08em',
            }}
          />
        </Box>

        {/* Spacer */}
        <Box sx={{ flexGrow: 1 }} />

        {/* Background Loading Indicator */}
        {backgroundLoading && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mr: 2 }}>
            <CircularProgress size={14} sx={{ color: '#38bdf8' }} />
            <Typography variant="caption" sx={{ color: '#94a3b8', fontSize: '0.72rem' }}>
              Updating…
            </Typography>
          </Box>
        )}

        {/* Role Selector */}
        <FormControl size="small" sx={{ minWidth: 130, mr: 2 }}>
          <InputLabel
            sx={{
              color: '#94a3b8',
              fontSize: '0.8rem',
              '&.Mui-focused': { color: '#38bdf8' },
            }}
          >
            Role
          </InputLabel>
          <Select
            value={currentRole}
            label="Role"
            onChange={e => setCurrentRole(e.target.value)}
            sx={{
              color: '#f1f5f9',
              fontSize: '0.85rem',
              '.MuiOutlinedInput-notchedOutline': {
                borderColor: 'rgba(148,163,184,0.25)',
              },
              '&:hover .MuiOutlinedInput-notchedOutline': {
                borderColor: 'rgba(148,163,184,0.6)',
              },
              '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                borderColor: '#38bdf8',
              },
              '.MuiSvgIcon-root': { color: '#94a3b8' },
            }}
          >
            <MenuItem value="Admin">Admin</MenuItem>
            <MenuItem value="Operator">Operator</MenuItem>
            <MenuItem value="Viewer">Viewer</MenuItem>
          </Select>
        </FormControl>

        {/* Auto-refresh toggle */}
        <FormControlLabel
          control={
            <Switch
              checked={autoRefresh}
              onChange={onToggleAutoRefresh}
              size="small"
              sx={{
                '& .MuiSwitch-switchBase.Mui-checked': { color: '#38bdf8' },
                '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                  backgroundColor: '#38bdf8',
                },
              }}
            />
          }
          label={
            <Typography variant="caption" sx={{ color: '#94a3b8', fontSize: '0.78rem' }}>
              Auto-refresh&nbsp;
              <strong style={{ color: autoRefresh ? '#4ade80' : '#f87171' }}>
                {autoRefresh ? 'ON' : 'OFF'}
              </strong>
            </Typography>
          }
          sx={{ mr: 1, ml: 0 }}
        />

        {/* Manual Refresh Button */}
        <Tooltip title="Refresh now">
          <IconButton
            onClick={onManualRefresh}
            size="small"
            sx={{
              color: '#94a3b8',
              '&:hover': { color: '#38bdf8', backgroundColor: 'rgba(56,189,248,0.08)' },
              transition: 'all 0.2s',
            }}
          >
            <RefreshIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Toolbar>
    </AppBar>
  );
}

import { Chip } from '@mui/material';
import { STATUS_COLORS } from '../../config/dashboardConfig';

/**
 * StatusBadge
 * Consistent colored chip used across both Services and Incidents.
 * Maps status strings to color tokens from dashboardConfig.
 */
export default function StatusBadge({ status, size = 'small' }) {
  const colors = STATUS_COLORS[status] ?? { bg: '#e0e0e0', color: '#424242' };

  return (
    <Chip
      label={status}
      size={size}
      sx={{
        backgroundColor: colors.bg,
        color: colors.color,
        fontWeight: 600,
        fontSize: size === 'small' ? '0.72rem' : '0.8rem',
        border: `1px solid ${colors.color}30`,
        letterSpacing: '0.02em',
      }}
    />
  );
}

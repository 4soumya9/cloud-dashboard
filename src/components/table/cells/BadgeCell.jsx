import { Chip } from '@mui/material';
import { SEVERITY_COLORS } from '../../../config/dashboardConfig';

/**
 * BadgeCell
 * Renders severity as a colored badge chip.
 * Colors come from SEVERITY_COLORS in dashboardConfig.
 */
export default function BadgeCell({ value }) {
  const colors = SEVERITY_COLORS[value] ?? { bg: '#e0e0e0', color: '#424242', borderColor: '#9e9e9e' };

  return (
    <Chip
      label={value ?? '—'}
      size="small"
      sx={{
        backgroundColor: colors.bg,
        color: colors.color,
        border: `1px solid ${colors.borderColor}`,
        fontWeight: 700,
        fontSize: '0.7rem',
        letterSpacing: '0.02em',
        height: 22,
      }}
    />
  );
}

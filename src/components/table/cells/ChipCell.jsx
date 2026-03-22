import { Chip } from '@mui/material';

/**
 * ChipCell
 * Renders the service name as a styled MUI Chip.
 */
export default function ChipCell({ value }) {
  return (
    <Chip
      label={value ?? '—'}
      size="small"
      variant="outlined"
      sx={{
        fontSize: '0.72rem',
        fontWeight: 500,
        borderRadius: 1.5,
        maxWidth: 150,
        color: 'text.secondary',
        borderColor: 'divider',
      }}
    />
  );
}

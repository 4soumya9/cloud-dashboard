import { Typography } from '@mui/material';

/**
 * LinkCell
 * Renders a clickable link that opens the incident side panel.
 * onClick is injected by IncidentTable.
 */
export default function LinkCell({ value, onClick }) {
  return (
    <Typography
      variant="body2"
      component="button"
      onClick={onClick}
      sx={{
        color: 'primary.main',
        fontWeight: 600,
        fontSize: '0.83rem',
        cursor: 'pointer',
        background: 'none',
        border: 'none',
        padding: 0,
        textAlign: 'left',
        textDecoration: 'none',
        transition: 'color 0.15s',
        '&:hover': {
          color: 'primary.dark',
          textDecoration: 'underline',
        },
      }}
    >
      {value}
    </Typography>
  );
}

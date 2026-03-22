import { Typography } from '@mui/material';

/** Renders plain text value in the incident table. */
export default function TextCell({ value }) {
  return (
    <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.83rem' }}>
      {value ?? '—'}
    </Typography>
  );
}

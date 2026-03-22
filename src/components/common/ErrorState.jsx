import { Box, Typography, Button } from '@mui/material';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';

/**
 * ErrorState
 * Full-width error display with retry button.
 * Shown when a query fails.
 */
export default function ErrorState({ message = 'Something went wrong.', onRetry }) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
        py: 8,
        px: 4,
      }}
    >
      <ErrorOutlineIcon sx={{ fontSize: 56, color: 'error.main', opacity: 0.8 }} />
      <Typography variant="h6" fontWeight={600} color="text.secondary">
        Failed to load data
      </Typography>
      <Typography variant="body2" color="text.disabled" textAlign="center" maxWidth={360}>
        {message}
      </Typography>
      {onRetry && (
        <Button
          variant="contained"
          color="error"
          size="small"
          onClick={onRetry}
          sx={{ mt: 1, borderRadius: 2, textTransform: 'none', fontWeight: 600 }}
        >
          Try Again
        </Button>
      )}
    </Box>
  );
}

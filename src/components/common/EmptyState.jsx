import { Box, Typography } from '@mui/material';
import InboxIcon from '@mui/icons-material/Inbox';
import FilterListOffIcon from '@mui/icons-material/FilterListOff';

/**
 * EmptyState
 * Shown when a list has zero results (either zero items or filtered empty).
 */
export default function EmptyState({ filtered = false }) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 1.5,
        py: 8,
        px: 4,
      }}
    >
      {filtered ? (
        <FilterListOffIcon sx={{ fontSize: 52, color: 'text.disabled', opacity: 0.6 }} />
      ) : (
        <InboxIcon sx={{ fontSize: 52, color: 'text.disabled', opacity: 0.6 }} />
      )}
      <Typography variant="h6" fontWeight={600} color="text.secondary">
        {filtered ? 'No matching incidents' : 'No incidents yet'}
      </Typography>
      <Typography variant="body2" color="text.disabled" textAlign="center">
        {filtered
          ? 'Try adjusting or clearing your filters.'
          : 'All services are running smoothly!'}
      </Typography>
    </Box>
  );
}

import { Box, Typography, Button, IconButton } from '@mui/material';
import NavigateBeforeIcon from '@mui/icons-material/NavigateBefore';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';

const PAGE_SIZE = 10;

/**
 * PaginationBar
 * Shows page info and prev/next navigation.
 * Disables buttons at boundaries.
 *
 * @param {number}   page      - current 1-based page number
 * @param {number}   total     - total item count
 * @param {Function} onPrev    - go to previous page
 * @param {Function} onNext    - go to next page
 */
export default function PaginationBar({ page, total, onPrev, onNext }) {
  const totalPages = Math.ceil(total / PAGE_SIZE);
  const from = Math.min((page - 1) * PAGE_SIZE + 1, total);
  const to   = Math.min(page * PAGE_SIZE, total);

  const isFirstPage = page <= 1;
  const isLastPage  = page >= totalPages;

  if (total === 0) return null;

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        mt: 1.5,
        px: 0.5,
      }}
    >
      <Typography variant="caption" color="text.secondary">
        Showing{' '}
        <strong>{from}–{to}</strong> of{' '}
        <strong>{total}</strong>{' '}
        {total === 1 ? 'incident' : 'incidents'}
      </Typography>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        <Typography variant="caption" color="text.secondary" sx={{ mr: 1 }}>
          Page {page} of {totalPages}
        </Typography>
        <IconButton
          size="small"
          onClick={onPrev}
          disabled={isFirstPage}
          sx={{ '&:not(:disabled)': { color: 'primary.main' } }}
        >
          <NavigateBeforeIcon fontSize="small" />
        </IconButton>
        <IconButton
          size="small"
          onClick={onNext}
          disabled={isLastPage}
          sx={{ '&:not(:disabled)': { color: 'primary.main' } }}
        >
          <NavigateNextIcon fontSize="small" />
        </IconButton>
      </Box>
    </Box>
  );
}

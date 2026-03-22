import { Typography, Tooltip } from '@mui/material';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

/**
 * RelativeTimeCell
 * Renders an ISO timestamp as "X minutes ago" using dayjs.
 * Shows absolute time in tooltip on hover.
 */
export default function RelativeTimeCell({ value }) {
  if (!value) return <Typography variant="body2" color="text.disabled">—</Typography>;

  const relative = dayjs(value).fromNow();
  const absolute = dayjs(value).format('MMM D, YYYY h:mm A');

  return (
    <Tooltip title={absolute} arrow placement="top">
      <Typography
        variant="body2"
        sx={{ color: 'text.secondary', fontSize: '0.82rem', cursor: 'default' }}
      >
        {relative}
      </Typography>
    </Tooltip>
  );
}

import {
  Card,
  CardContent,
  Box,
  Typography,
  LinearProgress,
  Chip,
  Tooltip,
} from '@mui/material';
import StatusBadge from '../common/StatusBadge';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

/**
 * ServiceCard
 * Displays a single cloud service's health information.
 * Fields driven by dashboardConfig.serviceCardFields.
 */
export default function ServiceCard({ service }) {
  const { name, status, uptime, lastChecked, openIncidentCount } = service;

  const uptimeColor =
    uptime >= 99.5 ? '#4ade80' : uptime >= 97 ? '#fb923c' : '#f87171';

  const statusGlow = {
    Healthy:  '0 0 0 3px rgba(74,222,128,0.15)',
    Degraded: '0 0 0 3px rgba(251,146,60,0.15)',
    Down:     '0 0 0 3px rgba(248,113,113,0.15)',
  };

  return (
    <Card
      elevation={0}
      sx={{
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 2.5,
        transition: 'all 0.25s ease',
        '&:hover': {
          boxShadow: statusGlow[status] ?? 'none',
          transform: 'translateY(-2px)',
          borderColor: status === 'Healthy' ? '#4ade8050' : status === 'Degraded' ? '#fb923c50' : '#f8717150',
        },
      }}
    >
      <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
        {/* Header Row */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5 }}>
          <Typography
            variant="subtitle1"
            fontWeight={700}
            sx={{ color: 'text.primary', lineHeight: 1.3, flexShrink: 0, mr: 1 }}
          >
            {name}
          </Typography>
          <StatusBadge status={status} />
        </Box>

        {/* Uptime Progress */}
        <Box sx={{ mb: 1.5 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.4 }}>
            <Typography variant="caption" color="text.secondary" fontWeight={500}>
              Uptime
            </Typography>
            <Typography
              variant="caption"
              fontWeight={700}
              sx={{ color: uptimeColor }}
            >
              {uptime.toFixed(2)}%
            </Typography>
          </Box>
          <LinearProgress
            variant="determinate"
            value={uptime}
            sx={{
              height: 5,
              borderRadius: 10,
              backgroundColor: 'action.hover',
              '& .MuiLinearProgress-bar': {
                backgroundColor: uptimeColor,
                borderRadius: 10,
              },
            }}
          />
        </Box>

        {/* Metadata Row */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Tooltip title={new Date(lastChecked).toLocaleString()} arrow>
            <Typography variant="caption" color="text.disabled" sx={{ cursor: 'default' }}>
              Checked {dayjs(lastChecked).fromNow()}
            </Typography>
          </Tooltip>

          {openIncidentCount > 0 ? (
            <Chip
              label={`${openIncidentCount} incident${openIncidentCount > 1 ? 's' : ''}`}
              size="small"
              sx={{
                backgroundColor: '#fce4ec',
                color: '#c2185b',
                fontWeight: 600,
                fontSize: '0.68rem',
                height: 20,
                border: '1px solid #c2185b30',
              }}
            />
          ) : (
            <Chip
              label="No incidents"
              size="small"
              sx={{
                backgroundColor: '#e8f5e9',
                color: '#2e7d32',
                fontWeight: 600,
                fontSize: '0.68rem',
                height: 20,
              }}
            />
          )}
        </Box>
      </CardContent>
    </Card>
  );
}

import { Card, CardContent, Box, Skeleton } from '@mui/material';

/**
 * ServiceCardSkeleton
 * Loading placeholder that mirrors the ServiceCard layout.
 * Used during initial data fetch to prevent layout shifts.
 */
export default function ServiceCardSkeleton() {
  return (
    <Card
      elevation={0}
      sx={{
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 2.5,
      }}
    >
      <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
        {/* Header Row Skeleton */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>
          <Skeleton variant="text" width="55%" height={24} />
          <Skeleton variant="rounded" width={72} height={22} sx={{ borderRadius: 10 }} />
        </Box>

        {/* Uptime Label Skeleton */}
        <Box sx={{ mb: 0.4, display: 'flex', justifyContent: 'space-between' }}>
          <Skeleton variant="text" width={42} height={16} />
          <Skeleton variant="text" width={48} height={16} />
        </Box>

        {/* Uptime Bar Skeleton */}
        <Skeleton variant="rounded" width="100%" height={5} sx={{ mb: 1.5, borderRadius: 10 }} />

        {/* Footer Row Skeleton */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Skeleton variant="text" width="40%" height={16} />
          <Skeleton variant="rounded" width={72} height={20} sx={{ borderRadius: 10 }} />
        </Box>
      </CardContent>
    </Card>
  );
}

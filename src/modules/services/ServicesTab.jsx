import { useCallback, useEffect } from 'react';
import { Box, Typography, Grid, Alert } from '@mui/material';
import { queryServices } from '../../api/mockGraphQL';
import { useGraphQL } from '../../hooks/useGraphQL';
import { useAutoRefresh } from '../../hooks/useAutoRefresh';
import ServiceCard from '../../components/cards/ServiceCard';
import ServiceCardSkeleton from '../../components/cards/ServiceCardSkeleton';
import ErrorState from '../../components/common/ErrorState';

/**
 * ServicesTab
 * Displays the health overview grid of all cloud services.
 * - Shows skeleton cards during initial load (no layout shift)
 * - Polling via useAutoRefresh when autoRefresh is enabled
 */
export default function ServicesTab({
  autoRefresh,
  onBackgroundLoadingChange,
  onRegisterRefetch,
}) {
  const { data, loading, backgroundLoading, error, refetch } = useGraphQL(queryServices, {});

  // Notify parent header about background loading state
  useEffect(() => {
    onBackgroundLoadingChange?.(backgroundLoading);
  }, [backgroundLoading, onBackgroundLoadingChange]);

  // Register this tab's refetch with the parent so the header button works
  useEffect(() => {
    onRegisterRefetch?.(refetch);
    return () => onRegisterRefetch?.(null);
  }, [refetch, onRegisterRefetch]);

  // Auto-refresh polling
  useAutoRefresh(refetch, autoRefresh);

  const services = data?.services ?? [];

  if (error && !data) {
    return <ErrorState message={error} onRetry={refetch} />;
  }

  return (
    <Box>
      {/* Section Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2.5 }}>
        <Box>
          <Typography variant="h6" fontWeight={700} sx={{ lineHeight: 1.2 }}>
            Service Health Overview
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.3 }}>
            {loading ? 'Loading services…' : `${services.length} services monitored`}
          </Typography>
        </Box>

        {/* Status Legend */}
        {!loading && (
          <Box sx={{ display: 'flex', gap: 2 }}>
            {[
              { label: 'Healthy',  color: '#2e7d32', bg: '#e8f5e9' },
              { label: 'Degraded', color: '#f57f17', bg: '#fff8e1' },
              { label: 'Down',     color: '#c2185b', bg: '#fce4ec' },
            ].map(({ label, color, bg }) => {
              const count = services.filter(s => s.status === label).length;
              return (
                <Box
                  key={label}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.6,
                    px: 1.2,
                    py: 0.4,
                    borderRadius: 1.5,
                    backgroundColor: bg,
                    border: `1px solid ${color}30`,
                  }}
                >
                  <Box
                    sx={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      backgroundColor: color,
                    }}
                  />
                  <Typography variant="caption" fontWeight={600} sx={{ color }}>
                    {count} {label}
                  </Typography>
                </Box>
              );
            })}
          </Box>
        )}
      </Box>

      {/* Background-refetch error banner */}
      {error && data && (
        <Alert
          severity="warning"
          variant="outlined"
          sx={{ mb: 2.5, borderRadius: 2, fontSize: '0.82rem' }}
        >
          Could not refresh services — showing last known results. {error}
        </Alert>
      )}

      {/* Service Cards Grid */}
      <Grid container spacing={2.5}>
        {loading
          ? Array.from({ length: 6 }).map((_, i) => (
              <Grid item xs={12} sm={6} md={4} key={`skel-${i}`}>
                <ServiceCardSkeleton />
              </Grid>
            ))
          : services.map(service => (
              <Grid item xs={12} sm={6} md={4} key={service.id}>
                <ServiceCard service={service} />
              </Grid>
            ))}
      </Grid>
    </Box>
  );
}

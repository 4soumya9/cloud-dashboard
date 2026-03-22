import { useState, useCallback, useEffect, useMemo } from 'react';
import { Box, Typography, Alert } from '@mui/material';
import { queryIncidents }  from '../../api/mockGraphQL';
import { MOCK_SERVICES }   from '../../api/mockData';
import { useGraphQL }      from '../../hooks/useGraphQL';
import { useAutoRefresh }  from '../../hooks/useAutoRefresh';
import FilterSection       from '../../components/filters/FilterSection';
import IncidentTable       from '../../components/table/IncidentTable';
import PaginationBar       from './PaginationBar';
import IncidentSidePanel   from './IncidentSidePanel';
import ErrorState          from '../../components/common/ErrorState';
import EmptyState          from '../../components/common/EmptyState';

const EMPTY_FILTERS = { severity: [], status: [], service: '' };
const PAGE_SIZE = 10;

/**
 * IncidentsTab
 * Orchestrates the full incidents view:
 * - filter state
 * - pagination state
 * - data fetching via useGraphQL
 * - auto-refresh polling
 * - side panel open/close
 * - optimistic updates for actions
 */
export default function IncidentsTab({ autoRefresh, onBackgroundLoadingChange, onRegisterRefetch }) {
  // ── Filter & Pagination State ──────────────────────────────────────────────
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [page,    setPage]    = useState(1);

  // ── Side Panel State ───────────────────────────────────────────────────────
  const [selectedIncident, setSelectedIncident] = useState(null);

  // ── Local incidents cache (allows optimistic updates without full refetch) ─
  const [optimisticOverrides, setOptimisticOverrides] = useState({});

  // ── Build stable query variables ───────────────────────────────────────────
  const queryVars = useMemo(
    () => ({ ...filters, page, pageSize: PAGE_SIZE }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [filters.severity.join(','), filters.status.join(','), filters.service, page]
  );

  // ── Data Fetching ──────────────────────────────────────────────────────────
  const { data, loading, backgroundLoading, error, refetch } = useGraphQL(
    queryIncidents,
    queryVars
  );

  useEffect(() => {
    onBackgroundLoadingChange?.(backgroundLoading);
  }, [backgroundLoading, onBackgroundLoadingChange]);

  // Register this tab's refetch with the parent so the header button works
  useEffect(() => {
    onRegisterRefetch?.(refetch);
    return () => onRegisterRefetch?.(null);
  }, [refetch, onRegisterRefetch]);

  // Auto-refresh polling – only when this tab is mounted
  useAutoRefresh(refetch, autoRefresh);

  // ── Prune stale overrides when server data refreshes ──────────────────────
  // When the server confirms a status change (next auto-refresh or manual
  // refetch resolves), drop any override whose `status` already matches the
  // fresh server value so stale overrides never shadow confirmed server data.
  useEffect(() => {
    if (!data?.incidents) return;
    setOptimisticOverrides(prev => {
      const stalIds = data.incidents
        .filter(inc => prev[inc.id] && prev[inc.id].status === inc.status)
        .map(inc => inc.id);
      if (stalIds.length === 0) return prev; // nothing to prune, bail early
      const next = { ...prev };
      stalIds.forEach(id => delete next[id]);
      return next;
    });
  }, [data]);

  // ── Merge server data with optimistic overrides ────────────────────────────
  const incidents = useMemo(() => {
    if (!data?.incidents) return [];
    return data.incidents.map(inc =>
      optimisticOverrides[inc.id] ? { ...inc, ...optimisticOverrides[inc.id] } : inc
    );
  }, [data, optimisticOverrides]);

  const total = data?.total ?? 0;

  // ── Filter Handlers ────────────────────────────────────────────────────────
  const handleFilterChange = useCallback((filterId, newValue) => {
    setFilters(prev => ({ ...prev, [filterId]: newValue }));
    setPage(1); // reset to page 1 on filter change
  }, []);

  const handleClearAll = useCallback(() => {
    setFilters(EMPTY_FILTERS);
    setPage(1);
  }, []);

  // ── Pagination ─────────────────────────────────────────────────────────────
  const handlePrev = useCallback(() => setPage(p => Math.max(1, p - 1)), []);
  const handleNext = useCallback(() => setPage(p => p + 1), []);

  // ── Side Panel ─────────────────────────────────────────────────────────────
  const handleRowClick = useCallback((incident) => {
    setSelectedIncident(incident);
  }, []);

  const handlePanelClose = useCallback(() => setSelectedIncident(null), []);

  /**
   * Optimistic update from the SIDE PANEL:
   * - Updates overrides so the table row reflects the new state
   * - Also keeps the open side panel in sync via setSelectedIncident
   */
  const handleIncidentUpdate = useCallback((updatedIncident) => {
    setOptimisticOverrides(prev => ({
      ...prev,
      [updatedIncident.id]: updatedIncident,
    }));
    setSelectedIncident(updatedIncident); // keep open panel fresh
  }, []);

  /**
   * Optimistic update from an INLINE TABLE ACTION button:
   * - Updates overrides so the row reflects the new state immediately
   * - Does NOT touch selectedIncident → side panel stays closed
   */
  const handleTableAction = useCallback((updatedIncident) => {
    setOptimisticOverrides(prev => ({
      ...prev,
      [updatedIncident.id]: updatedIncident,
    }));
  }, []);

  // ── Derive selected incident from overrides (always fresh) ─────────────────
  const panelIncident = selectedIncident
    ? { ...selectedIncident, ...(optimisticOverrides[selectedIncident.id] ?? {}) }
    : null;

  // ── Service list for filter dropdown ──────────────────────────────────────
  const serviceOptions = useMemo(
    () => MOCK_SERVICES.map(s => s.name),
    []
  );

  const hasActiveFilters =
    filters.severity.length > 0 || filters.status.length > 0 || filters.service !== '';

  return (
    <Box>
      {/* Section Header */}
      <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', mb: 2 }}>
        <Box>
          <Typography variant="h6" fontWeight={700} sx={{ lineHeight: 1.2 }}>
            Incident Management
          </Typography>
          {!loading && (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.3 }}>
              {total} {total === 1 ? 'incident' : 'incidents'}{hasActiveFilters ? ' matched' : ' total'}
            </Typography>
          )}
        </Box>
      </Box>

      {/* Filters */}
      <FilterSection
        filters={filters}
        onFilterChange={handleFilterChange}
        onClearAll={handleClearAll}
        serviceOptions={serviceOptions}
      />

      {/* Background-refetch error banner – keeps existing rows visible */}
      {error && data && (
        <Alert
          severity="warning"
          variant="outlined"
          sx={{ mb: 2, borderRadius: 2, fontSize: '0.82rem' }}
        >
          Could not refresh data — showing last known results. {error}
        </Alert>
      )}

      {/* Full-page error – only when no data exists yet */}
      {error && !data && (
        <ErrorState message={error} onRetry={refetch} />
      )}

      {/* Table */}
      {(!error || data) && (
        <>
          <IncidentTable
            incidents={incidents}
            loading={loading}
            onRowClick={handleRowClick}
            selectedId={selectedIncident?.id}
            onActionUpdate={handleTableAction}
          />

          {/* Empty State */}
          {!loading && incidents.length === 0 && (
            <EmptyState filtered={hasActiveFilters} />
          )}

          {/* Pagination */}
          <PaginationBar
            page={page}
            total={total}
            onPrev={handlePrev}
            onNext={handleNext}
          />
        </>
      )}

      {/* Side Panel */}
      <IncidentSidePanel
        incident={panelIncident}
        onClose={handlePanelClose}
        onIncidentUpdate={handleIncidentUpdate}
      />
    </Box>
  );
}

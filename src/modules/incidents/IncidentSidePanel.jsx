import {
  Drawer,
  Box,
  Typography,
  IconButton,
  Divider,
  Button,
  Chip,
  Tooltip,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import HourglassTopIcon from '@mui/icons-material/HourglassTop';
import { dashboardConfig } from '../../config/dashboardConfig';
import { useRole } from '../../context/RoleContext';
import { useSnackbar } from '../../context/SnackbarContext';
import StatusBadge from '../../components/common/StatusBadge';
import BadgeCell from '../../components/table/cells/BadgeCell';
import RelativeTimeCell from '../../components/table/cells/RelativeTimeCell';
import NotesField from './NotesField';
import { mutateUpdateStatus } from '../../api/mockGraphQL';

const DRAWER_WIDTH = 480;

/**
 * IncidentSidePanel
 * Slide-in drawer showing full incident details.
 *
 * @param {object}   incident       - currently selected incident (or null)
 * @param {Function} onClose        - close the panel
 * @param {Function} onIncidentUpdate - callback(updatedIncident) for optimistic updates
 */
export default function IncidentSidePanel({ incident, onClose, onIncidentUpdate }) {
  const { hasPermission } = useRole();
  const { showSnackbar }  = useSnackbar();

  const handleAction = async (action) => {
    if (!incident) return;

    // Optimistic update – immediately reflect in parent
    const optimisticIncident = { ...incident, status: action.nextStatus };
    onIncidentUpdate(optimisticIncident);
    showSnackbar(`Incident ${action.nextStatus.toLowerCase()} successfully`, 'success');

    try {
      await mutateUpdateStatus({ id: incident.id, newStatus: action.nextStatus });
    } catch {
      // Rollback on error
      onIncidentUpdate(incident);
      showSnackbar('Action failed. Please try again.', 'error');
    }
  };

  const handleNotesSaved = (newNotes) => {
    if (!incident) return;
    onIncidentUpdate({ ...incident, notes: newNotes });
  };

  // Visible actions based on current role and incident status
  const visibleActions = dashboardConfig.actions.filter(a => hasPermission(a.roles));

  return (
    <Drawer
      anchor="right"
      open={!!incident}
      onClose={onClose}
      variant="temporary"
      sx={{
        '& .MuiDrawer-paper': {
          width: { xs: '100vw', sm: DRAWER_WIDTH },
          boxSizing: 'border-box',
          boxShadow: '-8px 0 32px rgba(0,0,0,0.12)',
          top: 64,
          height: 'calc(100% - 64px)',
        },
      }}
    >
      {incident && (
        <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
          {/* ── Header ───────────────────────────────────────────────── */}
          <Box
            sx={{
              px: 3,
              pt: 2.5,
              pb: 2,
              borderBottom: '1px solid',
              borderColor: 'divider',
              backgroundColor: 'background.default',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', mb: 1 }}>
              <Typography
                variant="subtitle1"
                fontWeight={700}
                sx={{ lineHeight: 1.4, pr: 1, flex: 1 }}
              >
                {incident.title}
              </Typography>
              <Tooltip title="Close panel">
                <IconButton size="small" onClick={onClose} sx={{ flexShrink: 0 }}>
                  <CloseIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>

            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
              <BadgeCell value={incident.severity} />
              <StatusBadge status={incident.status} />
              <Chip
                label={incident.id}
                size="small"
                variant="outlined"
                sx={{ fontSize: '0.7rem', fontWeight: 600, opacity: 0.7 }}
              />
            </Box>
          </Box>

          {/* ── Scrollable Content ────────────────────────────────────── */}
          <Box sx={{ flex: 1, overflowY: 'auto', px: 3, py: 2.5 }}>
            {/* Details Section */}
            <SectionLabel>Details</SectionLabel>
            <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1.5, mb: 2 }}>
              <DetailRow label="Service"   value={incident.serviceName} />
              <DetailRow label="Assignee"  value={incident.assignee}    />
              <Box sx={{ gridColumn: 'span 2' }}>
                <DetailRow label="Created">
                  <RelativeTimeCell value={incident.createdAt} />
                </DetailRow>
              </Box>
            </Box>

            <Box sx={{ mb: 2.5 }}>
              <Typography variant="caption" color="text.secondary" fontWeight={600} sx={{ textTransform: 'uppercase', letterSpacing: '0.06em', fontSize: '0.7rem' }}>
                Description
              </Typography>
              <Typography variant="body2" sx={{ mt: 0.5, lineHeight: 1.7, color: 'text.secondary' }}>
                {incident.description || 'No description provided.'}
              </Typography>
            </Box>

            <Divider sx={{ mb: 2.5 }} />

            {/* Actions Section */}
            {visibleActions.length > 0 && (
              <Box sx={{ mb: 2.5 }}>
                <SectionLabel>Actions</SectionLabel>
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  {visibleActions.map(action => {
                    const isDisabled = action.disabledWhen?.includes(incident.status);
                    return (
                      <Tooltip
                        key={action.id}
                        title={isDisabled ? `Already ${incident.status}` : ''}
                        arrow
                      >
                        <span>
                          <Button
                            variant="contained"
                            color={action.color}
                            size="small"
                            disabled={isDisabled}
                            onClick={() => handleAction(action)}
                            startIcon={
                              action.id === 'resolve'
                                ? <CheckCircleIcon fontSize="small" />
                                : <HourglassTopIcon fontSize="small" />
                            }
                            sx={{
                              textTransform: 'none',
                              fontWeight: 600,
                              fontSize: '0.82rem',
                              boxShadow: 'none',
                            }}
                          >
                            {action.label}
                          </Button>
                        </span>
                      </Tooltip>
                    );
                  })}
                </Box>
              </Box>
            )}

            <Divider sx={{ mb: 2.5 }} />

            {/* Notes Section */}
            <NotesField
              key={incident.id}
              incidentId={incident.id}
              initialNotes={incident.notes}
              onNotesSaved={handleNotesSaved}
            />
          </Box>
        </Box>
      )}
    </Drawer>
  );
}

// ── Small helpers ──────────────────────────────────────────────────────────

function SectionLabel({ children }) {
  return (
    <Typography
      variant="caption"
      fontWeight={700}
      color="text.secondary"
      sx={{
        display: 'block',
        textTransform: 'uppercase',
        letterSpacing: '0.06em',
        fontSize: '0.7rem',
        mb: 1,
      }}
    >
      {children}
    </Typography>
  );
}

function DetailRow({ label, value, children }) {
  return (
    <Box>
      <Typography variant="caption" color="text.disabled" sx={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        {label}
      </Typography>
      {children ?? (
        <Typography variant="body2" fontWeight={500} sx={{ mt: 0.2, fontSize: '0.85rem' }}>
          {value || '—'}
        </Typography>
      )}
    </Box>
  );
}

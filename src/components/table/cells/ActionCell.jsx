import { Box, Button, Tooltip } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import HourglassTopIcon from '@mui/icons-material/HourglassTop';
import { dashboardConfig } from '../../../config/dashboardConfig';
import { useRole } from '../../../context/RoleContext';
import { useSnackbar } from '../../../context/SnackbarContext';
import { mutateUpdateStatus } from '../../../api/mockGraphQL';

/**
 * ActionCell
 * Renders inline Acknowledge / Resolve buttons in the incidents table row.
 * Mirrors the action logic from IncidentSidePanel but in compact button form.
 *
 * Receives the full `incident` object via the standard cell prop pattern.
 * Calls onIncidentUpdate (passed through `onClick` by IncidentTable) to
 * trigger optimistic updates in the parent.
 *
 * @param {object}   incident        - the full incident row object
 * @param {Function} onActionUpdate  - callback(updatedIncident) from parent
 */
export default function ActionCell({ incident, onActionUpdate }) {
  const { hasPermission } = useRole();
  const { showSnackbar }  = useSnackbar();

  if (!incident) return null;

  const visibleActions = dashboardConfig.actions.filter(a => hasPermission(a.roles));
  if (visibleActions.length === 0) return null;

  const handleAction = async (action) => {
    const optimistic = { ...incident, status: action.nextStatus };
    onActionUpdate?.(optimistic);
    showSnackbar(`Incident ${action.nextStatus.toLowerCase()} successfully`, 'success');

    try {
      await mutateUpdateStatus({ id: incident.id, newStatus: action.nextStatus });
    } catch {
      onActionUpdate?.(incident); // rollback
      showSnackbar('Action failed. Please try again.', 'error');
    }
  };

  return (
    <Box sx={{ display: 'flex', gap: 0.5, alignItems: 'center' }}>
      {visibleActions.map(action => {
        const isDisabled = action.disabledWhen?.includes(incident.status);
        return (
          <Tooltip
            key={action.id}
            title={isDisabled ? `Already ${incident.status}` : action.label}
            arrow
          >
            <span>
              <Button
                variant="outlined"
                size="small"
                disabled={isDisabled}
                onClick={e => {
                  e.stopPropagation(); // don't open side panel
                  handleAction(action);
                }}
                startIcon={
                  action.id === 'resolve'
                    ? <CheckCircleIcon sx={{ fontSize: '0.85rem !important' }} />
                    : <HourglassTopIcon sx={{ fontSize: '0.85rem !important' }} />
                }
                color={action.color}
                sx={{
                  textTransform: 'none',
                  fontWeight: 600,
                  fontSize: '0.72rem',
                  py: 0.2,
                  px: 0.8,
                  minWidth: 0,
                  whiteSpace: 'nowrap',
                  lineHeight: 1.4,
                  boxShadow: 'none',
                  borderRadius: 1.5,
                }}
              >
                {action.label}
              </Button>
            </span>
          </Tooltip>
        );
      })}
    </Box>
  );
}

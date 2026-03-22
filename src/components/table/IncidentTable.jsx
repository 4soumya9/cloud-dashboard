import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Skeleton,
  Box,
  Paper,
} from '@mui/material';
import { dashboardConfig } from '../../config/dashboardConfig';

// Cell renderer registry – config-driven
import TextCell        from './cells/TextCell';
import LinkCell        from './cells/LinkCell';
import ChipCell        from './cells/ChipCell';
import BadgeCell       from './cells/BadgeCell';
import StatusChipCell  from './cells/StatusChipCell';
import RelativeTimeCell from './cells/RelativeTimeCell';
import ActionCell      from './cells/ActionCell';

/**
 * Map column type strings → renderer components.
 * Adding a new column type = add one entry here. Nothing else changes.
 */
const CELL_RENDERERS = {
  text:       TextCell,
  link:       LinkCell,
  chip:       ChipCell,
  badge:      BadgeCell,
  statusChip: StatusChipCell,
  relative:   RelativeTimeCell,
  actions:    ActionCell,
};

const PAGE_SIZE = 10;

/**
 * IncidentTable
 * Renders a config-driven table of incidents.
 * Column definitions come from dashboardConfig.incidentTable.columns.
 *
 * @param {object[]}  incidents      - array of incident objects
 * @param {boolean}   loading        - show skeleton rows
 * @param {Function}  onRowClick     - called with incident when Title is clicked
 * @param {string}    selectedId     - currently selected incident id (highlights row)
 */
export default function IncidentTable({
  incidents = [],
  loading = false,
  onRowClick,
  selectedId,
  onActionUpdate,
}) {
  const { columns } = dashboardConfig.incidentTable;

  return (
    <TableContainer
      component={Paper}
      elevation={0}
      sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2 }}
    >
      <Table size="small" stickyHeader>
        {/* Header */}
        <TableHead>
          <TableRow>
            {columns.map(col => (
              <TableCell
                key={col.id}
                sx={{
                  fontWeight: 700,
                  fontSize: '0.78rem',
                  color: 'text.secondary',
                  letterSpacing: '0.05em',
                  textTransform: 'uppercase',
                  backgroundColor: 'background.default',
                  py: 1.2,
                  whiteSpace: 'nowrap',
                }}
              >
                {col.label}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>

        {/* Body */}
        <TableBody>
          {loading
            ? // Skeleton rows – exactly PAGE_SIZE rows to prevent layout shift
              Array.from({ length: PAGE_SIZE }).map((_, rowIdx) => (
                <TableRow key={`skel-${rowIdx}`}>
                  {columns.map(col => (
                    <TableCell key={col.id} sx={{ py: 1.2 }}>
                      <Skeleton
                        variant="rounded"
                        width={col.type === 'badge' || col.type === 'statusChip' ? 72 : '80%'}
                        height={col.type === 'badge' || col.type === 'statusChip' ? 22 : 16}
                        sx={{ borderRadius: col.type === 'badge' ? 10 : 1 }}
                      />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            : incidents.map(incident => (
                <TableRow
                  key={incident.id}
                  hover
                  selected={incident.id === selectedId}
                  sx={{
                    cursor: 'pointer',
                    '&.Mui-selected': {
                      backgroundColor: 'primary.main',
                      '&:hover': { backgroundColor: 'primary.main' },
                    },
                    '&.Mui-selected td': { color: 'primary.contrastText' },
                    transition: 'background-color 0.15s',
                  }}
                >
                  {columns.map(col => {
                    const CellRenderer = CELL_RENDERERS[col.type] ?? TextCell;
                    const value = col.field ? incident[col.field] : undefined;

                    return (
                      <TableCell key={col.id} sx={{ py: 1.1, maxWidth: col.type === 'link' ? 280 : undefined, whiteSpace: 'nowrap' }}>
                        <CellRenderer
                          value={value}
                          incident={incident}
                          onClick={col.type === 'link' ? () => onRowClick?.(incident) : undefined}
                          onActionUpdate={onActionUpdate}
                        />
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))}
        </TableBody>
      </Table>

      {/* No rows placeholder handled by parent via EmptyState */}
    </TableContainer>
  );
}

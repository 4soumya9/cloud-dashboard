import StatusBadge from '../../common/StatusBadge';

/**
 * StatusChipCell
 * Renders incident status using the shared StatusBadge component.
 * Ensures consistent coloring across the entire app.
 */
export default function StatusChipCell({ value }) {
  return <StatusBadge status={value} size="small" />;
}

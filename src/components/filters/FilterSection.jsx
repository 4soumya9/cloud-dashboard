import {
  Box,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Button,
  OutlinedInput,
  Checkbox,
  ListItemText,
} from '@mui/material';
import ClearIcon from '@mui/icons-material/Clear';
import FilterListIcon from '@mui/icons-material/FilterList';
import { dashboardConfig } from '../../config/dashboardConfig';

/**
 * FilterSection
 * Config-driven filter panel for the Incidents tab.
 * Reads filter definitions from dashboardConfig.filters.
 *
 * @param {object}   filters       - current filter state { severity: [], status: [], service: '' }
 * @param {Function} onFilterChange - callback(filterId, newValue)
 * @param {Function} onClearAll    - resets all filters
 * @param {string[]} serviceOptions - dynamic list of service names
 */
export default function FilterSection({
  filters,
  onFilterChange,
  onClearAll,
  serviceOptions = [],
}) {
  const configFilters = dashboardConfig.filters.map(f => ({
    ...f,
    options: f.id === 'service' ? ['', ...serviceOptions] : f.options,
  }));

  const hasActiveFilters =
    filters.severity.length > 0 || filters.status.length > 0 || filters.service !== '';

  return (
    <Box
      sx={{
        backgroundColor: 'background.paper',
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 2,
        p: 2,
        mb: 2,
      }}
    >
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
          <FilterListIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
          <Typography variant="subtitle2" fontWeight={600} color="text.secondary">
            Filters
          </Typography>
        </Box>
        {hasActiveFilters && (
          <Button
            size="small"
            startIcon={<ClearIcon />}
            onClick={onClearAll}
            sx={{ textTransform: 'none', fontSize: '0.78rem', color: 'error.main' }}
          >
            Clear All
          </Button>
        )}
      </Box>

      {/* Filter Controls Row */}
      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
        {configFilters.map(filterDef => {
          if (filterDef.type === 'multi') {
            const currentValue = filters[filterDef.id] ?? [];
            return (
              <FormControl key={filterDef.id} size="small" sx={{ minWidth: 180 }}>
                <InputLabel sx={{ fontSize: '0.85rem' }}>{filterDef.label}</InputLabel>
                <Select
                  multiple
                  value={currentValue}
                  onChange={e => onFilterChange(filterDef.id, e.target.value)}
                  input={<OutlinedInput label={filterDef.label} />}
                  renderValue={selected => (
                    <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                      {selected.map(val => (
                        <Chip key={val} label={val} size="small" sx={{ height: 18, fontSize: '0.7rem' }} />
                      ))}
                    </Box>
                  )}
                  sx={{ fontSize: '0.85rem' }}
                >
                  {filterDef.options.map(opt => (
                    <MenuItem key={opt} value={opt} dense>
                      <Checkbox checked={currentValue.includes(opt)} size="small" />
                      <ListItemText primary={opt} primaryTypographyProps={{ fontSize: '0.85rem' }} />
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            );
          }

          // single-select (Service)
          const currentValue = filters[filterDef.id] ?? '';
          return (
            <FormControl key={filterDef.id} size="small" sx={{ minWidth: 180 }}>
              <InputLabel sx={{ fontSize: '0.85rem' }}>{filterDef.label}</InputLabel>
              <Select
                value={currentValue}
                label={filterDef.label}
                onChange={e => onFilterChange(filterDef.id, e.target.value)}
                sx={{ fontSize: '0.85rem' }}
              >
                <MenuItem value="" dense>
                  <em>All Services</em>
                </MenuItem>
                {filterDef.options.filter(Boolean).map(opt => (
                  <MenuItem key={opt} value={opt} dense>
                    {opt}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          );
        })}
      </Box>

      {/* Active Filter Chips */}
      {hasActiveFilters && (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.8, mt: 1.5 }}>
          {filters.severity.map(s => (
            <Chip
              key={s}
              label={`Severity: ${s}`}
              size="small"
              onDelete={() =>
                onFilterChange('severity', filters.severity.filter(v => v !== s))
              }
              color="default"
              sx={{ fontSize: '0.72rem' }}
            />
          ))}
          {filters.status.map(s => (
            <Chip
              key={s}
              label={`Status: ${s}`}
              size="small"
              onDelete={() =>
                onFilterChange('status', filters.status.filter(v => v !== s))
              }
              color="default"
              sx={{ fontSize: '0.72rem' }}
            />
          ))}
          {filters.service && (
            <Chip
              label={`Service: ${filters.service}`}
              size="small"
              onDelete={() => onFilterChange('service', '')}
              color="default"
              sx={{ fontSize: '0.72rem' }}
            />
          )}
        </Box>
      )}
    </Box>
  );
}

/**
 * Central config object for the Cloud Service Monitor Dashboard.
 * Every tab, column, filter, and action is defined here.
 * Adding a new column = one new entry in incidentTable.columns.
 * Adding a new tab = one new entry in tabs.
 * No component logic needs to change.
 */

export const dashboardConfig = {
  // ─── Tabs ──────────────────────────────────────────────────────────────────
  tabs: [
    {
      id: 'services',
      label: 'Services',
      roles: ['Admin', 'Operator', 'Viewer'],
    },
    {
      id: 'incidents',
      label: 'Incidents',
      roles: ['Admin', 'Operator'],
    },
  ],

  // ─── Service Card Fields ────────────────────────────────────────────────────
  serviceCardFields: [
    { id: 'status',            label: 'Status',         type: 'status'   },
    { id: 'uptime',            label: 'Uptime',         type: 'uptime'   },
    { id: 'lastChecked',       label: 'Last Checked',   type: 'relative' },
    { id: 'openIncidentCount', label: 'Open Incidents', type: 'count'    },
  ],

  // ─── Incident Table Columns ─────────────────────────────────────────────────
  incidentTable: {
    columns: [
      { id: 'id',          field: 'id',          label: 'ID',        type: 'text'       },
      { id: 'title',       field: 'title',       label: 'Title',     type: 'link'       },
      { id: 'serviceName', field: 'serviceName', label: 'Service',   type: 'chip'       },
      { id: 'severity',    field: 'severity',    label: 'Severity',  type: 'badge'      },
      { id: 'status',      field: 'status',      label: 'Status',    type: 'statusChip' },
      { id: 'actions',     field: null,          label: 'Actions',   type: 'actions'    },
      { id: 'assignee',    field: 'assignee',    label: 'Assignee',  type: 'text'       },
      { id: 'createdAt',   field: 'createdAt',   label: 'Created',   type: 'relative'   },
    ],
  },

  // ─── Filters ────────────────────────────────────────────────────────────────
  filters: [
    {
      id: 'severity',
      label: 'Severity',
      type: 'multi',
      options: ['Critical', 'High', 'Medium', 'Low'],
    },
    {
      id: 'status',
      label: 'Status',
      type: 'multi',
      options: ['Open', 'Acknowledged', 'Resolved'],
    },
    {
      id: 'service',
      label: 'Service',
      type: 'single',
      options: [], // populated dynamically from services list
    },
  ],

  // ─── Actions ────────────────────────────────────────────────────────────────
  actions: [
    {
      id: 'acknowledge',
      label: 'Acknowledge',
      roles: ['Admin', 'Operator'],
      nextStatus: 'Acknowledged',
      color: 'warning',
      disabledWhen: ['Acknowledged', 'Resolved'],
    },
    {
      id: 'resolve',
      label: 'Resolve',
      roles: ['Admin', 'Operator'],
      nextStatus: 'Resolved',
      color: 'success',
      disabledWhen: ['Resolved'],
    },
  ],
};

// ─── Severity colour map (shared across app) ───────────────────────────────
export const SEVERITY_COLORS = {
  Critical: { bg: '#fdecea', color: '#c62828', borderColor: '#ef5350' },
  High:     { bg: '#fff3e0', color: '#e65100', borderColor: '#ff9800' },
  Medium:   { bg: '#fffde7', color: '#f57f17', borderColor: '#ffee58' },
  Low:      { bg: '#e3f2fd', color: '#1565c0', borderColor: '#42a5f5' },
};

// ─── Status colour map (shared across app) ─────────────────────────────────
export const STATUS_COLORS = {
  Open:         { bg: '#fce4ec', color: '#c2185b' },
  Acknowledged: { bg: '#fff8e1', color: '#f57f17' },
  Resolved:     { bg: '#e8f5e9', color: '#2e7d32' },
  Healthy:      { bg: '#e8f5e9', color: '#2e7d32' },
  Degraded:     { bg: '#fff8e1', color: '#f57f17' },
  Down:         { bg: '#fce4ec', color: '#c2185b' },
};

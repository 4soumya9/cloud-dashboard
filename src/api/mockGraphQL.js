/**
 * Mock GraphQL API layer.
 * Simulates network latency and returns GraphQL-shaped responses.
 * All queries and mutations are pure async functions – no real network calls.
 */

import { MOCK_SERVICES, MOCK_INCIDENTS } from './mockData.js';

// In-memory "database" – mutations update this
let servicesDB = MOCK_SERVICES.map(s => ({ ...s }));
let incidentsDB = MOCK_INCIDENTS.map(i => ({ ...i }));

// Simulate network delay (600–900 ms)
const delay = (ms = 750) =>
  new Promise(resolve => setTimeout(resolve, ms + Math.random() * 150));

/**
 * Simulate occasional random errors (5% chance) to test error states.
 */
const maybeThrow = () => {
  // Disabled by default – set to true to test error states randomly
  const ENABLE_RANDOM_ERRORS = false;
  if (ENABLE_RANDOM_ERRORS && Math.random() < 0.05) {
    throw new Error('Network error: failed to reach GraphQL endpoint');
  }
};

// ─── Queries ─────────────────────────────────────────────────────────────────

/**
 * Query: getServices
 * Returns the full list of services with current health state.
 */
export async function queryServices() {
  await delay();
  maybeThrow();

  // Compute live open-incident count per service from incidentsDB so that
  // counts update correctly when incidents are acknowledged or resolved.
  // "Open" = any status that is NOT 'Resolved'.
  const openCountByService = incidentsDB.reduce((acc, inc) => {
    if (inc.status !== 'Resolved') {
      acc[inc.serviceName] = (acc[inc.serviceName] ?? 0) + 1;
    }
    return acc;
  }, {});

  const services = servicesDB.map(s => ({
    ...s,
    lastChecked: new Date().toISOString(),
    openIncidentCount: openCountByService[s.name] ?? 0, // live count
  }));

  return { data: { services } };
}

/**
 * Query: getIncidents
 * Returns paginated, filtered incidents.
 *
 * @param {object} vars
 * @param {string[]} vars.severity  - severity filter values ([] = all)
 * @param {string[]} vars.status    - status filter values   ([] = all)
 * @param {string}   vars.service   - service name filter    ('' = all)
 * @param {number}   vars.page      - 1-based page number
 * @param {number}   vars.pageSize  - items per page
 */
export async function queryIncidents({
  severity = [],
  status = [],
  service = '',
  page = 1,
  pageSize = 10,
} = {}) {
  await delay();
  maybeThrow();

  let filtered = incidentsDB.slice();

  if (severity.length > 0) {
    filtered = filtered.filter(i => severity.includes(i.severity));
  }
  if (status.length > 0) {
    filtered = filtered.filter(i => status.includes(i.status));
  }
  if (service) {
    filtered = filtered.filter(i => i.serviceName === service);
  }

  const total = filtered.length;
  const start = (page - 1) * pageSize;
  const incidents = filtered.slice(start, start + pageSize);

  return { data: { incidents, total } };
}

// ─── Mutations ───────────────────────────────────────────────────────────────

/**
 * Mutation: updateIncidentStatus
 * Updates the status of a single incident.
 *
 * @param {string} id        - incident id
 * @param {string} newStatus - 'Acknowledged' | 'Resolved'
 */
export async function mutateUpdateStatus({ id, newStatus }) {
  await delay(400);
  maybeThrow();

  const idx = incidentsDB.findIndex(i => i.id === id);
  if (idx === -1) throw new Error(`Incident ${id} not found`);

  incidentsDB[idx] = { ...incidentsDB[idx], status: newStatus };

  return { data: { updateIncident: { ...incidentsDB[idx] } } };
}

/**
 * Mutation: updateIncidentNotes
 * Updates the notes of a single incident.
 *
 * @param {string} id    - incident id
 * @param {string} notes - new notes content
 */
export async function mutateUpdateNotes({ id, notes }) {
  await delay(500);
  maybeThrow();

  const idx = incidentsDB.findIndex(i => i.id === id);
  if (idx === -1) throw new Error(`Incident ${id} not found`);

  incidentsDB[idx] = { ...incidentsDB[idx], notes };

  return { data: { updateIncidentNotes: { ...incidentsDB[idx] } } };
}

/**
 * Helper: reset the in-memory DB back to initial mock data.
 * Useful for testing.
 */
export function resetMockDB() {
  servicesDB = MOCK_SERVICES.map(s => ({ ...s }));
  incidentsDB = MOCK_INCIDENTS.map(i => ({ ...i }));
}

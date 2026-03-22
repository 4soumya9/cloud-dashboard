import { useState, useCallback, useEffect } from 'react';
import { Box, Tabs, Tab } from '@mui/material';
import { dashboardConfig } from '../../config/dashboardConfig';
import { useRole } from '../../context/RoleContext';
import ServicesTab from '../../modules/services/ServicesTab';
import IncidentsTab from '../../modules/incidents/IncidentsTab';

/**
 * TabLayout
 * Config-driven tab navigation.
 * - Filters available tabs based on user role.
 * - Renders appropriate module per tab.
 * - Passes autoRefresh to active tab for polling.
 * - Relays the active tab's refetch function up to App via onRefetchRegister
 *   so the header's manual-refresh button always fires the correct refetch.
 * - Switching tabs unmounts the old tab → useAutoRefresh cleanup fires → no
 *   stale intervals remain.
 */
export default function TabLayout({
  autoRefresh,
  onBackgroundLoadingChange,
  onRefetchRegister,
}) {
  const { hasPermission } = useRole();

  const visibleTabs = dashboardConfig.tabs.filter(t => hasPermission(t.roles));

  const [activeTabId, setActiveTabId] = useState(
    visibleTabs[0]?.id ?? 'services'
  );

  const handleTabChange = useCallback((_, newId) => {
    setActiveTabId(newId);
  }, []);

  // If current tab is no longer accessible (role changed) fall back to first
  const currentTabId = visibleTabs.find(t => t.id === activeTabId)
    ? activeTabId
    : visibleTabs[0]?.id ?? 'services';

  // Each tab calls this with its own refetch so the header button always
  // triggers the right fetch for whichever tab is currently visible.
  const handleRegisterRefetch = useCallback((refetchFn) => {
    onRefetchRegister?.(refetchFn);
  }, [onRefetchRegister]);

  // When the active tab changes, clear the registered refetch immediately
  // so the button doesn't fire a stale function while the new tab mounts.
  useEffect(() => {
    onRefetchRegister?.(null);
  }, [currentTabId, onRefetchRegister]);

  return (
    <Box sx={{ width: '100%' }}>
      {/* Tab Navigation Bar */}
      <Box
        sx={{
          borderBottom: '1px solid',
          borderColor: 'divider',
          backgroundColor: 'background.paper',
          px: 3,
        }}
      >
        <Tabs
          value={currentTabId}
          onChange={handleTabChange}
          textColor="primary"
          indicatorColor="primary"
          sx={{
            '& .MuiTab-root': {
              textTransform: 'none',
              fontWeight: 600,
              fontSize: '0.9rem',
              minHeight: 48,
            },
          }}
        >
          {visibleTabs.map(tab => (
            <Tab key={tab.id} label={tab.label} value={tab.id} />
          ))}
        </Tabs>
      </Box>

      {/* Tab Content */}
      <Box sx={{ p: { xs: 2, sm: 3 } }}>
        {currentTabId === 'services' && (
          <ServicesTab
            autoRefresh={autoRefresh}
            onBackgroundLoadingChange={onBackgroundLoadingChange}
            onRegisterRefetch={handleRegisterRefetch}
          />
        )}
        {currentTabId === 'incidents' && (
          <IncidentsTab
            autoRefresh={autoRefresh}
            onBackgroundLoadingChange={onBackgroundLoadingChange}
            onRegisterRefetch={handleRegisterRefetch}
          />
        )}
      </Box>
    </Box>
  );
}

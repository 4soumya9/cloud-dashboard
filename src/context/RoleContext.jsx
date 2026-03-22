import { createContext, useContext, useState, useCallback } from 'react';

/**
 * RoleContext
 * Provides the current user role and a role-check helper throughout the app.
 * Roles: 'Admin' | 'Operator' | 'Viewer'
 */
const RoleContext = createContext(null);

export function RoleProvider({ children }) {
  const [currentRole, setCurrentRole] = useState('Admin');

  /**
   * Returns true if the current role is included in the allowed roles array.
   * @param {string[]} roles
   */
  const hasPermission = useCallback(
    (roles) => roles.includes(currentRole),
    [currentRole]
  );

  return (
    <RoleContext.Provider value={{ currentRole, setCurrentRole, hasPermission }}>
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  const ctx = useContext(RoleContext);
  if (!ctx) throw new Error('useRole must be used within RoleProvider');
  return ctx;
}

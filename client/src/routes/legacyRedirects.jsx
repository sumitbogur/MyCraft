import { Navigate, Route } from 'react-router-dom';

/**
 * Legacy route redirects retained for backward compatibility with old bookmarks.
 * Safe to remove once no external links reference /login or /buyer/* paths.
 */
export const legacyRedirectRoutes = [
  <Route key="legacy-login" path="/login" element={<Navigate to="/auth/admin/login" replace />} />,
  <Route key="legacy-orders" path="/orders" element={<Navigate to="/account/orders" replace />} />,
  <Route key="legacy-buyer-login" path="/auth/buyer/login" element={<Navigate to="/auth/customer/login" replace />} />,
  <Route key="legacy-buyer-register" path="/auth/buyer/register" element={<Navigate to="/auth/customer/register" replace />} />,
  <Route key="legacy-buyer-dashboard" path="/buyer/dashboard" element={<Navigate to="/customer/dashboard" replace />} />,
];

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import { PublicRoute } from './PublicRoute';
import { LoginPage } from '../../features/auth/pages/LoginPage';
import { DashboardPage } from '../../features/dashboard/pages/DashboardPage';
import { GuestsPage } from '../../features/guests/pages/GuestsPage';
import { VenuePage } from '../../features/venues/pages/VenuePage';
import { VenueEditPage } from '../../features/venues/pages/VenueEditPage';
import { CoupleManagementPage } from '../../features/couples/pages/CoupleManagementPage';
import { WeddingInvitationPage } from '../../features/guests/pages/WeddingInvitationPage';
import { AppLayout } from '../components/AppLayout';

/**
 * AppRouter - Main application routing configuration
 * 
 * Route Categories:
 * - Public Restricted (/login): Login page, redirects to dashboard if authenticated
 * - Public Open (/rsvp/:token): Guest RSVP page, truly public
 * - Protected (/*): All admin routes require authentication
 */
export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route 
          path="/login" 
          element={
            <PublicRoute restricted>
              <LoginPage />
            </PublicRoute>
          } 
        />
        
        {/* Truly Public - Wedding Invitation & RSVP (no auth required) */}
        <Route path="/rsvp" element={<WeddingInvitationPage />} />
        
        {/* Protected Routes - Require Authentication */}
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="guests" element={<GuestsPage />} />
          <Route path="couples" element={<CoupleManagementPage />} />
          <Route path="venue" element={<VenuePage />} />
          <Route path="venue-edit" element={<VenueEditPage />} />
          <Route index element={<Navigate to="/dashboard" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

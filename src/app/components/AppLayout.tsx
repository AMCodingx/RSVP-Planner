import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { useAuth } from '../../features/auth';
import { Sidebar } from './Sidebar';

/**
 * AppLayout - Main application layout with romantic sidebar
 *
 * Features:
 * - Responsive sidebar with collapse toggle
 * - Full-width content area
 * - Warm romantic background
 * - Clean user info display in sidebar
 */
export function AppLayout() {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const { user, signOut } = useAuth();

  const toggleSidebar = () => {
    setIsSidebarCollapsed((prev) => !prev);
  };

  return (
    <div className="min-h-screen">
      <Sidebar
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={toggleSidebar}
        userEmail={user?.email}
        onSignOut={signOut}
      />

      <div
        className={`transition-all duration-300 ease-in-out min-h-screen ${
          isSidebarCollapsed ? 'lg:ml-20' : 'lg:ml-72'
        }`}
      >
        <main className="min-h-screen w-full">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

'use client';

import { ProtectedRoute } from '@/components/auth/protected-route';
import { AppSidebar } from '@/components/layout/sidebar';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <ProtectedRoute>
      <div className="flex min-h-screen bg-background">
        <AppSidebar />
        {/* Main content area - responsive margin */}
        <main className="flex-1 lg:ml-64 pt-16 lg:pt-0 p-4 lg:p-6">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}
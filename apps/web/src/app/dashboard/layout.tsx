import type { Metadata } from 'next';
import { Sidebar } from '@/components/layout/sidebar';

export const metadata: Metadata = {
  title: { default: 'Dashboard', template: '%s | FluencyOS' },
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar />
      <main className="flex-1 overflow-y-auto" id="main-content" tabIndex={-1}>
        {children}
      </main>
    </div>
  );
}

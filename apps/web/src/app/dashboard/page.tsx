import type { Metadata } from 'next';
import { DashboardContent } from '@/components/features/dashboard/dashboard-content';

export const metadata: Metadata = {
  title: 'Dashboard',
  description: 'Your language learning overview and progress',
};

export default function DashboardPage() {
  return <DashboardContent />;
}

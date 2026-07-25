import { requireAdmin } from '@/lib/supabase/dal';
import AdminSidebar from './admin-sidebar';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Secure check, close to the data — proxy.ts only confirms a session
  // exists, this confirms the session belongs to an admin.
  await requireAdmin();

  return (
    <div className="lg:flex lg:items-start lg:gap-8">
      <AdminSidebar />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

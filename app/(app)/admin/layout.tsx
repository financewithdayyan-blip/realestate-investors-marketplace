import { requireAdmin } from '@/lib/supabase/dal';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Secure check, close to the data — proxy.ts only confirms a session
  // exists, this confirms the session belongs to an admin.
  await requireAdmin();

  return <>{children}</>;
}

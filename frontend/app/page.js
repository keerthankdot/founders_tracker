import { redirect } from 'next/navigation';

// No auth for demo — redirect straight to dashboard.
// Auth will be added for production.
export default function RootPage() {
  redirect('/dashboard');
}

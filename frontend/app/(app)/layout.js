import Nav from '@/components/Nav';

// Force dynamic — these pages use Convex hooks that require the client-side provider.
export const dynamic = 'force-dynamic';

// No auth check for demo — the webapp URL is private (not indexed, not shared).
// Auth will be added for production.
export default function AppLayout({ children }) {
  return (
    <div className="min-h-screen">
      <Nav />
      <main className="md:ml-56 pb-20 md:pb-0 min-h-screen">
        <div className="max-w-4xl mx-auto px-4 py-6">
          {children}
        </div>
      </main>
    </div>
  );
}

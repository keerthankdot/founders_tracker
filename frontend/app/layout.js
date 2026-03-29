import './globals.css';
import ConvexClientProvider from '@/lib/ConvexClientProvider';

export const metadata = {
  title: 'Team Memory by Ascnd',
  description: 'Private team intelligence system',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-bg text-text antialiased">
        <ConvexClientProvider>
          {children}
        </ConvexClientProvider>
      </body>
    </html>
  );
}

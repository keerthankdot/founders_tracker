'use client';

import { ConvexProvider, ConvexReactClient } from 'convex/react';
import { useMemo } from 'react';

export default function ConvexClientProvider({ children }) {
  const client = useMemo(() => {
    const url = process.env.NEXT_PUBLIC_CONVEX_URL;
    if (!url) return null;
    return new ConvexReactClient(url);
  }, []);

  // During build or when URL is missing, render children without provider
  if (!client) return children;

  return (
    <ConvexProvider client={client}>
      {children}
    </ConvexProvider>
  );
}

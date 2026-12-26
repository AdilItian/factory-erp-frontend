'use client';

import QueryProvider from '@/components/layout/query-provider';
import { TooltipProvider } from '@/components/ui/tooltip';

export default function Providers({ children }) {
  return (
    <QueryProvider>
      <TooltipProvider delay={400}>{children}</TooltipProvider>
    </QueryProvider>
  );
}

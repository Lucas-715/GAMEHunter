'use client';

import { SessionProvider } from 'next-auth/react';
import { HunterProvider } from './HunterProvider';
import { CartProvider } from './CartProvider';
import React from 'react';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <HunterProvider><CartProvider>{children}</CartProvider></HunterProvider>
    </SessionProvider>
  );
}

'use client';

import { useSession } from 'next-auth/react';
import { ProfileModal } from './ProfileModal';

export function AlertAccess({ onClose, children }: {
  onClose: () => void;
  children: (email: string) => React.ReactNode;
}) {
  const { data, status } = useSession();
  if (status === 'loading') return <p role="status">Conferindo sua conta…</p>;
  if (!data?.user?.email) return <ProfileModal isOpen forAlert onClose={onClose} />;
  return children(data.user.email);
}

'use client';

import React, { useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { WishlistAlertsView } from '@/components/WishlistAlertsView';
import { Footer } from '@/components/Footer';
import { ProfileModal } from '@/components/ProfileModal';
import { NotificationModal } from '@/components/NotificationModal';
import { NewAlertModal } from '@/components/NewAlertModal';
import { SteamImportModal } from '@/components/SteamImportModal';
import { mockNotifications } from '@/lib/gamesData';
import { useAlerts } from '@/components/useAlerts';
import { useRouter } from 'next/navigation';

export default function WishlistPage() {
  const router = useRouter();
  const { alerts, refresh: fetchAlerts, rememberAlert: handleAlertCreated, error } = useAlerts();

  // Modais
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isNewAlertOpen, setIsNewAlertOpen] = useState(false);
  const [isSteamImportOpen, setIsSteamImportOpen] = useState(false);
  const [notifications, setNotifications] = useState(mockNotifications);

  return (
    <div className="min-h-screen bg-transparent text-foreground flex flex-col font-sans selection:bg-primary/30">
      <Navbar 
        currentView="wishlist"
        onNavigate={(view) => {
          if (view === 'dashboard') router.push('/');
        }}
        onSearch={(q) => {
          if (q.trim()) router.push(`/?q=${encodeURIComponent(q)}`);
        }}
        onOpenNotifications={() => setIsNotificationsOpen(true)}
        onOpenProfile={() => setIsProfileOpen(true)}
        unreadNotifications={notifications.filter(n => !n.read).length}
      />

      <main className="flex-1 container mx-auto px-4 py-8 max-w-7xl">
        <WishlistAlertsView 
          alerts={alerts}
          loadError={error}
          onNewAlert={() => setIsNewAlertOpen(true)}
          onImportSteam={() => setIsSteamImportOpen(true)}
          onRefreshAlerts={fetchAlerts}
        />
      </main>

      <Footer />

      {/* Modais */}
      <ProfileModal isOpen={isProfileOpen} onClose={() => setIsProfileOpen(false)} />
      <NotificationModal 
        isOpen={isNotificationsOpen} 
        onClose={() => setIsNotificationsOpen(false)} 
        notifications={notifications} 
        onMarkAllAsRead={() => setNotifications(prev => prev.map(n => ({ ...n, read: true })))}
        onClearAll={() => setNotifications([])}
        onDelete={(id) => setNotifications(prev => prev.filter(n => n.id !== id))}
      />
      <NewAlertModal 
        isOpen={isNewAlertOpen} 
        onClose={() => setIsNewAlertOpen(false)} 
        onAlertCreated={handleAlertCreated}
      />
      <SteamImportModal 
        isOpen={isSteamImportOpen} 
        onClose={() => setIsSteamImportOpen(false)} 
        onImportSuccess={() => fetchAlerts()}
      />
    </div>
  );
}

'use client';

import React, { useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { WishlistAlertsView } from '@/components/WishlistAlertsView';
import { Footer } from '@/components/Footer';
import { NewAlertModal } from '@/components/NewAlertModal';
import { SteamImportModal } from '@/components/SteamImportModal';
import { useAlerts } from '@/components/useAlerts';

export default function WishlistPage() {
  const { alerts, refresh: fetchAlerts, rememberAlert: handleAlertCreated, error } = useAlerts();

  // Modais
  const [isNewAlertOpen, setIsNewAlertOpen] = useState(false);
  const [isSteamImportOpen, setIsSteamImportOpen] = useState(false);

  return (
    <div className="min-h-screen bg-transparent text-foreground flex flex-col font-sans selection:bg-primary/30">
      <Navbar currentView="wishlist" />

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

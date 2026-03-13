import React, { createContext, useCallback, useContext, useState } from 'react';

// ──────────────────────────────────────────────
// Types
// ──────────────────────────────────────────────

export type UserProfile = {
  email: string;
  name: string;
  isLoggedIn: boolean;
};

export type TruckCompany = {
  id: string;
  name: string;
  phone: string;
  priceAWG: number;
  verified: boolean;
  available: boolean;
};

export type AWSSPlant = {
  id: string;
  name: string;
  district: string;
  latitude: number;
  longitude: number;
};

export type DischargeRecord = {
  id: string;
  truckId: string;
  truckName: string;
  plantId: string;
  plantName: string;
  date: string; // ISO string
  district: string;
};

export type LatLng = {
  latitude: number;
  longitude: number;
};

export type TrackingSession = {
  id: string;
  truckId: string;
  truckName: string;
  startTime: string;
  currentLocation: LatLng;
  route: LatLng[];
  status: 'in_progress' | 'completed';
  plantId?: string;
  plantName?: string;
};

// ──────────────────────────────────────────────
// Mock data — Aruba (AWG = Aruban Florin)
// ──────────────────────────────────────────────

export const MOCK_TRUCKS: TruckCompany[] = [
  { id: '1', name: 'Oops Out Septic Tank',          phone: '+297 740 1234', priceAWG: 50, verified: true, available: true  },
  { id: '2', name: 'Solution Septic Services',       phone: '+297 740 5678', priceAWG: 50, verified: true, available: false },
  { id: '3', name: 'Suck it up RJ Septic Service',   phone: '+297 740 9012', priceAWG: 50, verified: true, available: true  },
  { id: '4', name: 'ArubaFlo Septic Services',       phone: '+297 741 3456', priceAWG: 55, verified: true, available: true  },
  { id: '5', name: 'ProClean Septic Solutions',      phone: '+297 741 7890', priceAWG: 45, verified: true, available: false },
  { id: '6', name: 'Blue Wave Septic Co.',           phone: '+297 742 1234', priceAWG: 60, verified: true, available: true  },
];

export const MOCK_PLANTS: AWSSPlant[] = [
  { id: 'p1', name: 'AWSS Plant Noord',       district: 'Noord',       latitude: 12.5650, longitude: -70.0150 },
  { id: 'p2', name: 'AWSS Plant San Nicolas', district: 'San Nicolas', latitude: 12.4350, longitude: -69.9300 },
  { id: 'p3', name: 'AWSS Plant Oranjestad',  district: 'Oranjestad',  latitude: 12.5186, longitude: -70.0358 },
];

// Pre-defined GPS waypoints for the simulated route (customer → AWSS Plant Noord)
export const SIMULATION_ROUTE: LatLng[] = [
  { latitude: 12.5090, longitude: -70.0180 }, // Customer pickup
  { latitude: 12.5150, longitude: -70.0160 },
  { latitude: 12.5220, longitude: -70.0200 },
  { latitude: 12.5300, longitude: -70.0210 },
  { latitude: 12.5400, longitude: -70.0190 },
  { latitude: 12.5500, longitude: -70.0170 },
  { latitude: 12.5580, longitude: -70.0155 },
  { latitude: 12.5650, longitude: -70.0150 }, // AWSS Plant Noord
];

// ──────────────────────────────────────────────
// Context
// ──────────────────────────────────────────────

type AppContextType = {
  trucks: TruckCompany[];
  plants: AWSSPlant[];
  dischargeHistory: DischargeRecord[];
  favorites: string[];
  currentTracking: TrackingSession | null;
  dismissedTrucks: string[];
  userProfile: UserProfile;

  isFavorite: (truckId: string) => boolean;
  toggleFavorite: (truckId: string) => void;
  startTracking: (truckId: string) => void;
  updateTrackingPosition: (location: LatLng) => void;
  completeTracking: (plantId: string) => void;
  clearTracking: () => void;
  dismissTruck: (truckId: string) => void;
  resetDismissed: () => void;
  saveProfile: (email: string, name: string) => void;
  signOut: () => void;
};

const AppContext = createContext<AppContextType | undefined>(undefined);

// ──────────────────────────────────────────────
// Provider
// ──────────────────────────────────────────────

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [dischargeHistory, setDischargeHistory] = useState<DischargeRecord[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [currentTracking, setCurrentTracking] = useState<TrackingSession | null>(null);
  const [dismissedTrucks, setDismissedTrucks] = useState<string[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile>({
    email: '',
    name: '',
    isLoggedIn: false,
  });

  const isFavorite = useCallback((truckId: string) => favorites.includes(truckId), [favorites]);

  const toggleFavorite = useCallback((truckId: string) => {
    setFavorites(prev =>
      prev.includes(truckId) ? prev.filter(id => id !== truckId) : [...prev, truckId],
    );
  }, []);

  const startTracking = useCallback((truckId: string) => {
    const truck = MOCK_TRUCKS.find(t => t.id === truckId);
    if (!truck) return;

    const session: TrackingSession = {
      id: Date.now().toString(),
      truckId,
      truckName: truck.name,
      startTime: new Date().toISOString(),
      currentLocation: SIMULATION_ROUTE[0],
      route: [SIMULATION_ROUTE[0]],
      status: 'in_progress',
    };
    setCurrentTracking(session);
  }, []);

  const updateTrackingPosition = useCallback((location: LatLng) => {
    setCurrentTracking(prev =>
      prev
        ? {
            ...prev,
            currentLocation: location,
            route: [...prev.route, location],
          }
        : null,
    );
  }, []);

  const completeTracking = useCallback(
    (plantId: string) => {
      const plant = MOCK_PLANTS.find(p => p.id === plantId);
      if (!plant || !currentTracking) return;

      const record: DischargeRecord = {
        id: Date.now().toString(),
        truckId: currentTracking.truckId,
        truckName: currentTracking.truckName,
        plantId,
        plantName: plant.name,
        date: new Date().toISOString(),
        district: plant.district,
      };

      setDischargeHistory(prev => [record, ...prev]);
      setCurrentTracking(prev =>
        prev ? { ...prev, status: 'completed', plantId, plantName: plant.name } : null,
      );
    },
    [currentTracking],
  );

  const clearTracking = useCallback(() => setCurrentTracking(null), []);

  const dismissTruck = useCallback((truckId: string) => {
    setDismissedTrucks(prev => [...prev, truckId]);
  }, []);

  const resetDismissed = useCallback(() => setDismissedTrucks([]), []);

  const saveProfile = useCallback((email: string, name: string) => {
    setUserProfile({ email, name, isLoggedIn: true });
  }, []);

  const signOut = useCallback(() => {
    setUserProfile({ email: '', name: '', isLoggedIn: false });
  }, []);

  return (
    <AppContext.Provider
      value={{
        trucks: MOCK_TRUCKS,
        plants: MOCK_PLANTS,
        dischargeHistory,
        favorites,
        currentTracking,
        dismissedTrucks,
        userProfile,
        isFavorite,
        toggleFavorite,
        startTracking,
        updateTrackingPosition,
        completeTracking,
        clearTracking,
        dismissTruck,
        resetDismissed,
        saveProfile,
        signOut,
      }}>
      {children}
    </AppContext.Provider>
  );
}

// ──────────────────────────────────────────────
// Hook
// ──────────────────────────────────────────────

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}

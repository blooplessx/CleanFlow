import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
    Alert,
    Animated,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import MapView, { Marker, Polyline, UrlTile } from 'react-native-maps';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ScreenHeader } from '@/components/wave-header';
import { Colors } from '@/constants/theme';
import { MOCK_PLANTS, SIMULATION_ROUTE, useApp } from '@/context/AppContext';

// ──────────────────────────────────────────────
// Empty state — shown when no active tracking
// ──────────────────────────────────────────────

function NoTrackingCard({ onScan }: { onScan: () => void }) {
  return (
    <ScrollView
      contentContainerStyle={styles.noTrackContent}
      showsVerticalScrollIndicator={false}>
      {/* Wave + logo */}
      <ScreenHeader blobVariant="right" />

      <View style={styles.instructionCard}>
        {/* Row: route icon + arrow */}
        <View style={styles.iconRow}>
          <View style={styles.iconBox}>
            <Ionicons name="git-network-outline" size={36} color={Colors.text} />
          </View>
          <Ionicons name="navigate-outline" size={28} color={Colors.text} />
        </View>

        {/* Title */}
        <Text style={styles.instructionTitle}>Start tracking your{'\n'}Septic Water</Text>

        <View style={styles.divider} />

        {/* Scan instruction */}
        <Text style={styles.instructionSubtitle}>
          Scan the QR-code{'\n'}from the Verified{'\n'}Septic Trucks
        </Text>

        {/* QR icon */}
        <View style={styles.qrIconBox}>
          <Ionicons name="qr-code-outline" size={36} color={Colors.text} />
        </View>
      </View>

      <TouchableOpacity style={styles.startScanBtn} onPress={onScan} activeOpacity={0.85}>
        <Ionicons name="qr-code-outline" size={20} color={Colors.white} />
        <Text style={styles.startScanBtnText}>Scan QR to Start Tracking</Text>
      </TouchableOpacity>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

// ──────────────────────────────────────────────
// Live tracking map
// ──────────────────────────────────────────────

function LiveTrackingMap() {
  const { currentTracking, updateTrackingPosition, completeTracking, clearTracking } = useApp();
  const mapRef = useRef<MapView>(null);
  const [routeIndex, setRouteIndex] = useState(1); // start from point 1 (0 is already set)
  const [completed, setCompleted] = useState(false);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Pulsing animation for truck marker
  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.3, duration: 800, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      ]),
    );
    pulse.start();
    return () => pulse.stop();
  }, [pulseAnim]);

  // Advance the route index on a timer (pure local state — no context updates here)
  useEffect(() => {
    if (completed || !currentTracking || currentTracking.status !== 'in_progress') return;

    const timer = setInterval(() => {
      setRouteIndex(prev => {
        if (prev >= SIMULATION_ROUTE.length - 1) {
          clearInterval(timer);
          return prev;
        }
        return prev + 1;
      });
    }, 3000);

    return () => clearInterval(timer);
  }, [completed, currentTracking?.status]);

  // React to routeIndex changes — update context & map OUTSIDE the state updater
  useEffect(() => {
    if (routeIndex === 0) return;

    if (routeIndex >= SIMULATION_ROUTE.length - 1) {
      // Truck has arrived at AWSS plant
      setCompleted(true);
      completeTracking('p1');
      return;
    }

    const nextPoint = SIMULATION_ROUTE[routeIndex];
    updateTrackingPosition(nextPoint);
    mapRef.current?.animateToRegion(
      {
        latitude: nextPoint.latitude,
        longitude: nextPoint.longitude,
        latitudeDelta: 0.04,
        longitudeDelta: 0.04,
      },
      800,
    );
  }, [routeIndex]);

  if (!currentTracking) return null;

  const plantDestination = MOCK_PLANTS.find(p => p.id === 'p1');

  const completedPlant = currentTracking.status === 'completed'
    ? MOCK_PLANTS.find(p => p.id === currentTracking.plantId)
    : null;

  return (
    <View style={styles.mapContainer}>
      <MapView
        ref={mapRef}
        style={styles.map}
        mapType="none"
        initialRegion={{
          latitude: currentTracking.currentLocation.latitude,
          longitude: currentTracking.currentLocation.longitude,
          latitudeDelta: 0.06,
          longitudeDelta: 0.06,
        }}>
        {/* OpenStreetMap tile layer — free & open-source */}
        <UrlTile
          urlTemplate="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          maximumZ={19}
          flipY={false}
          tileSize={256}
        />

        {/* Route polyline */}
        {currentTracking.route.length > 1 && (
          <Polyline
            coordinates={currentTracking.route}
            strokeColor={Colors.primaryDark}
            strokeWidth={4}
            lineDashPattern={[0]}
          />
        )}

        {/* Truck marker (current position) */}
        <Marker
          coordinate={currentTracking.currentLocation}
          title={currentTracking.truckName}
          description="Septic truck">
          <Animated.View style={[styles.truckMarker, { transform: [{ scale: pulseAnim }] }]}>
            <Text style={styles.truckMarkerEmoji}>🚛</Text>
          </Animated.View>
        </Marker>

        {/* Destination plant marker */}
        {plantDestination && (
          <Marker
            coordinate={{
              latitude: plantDestination.latitude,
              longitude: plantDestination.longitude,
            }}
            title={plantDestination.name}
            description={`${plantDestination.district} AWSS Plant`}>
            <View style={styles.plantMarker}>
              <Ionicons name="location" size={22} color={Colors.white} />
            </View>
          </Marker>
        )}
      </MapView>

      {/* Floating info card */}
      <View style={styles.infoCard} pointerEvents="box-none">
        <View style={styles.infoCardInner}>
          <View style={styles.infoRow}>
            <View
              style={[
                styles.statusDot,
                { backgroundColor: currentTracking.status === 'completed' ? Colors.success : Colors.primaryDark },
              ]}
            />
            <Text style={styles.infoStatus}>
              {currentTracking.status === 'completed'
                ? 'Arrived at plant ✓'
                : 'En route to AWSS plant'}
            </Text>
          </View>
          <Text style={styles.infoTruck} numberOfLines={1}>
            {currentTracking.truckName}
          </Text>
          {completedPlant && (
            <Text style={styles.infoPlant}>📍 {completedPlant.name}</Text>
          )}
        </View>

        {currentTracking.status === 'completed' && (
          <TouchableOpacity
            style={styles.doneBtn}
            onPress={() => {
              Alert.alert(
                '✅ Discharge Verified!',
                `Your septic waste was successfully delivered to ${completedPlant?.name ?? 'AWSS Plant'}. This discharge has been recorded.`,
                [{ text: 'Great!', onPress: clearTracking }],
              );
            }}>
            <Text style={styles.doneBtnText}>View Summary</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Wave overlay at top */}
      <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
        <ScreenHeader blobVariant="left" />
      </View>
    </View>
  );
}

// ──────────────────────────────────────────────
// Screen
// ──────────────────────────────────────────────

export default function MapScreen() {
  const router = useRouter();
  const { currentTracking } = useApp();

  const hasActiveTracking = currentTracking !== null;

  if (hasActiveTracking) {
    return (
      <SafeAreaView style={styles.safeArea} edges={['bottom']}>
        <LiveTrackingMap />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <NoTrackingCard onScan={() => router.push('/scan')} />
    </SafeAreaView>
  );
}

// ──────────────────────────────────────────────
// Styles
// ──────────────────────────────────────────────

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  // No-tracking empty state
  noTrackContent: {
    paddingBottom: 24,
  },
  instructionCard: {
    marginHorizontal: 24,
    marginTop: 20,
    backgroundColor: Colors.white,
    borderRadius: 24,
    borderWidth: 2.5,
    borderColor: Colors.primary,
    padding: 28,
    gap: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  iconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  iconBox: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  instructionTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.text,
    lineHeight: 28,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.border,
  },
  instructionSubtitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
    lineHeight: 26,
  },
  qrIconBox: {
    width: 60,
    height: 60,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  startScanBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    backgroundColor: Colors.primaryDark,
    marginHorizontal: 24,
    marginTop: 20,
    paddingVertical: 16,
    borderRadius: 32,
  },
  startScanBtnText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '700',
  },

  // Map
  mapContainer: {
    flex: 1,
  },
  map: {
    flex: 1,
  },

  // Truck / plant markers
  truckMarker: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  truckMarkerEmoji: {
    fontSize: 22,
  },
  plantMarker: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },

  // Floating info card
  infoCard: {
    position: 'absolute',
    bottom: 20,
    left: 16,
    right: 16,
    gap: 8,
  },
  infoCardInner: {
    backgroundColor: Colors.white,
    borderRadius: 20,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 8,
    gap: 4,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  infoStatus: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  infoTruck: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.text,
  },
  infoPlant: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  doneBtn: {
    backgroundColor: Colors.black,
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
  },
  doneBtnText: {
    color: Colors.white,
    fontSize: 15,
    fontWeight: '700',
  },
});

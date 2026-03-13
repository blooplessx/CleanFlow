import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
    Animated,
    Dimensions,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors } from '@/constants/theme';
import { MOCK_TRUCKS, useApp } from '@/context/AppContext';

const { width: SCREEN_W } = Dimensions.get('window');
const FRAME_SIZE = SCREEN_W * 0.7;

// ──────────────────────────────────────────────
// Animated scan line inside the QR frame
// ──────────────────────────────────────────────

function ScanLine() {
  const translateY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const scan = Animated.loop(
      Animated.sequence([
        Animated.timing(translateY, {
          toValue: FRAME_SIZE - 4,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: true,
        }),
      ]),
    );
    scan.start();
    return () => scan.stop();
  }, [translateY]);

  return (
    <Animated.View
      style={[styles.scanLine, { transform: [{ translateY }] }]}
    />
  );
}

// ──────────────────────────────────────────────
// Corner decoration for the scan frame
// ──────────────────────────────────────────────

function FrameCorner({ position }: { position: 'tl' | 'tr' | 'bl' | 'br' }) {
  const isTop = position === 'tl' || position === 'tr';
  const isLeft = position === 'tl' || position === 'bl';

  return (
    <View
      style={[
        styles.corner,
        isTop ? styles.cornerTop : styles.cornerBottom,
        isLeft ? styles.cornerLeft : styles.cornerRight,
      ]}
    />
  );
}

// ──────────────────────────────────────────────
// Screen
// ──────────────────────────────────────────────

export default function ScanScreen() {
  const router = useRouter();
  const { startTracking } = useApp();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const successAnim = useRef(new Animated.Value(0)).current;

  // Auto-request permission on mount
  useEffect(() => {
    if (!permission?.granted) {
      requestPermission();
    }
  }, []);

  const handleBarCodeScanned = ({ data }: { data: string }) => {
    if (scanned) return;
    setScanned(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    // Animate success overlay
    Animated.spring(successAnim, {
      toValue: 1,
      useNativeDriver: true,
      tension: 60,
      friction: 8,
    }).start();

    // Parse QR data — format: "cleanflow:truck:{truckId}"
    // Fall back to matching any truck id in the QR string
    let truckId = '';
    if (data.startsWith('cleanflow:truck:')) {
      truckId = data.split(':')[2];
    } else {
      // Try to find a matching truck id anywhere in the data
      const found = MOCK_TRUCKS.find(t => data.includes(t.id));
      truckId = found?.id ?? '';
    }

    // Demo fallback — cycle through trucks based on scan count
    if (!truckId) {
      truckId = MOCK_TRUCKS[Math.floor(Math.random() * MOCK_TRUCKS.length)].id;
    }

    const truck = MOCK_TRUCKS.find(t => t.id === truckId);
    const truckName = truck?.name ?? 'Verified Septic Truck';

    // Small delay to show success state, then navigate
    setTimeout(() => {
      startTracking(truckId);
      router.replace('/(tabs)/map');
    }, 1200);
  };

  // ── Permission not yet determined
  if (!permission) {
    return (
      <View style={styles.centered}>
        <Text style={styles.permText}>Requesting camera…</Text>
      </View>
    );
  }

  // ── Permission denied
  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.centered}>
          <Ionicons name="camera-outline" size={60} color={Colors.textLight} />
          <Text style={styles.permTitle}>Camera Access Needed</Text>
          <Text style={styles.permText}>
            CleanFlow needs camera access to scan QR codes on verified septic trucks.
          </Text>
          <TouchableOpacity style={styles.permBtn} onPress={requestPermission}>
            <Text style={styles.permBtnText}>Grant Access</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.cancelBtn} onPress={() => router.back()}>
            <Text style={styles.cancelBtnText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.container}>
      {/* Full-screen camera */}
      <CameraView
        style={StyleSheet.absoluteFillObject}
        facing="back"
        onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
      />

      {/* Dark overlay with transparent hole */}
      <View style={styles.overlay}>
        {/* Top dark strip */}
        <View style={styles.overlayTop} />

        {/* Middle row: dark | transparent frame | dark */}
        <View style={styles.overlayMiddle}>
          <View style={styles.overlaySide} />
          <View style={styles.frame}>
            {/* Corner decorations */}
            <FrameCorner position="tl" />
            <FrameCorner position="tr" />
            <FrameCorner position="bl" />
            <FrameCorner position="br" />
            {/* Animated scan line */}
            {!scanned && <ScanLine />}
          </View>
          <View style={styles.overlaySide} />
        </View>

        {/* Bottom dark strip */}
        <View style={styles.overlayBottom}>
          <Text style={styles.hint}>
            Point at the QR code on the truck driver's badge
          </Text>
        </View>
      </View>

      {/* Success overlay */}
      <Animated.View
        style={[
          styles.successOverlay,
          {
            opacity: successAnim,
            transform: [{ scale: successAnim }],
          },
        ]}
        pointerEvents="none">
        <View style={styles.successBadge}>
          <Ionicons name="checkmark-circle" size={56} color={Colors.success} />
          <Text style={styles.successText}>Truck Verified!</Text>
          <Text style={styles.successSub}>Starting live tracking…</Text>
        </View>
      </Animated.View>

      {/* Close button */}
      <View style={styles.closeArea}>
        <TouchableOpacity
          style={styles.closeBtn}
          onPress={() => router.back()}
          hitSlop={12}>
          <Ionicons name="close" size={22} color={Colors.white} />
        </TouchableOpacity>

        <View style={styles.headerTitle}>
          <Text style={styles.headerTitleText}>Scan Truck QR Code</Text>
        </View>
      </View>

      {/* Demo button — simulate a scan without real QR */}
      {!scanned && (
        <SafeAreaView style={styles.demoArea} edges={['bottom']}>
          <TouchableOpacity
            style={styles.demoBtn}
            onPress={() =>
              handleBarCodeScanned({
                data: `cleanflow:truck:${MOCK_TRUCKS[0].id}`,
              })
            }
            activeOpacity={0.85}>
            <Ionicons name="flash-outline" size={16} color={Colors.white} />
            <Text style={styles.demoBtnText}>Demo: Simulate Scan</Text>
          </TouchableOpacity>
        </SafeAreaView>
      )}
    </View>
  );
}

// ──────────────────────────────────────────────
// Styles
// ──────────────────────────────────────────────

const OVERLAY_COLOR = 'rgba(0,0,0,0.65)';
const CORNER_SIZE = 28;
const CORNER_THICK = 4;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  safeArea: { flex: 1, backgroundColor: Colors.background, justifyContent: 'center' },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 12,
    backgroundColor: Colors.background,
  },

  // Overlay
  overlay: {
    ...StyleSheet.absoluteFillObject,
    flexDirection: 'column',
  },
  overlayTop: {
    flex: 1,
    backgroundColor: OVERLAY_COLOR,
  },
  overlayMiddle: {
    flexDirection: 'row',
    height: FRAME_SIZE,
  },
  overlaySide: {
    flex: 1,
    backgroundColor: OVERLAY_COLOR,
  },
  frame: {
    width: FRAME_SIZE,
    height: FRAME_SIZE,
    overflow: 'hidden',
  },

  // Corners
  corner: {
    position: 'absolute',
    width: CORNER_SIZE,
    height: CORNER_SIZE,
    borderColor: Colors.white,
  },
  cornerTop: { top: 0, borderTopWidth: CORNER_THICK },
  cornerBottom: { bottom: 0, borderBottomWidth: CORNER_THICK },
  cornerLeft: { left: 0, borderLeftWidth: CORNER_THICK },
  cornerRight: { right: 0, borderRightWidth: CORNER_THICK },

  // Scan line
  scanLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: Colors.primary,
    opacity: 0.9,
    borderRadius: 2,
  },

  overlayBottom: {
    flex: 1,
    backgroundColor: OVERLAY_COLOR,
    alignItems: 'center',
    paddingTop: 24,
  },
  hint: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 14,
    textAlign: 'center',
    paddingHorizontal: 32,
    lineHeight: 20,
  },

  // Success
  successOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  successBadge: {
    backgroundColor: Colors.white,
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    gap: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 12,
  },
  successText: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.text,
  },
  successSub: {
    fontSize: 14,
    color: Colors.textSecondary,
  },

  // Close bar — just below the status bar
  closeArea: {
    position: 'absolute',
    top: 56,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    gap: 12,
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { flex: 1 },
  headerTitleText: {
    color: Colors.white,
    fontSize: 17,
    fontWeight: '700',
  },

  // Demo button — sits above the close button
  demoArea: {
    position: 'absolute',
    bottom: 580,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  demoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.primaryDark,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  demoBtnText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: '700',
  },

  // Permission screen
  permTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.text,
    textAlign: 'center',
  },
  permText: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  permBtn: {
    backgroundColor: Colors.black,
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 30,
    marginTop: 8,
  },
  permBtnText: {
    color: Colors.white,
    fontSize: 15,
    fontWeight: '700',
  },
  cancelBtn: {
    paddingVertical: 10,
    paddingHorizontal: 24,
  },
  cancelBtnText: {
    color: Colors.textSecondary,
    fontSize: 14,
  },
});

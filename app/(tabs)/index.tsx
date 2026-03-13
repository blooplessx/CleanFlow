import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ScreenHeader } from '@/components/wave-header';
import { Colors } from '@/constants/theme';
import { useApp } from '@/context/AppContext';

// ──────────────────────────────────────────────
// Helpers
// ──────────────────────────────────────────────

function topDistricts(
  history: ReturnType<typeof useApp>['dischargeHistory'],
): { district: string; count: number }[] {
  const counts: Record<string, number> = {};
  for (const r of history) {
    counts[r.district] = (counts[r.district] ?? 0) + 1;
  }
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([district, count]) => ({ district, count }));
}

// ──────────────────────────────────────────────
// Sub-components
// ──────────────────────────────────────────────

function ScanPromptCard({ onScan }: { onScan: () => void }) {
  return (
    <View style={styles.scanCard}>
      <Text style={styles.scanCardText}>To start scan the QR-code!</Text>
      <TouchableOpacity style={styles.scanNowBtn} onPress={onScan} activeOpacity={0.85}>
        <Text style={styles.scanNowText}>Scan Now</Text>
      </TouchableOpacity>
    </View>
  );
}

function StatSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.statSection}>
      <Text style={styles.statTitle}>{title}</Text>
      {children}
    </View>
  );
}

function RecentDischargeItem({ truckName, plantName, date }: { truckName: string; plantName: string; date: string }) {
  const formatted = new Date(date).toLocaleDateString('en-AW', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  return (
    <View style={styles.recentItem}>
      <View style={styles.recentIcon}>
        <Ionicons name="checkmark-circle" size={20} color={Colors.primaryDark} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.recentItemTitle} numberOfLines={1}>{truckName}</Text>
        <Text style={styles.recentItemSub}>{plantName} · {formatted}</Text>
      </View>
    </View>
  );
}

// ──────────────────────────────────────────────
// Screen
// ──────────────────────────────────────────────

export default function HomeScreen() {
  const router = useRouter();
  const { dischargeHistory, currentTracking } = useApp();

  const districts = useMemo(() => topDistricts(dischargeHistory), [dischargeHistory]);
  const totalDischarges = dischargeHistory.length;

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        {/* Header with wave blobs */}
        <ScreenHeader blobVariant="right" />

        {/* Active tracking banner */}
        {currentTracking && currentTracking.status === 'in_progress' && (
          <TouchableOpacity
            style={styles.activeBanner}
            onPress={() => router.push('/(tabs)/map')}
            activeOpacity={0.85}>
            <View style={styles.activeDot} />
            <Text style={styles.activeBannerText}>
              Tracking live — {currentTracking.truckName}
            </Text>
            <Ionicons name="chevron-forward" size={16} color={Colors.primaryDark} />
          </TouchableOpacity>
        )}

        {/* Scan prompt */}
        <ScanPromptCard onScan={() => router.push('/scan')} />

        {/* Total Verified Discharges */}
        <StatSection title="Total Verified Discharges">
          <Text style={styles.statValue}>
            {totalDischarges === 0
              ? '0 discharges'
              : `${totalDischarges} discharge${totalDischarges !== 1 ? 's' : ''}`}
          </Text>
        </StatSection>

        {/* Top districts */}
        <StatSection title="Districts with most Discharge Verified Discharges">
          {districts.length === 0 ? (
            <>
              <Text style={styles.districtItem}>1.</Text>
              <Text style={styles.districtItem}>2.</Text>
              <Text style={styles.districtItem}>3.</Text>
            </>
          ) : (
            districts.map((d, i) => (
              <Text key={d.district} style={styles.districtItem}>
                {i + 1}.{'  '}
                <Text style={styles.districtName}>
                  {d.district}
                </Text>
                {'  '}
                <Text style={styles.districtCount}>
                  ({d.count} discharge{d.count !== 1 ? 's' : ''})
                </Text>
              </Text>
            ))
          )}
        </StatSection>

        {/* Recent history */}
        {dischargeHistory.length > 0 && (
          <StatSection title="Your Discharge History">
            {dischargeHistory.slice(0, 5).map(record => (
              <RecentDischargeItem
                key={record.id}
                truckName={record.truckName}
                plantName={record.plantName}
                date={record.date}
              />
            ))}
          </StatSection>
        )}

        {/* Bottom padding for FAB */}
        <View style={{ height: 32 }} />
      </ScrollView>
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
  scroll: {
    flex: 1,
  },
  content: {
    paddingBottom: 16,
  },

  // Active tracking banner
  activeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primaryUltraLight,
    marginHorizontal: 20,
    marginTop: 12,
    marginBottom: 4,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.primaryLight,
    gap: 8,
  },
  activeDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primaryDark,
  },
  activeBannerText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.primaryDark,
  },

  // Scan prompt card
  scanCard: {
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 8,
    alignItems: 'flex-start',
    gap: 14,
  },
  scanCardText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.primaryDark,
  },
  scanNowBtn: {
    backgroundColor: Colors.black,
    paddingVertical: 16,
    paddingHorizontal: 40,
    borderRadius: 32,
    alignSelf: 'stretch',
    alignItems: 'center',
  },
  scanNowText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.3,
  },

  // Stat sections
  statSection: {
    marginHorizontal: 20,
    marginTop: 28,
    gap: 8,
  },
  statTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.text,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.primaryDark,
  },

  // Districts
  districtItem: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.primaryDark,
    lineHeight: 24,
  },
  districtName: {
    color: Colors.text,
    fontWeight: '700',
  },
  districtCount: {
    color: Colors.textSecondary,
    fontWeight: '400',
    fontSize: 13,
  },

  // Recent items
  recentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Colors.border,
  },
  recentIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.primaryUltraLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recentItemTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
  },
  recentItemSub: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
});

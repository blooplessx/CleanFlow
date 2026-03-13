import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React, { useState } from 'react';
import {
  Alert,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ScreenHeader } from '@/components/wave-header';
import { Colors } from '@/constants/theme';
import { MOCK_TRUCKS, TruckCompany, useApp } from '@/context/AppContext';

// ──────────────────────────────────────────────
// Availability dot + label
// ──────────────────────────────────────────────

function AvailabilityBadge({ available }: { available: boolean }) {
  return (
    <View style={styles.availabilityRow}>
      <View style={[styles.availDot, available ? styles.availDotOn : styles.availDotOff]} />
      <Text style={[styles.availText, available ? styles.availTextOn : styles.availTextOff]}>
        {available ? 'Available now' : 'Currently busy'}
      </Text>
    </View>
  );
}

// ──────────────────────────────────────────────
// Full truck card (main list)
// ──────────────────────────────────────────────

function TruckCard({ truck }: { truck: TruckCompany }) {
  const { isFavorite, toggleFavorite } = useApp();
  const fav = isFavorite(truck.id);

  const handleCall = async () => {
    const url = `tel:${truck.phone.replace(/\s+/g, '')}`;
    const supported = await Linking.canOpenURL(url);
    if (supported) {
      await Linking.openURL(url);
    } else {
      Alert.alert('Unable to call', `Please dial ${truck.phone} manually.`);
    }
  };

  const handleFavorite = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    toggleFavorite(truck.id);
  };

  return (
    <View style={[styles.card, !truck.available && styles.cardUnavailable]}>
      {/* Top row: verified + availability */}
      <View style={styles.cardTopRow}>
        <View style={styles.verifiedBadge}>
          <Ionicons name="shield-checkmark" size={12} color={Colors.primaryDark} />
          <Text style={styles.verifiedText}>Verified</Text>
        </View>
        <AvailabilityBadge available={truck.available} />
      </View>

      {/* Name */}
      <Text style={styles.cardName}>{truck.name}</Text>

      {/* Price */}
      <Text style={styles.cardPrice}>AWG. {truck.priceAWG},-</Text>

      {/* Actions */}
      <View style={styles.cardActions}>
        <TouchableOpacity
          style={[styles.favBtn, fav && styles.favBtnActive]}
          onPress={handleFavorite}
          activeOpacity={0.7}>
          <Ionicons
            name={fav ? 'heart' : 'heart-outline'}
            size={14}
            color={fav ? Colors.primaryDark : Colors.textSecondary}
          />
          <Text style={[styles.favBtnText, fav && styles.favBtnTextActive]}>
            {fav ? 'Unsave' : 'Save as favorite'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.callBtn, !truck.available && styles.callBtnDisabled]}
          onPress={handleCall}
          activeOpacity={0.85}>
          <Text style={styles.callBtnText}>Call</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ──────────────────────────────────────────────
// Screen
// ──────────────────────────────────────────────

type FilterType = 'all' | 'available';

export default function TrucksScreen() {
  const { trucks, dismissedTrucks, resetDismissed, favorites } = useApp();
  const [search, setSearch]   = useState('');
  const [filter, setFilter]   = useState<FilterType>('all');

  const favoriteTrucks = MOCK_TRUCKS.filter(t =>
    favorites.includes(t.id) &&
    (filter !== 'available' || t.available) &&
    (!search || t.name.toLowerCase().includes(search.toLowerCase())),
  );

  const visible = trucks.filter(t => {
    if (dismissedTrucks.includes(t.id)) return false;
    if (favorites.includes(t.id)) return false; // already shown in My Favorites
    if (filter === 'available' && !t.available) return false;
    if (search && !t.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const availableCount = trucks.filter(t => t.available && !dismissedTrucks.includes(t.id)).length;

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">

        {/* Wave + logo */}
        <ScreenHeader blobVariant="both" />

        {/* ── Search bar ── */}
        <View style={styles.searchWrapper}>
          <Ionicons name="search-outline" size={16} color={Colors.textLight} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search verified trucks…"
            placeholderTextColor={Colors.textLight}
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')} hitSlop={8}>
              <Ionicons name="close-circle" size={16} color={Colors.textLight} />
            </TouchableOpacity>
          )}
        </View>

        {/* ── Filter chips ── */}
        <View style={styles.filterRow}>
          <TouchableOpacity
            style={[styles.filterChip, filter === 'all' && styles.filterChipActive]}
            onPress={() => setFilter('all')}
            activeOpacity={0.75}>
            <Text style={[styles.filterChipText, filter === 'all' && styles.filterChipTextActive]}>
              All trucks
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.filterChip, filter === 'available' && styles.filterChipActive]}
            onPress={() => setFilter('available')}
            activeOpacity={0.75}>
            <View style={[styles.availDot, styles.availDotOn]} />
            <Text style={[styles.filterChipText, filter === 'available' && styles.filterChipTextActive]}>
              Available now
            </Text>
            <View style={styles.filterBadge}>
              <Text style={styles.filterBadgeText}>{availableCount}</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* ── Favorites section ── */}
        {favoriteTrucks.length > 0 && (
          <View>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>My Favorites</Text>
              <Text style={styles.sectionCount}>{favoriteTrucks.length} saved</Text>
            </View>
            {favoriteTrucks.map(truck => (
              <TruckCard key={truck.id} truck={truck} />
            ))}
          </View>
        )}

        {/* ── Section heading ── */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Verified Septic Trucks</Text>
          <Text style={styles.sectionCount}>{visible.length} shown</Text>
        </View>

        {/* ── Truck cards ── */}
        {visible.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="search" size={44} color={Colors.border} />
            <Text style={styles.emptyTitle}>No trucks found</Text>
            <Text style={styles.emptySubtitle}>
              {filter === 'available'
                ? 'No trucks are available right now.'
                : dismissedTrucks.length > 0
                  ? 'You dismissed all trucks.'
                  : 'Try a different search term.'}
            </Text>
            {(dismissedTrucks.length > 0 || filter !== 'all') && (
              <TouchableOpacity
                style={styles.resetBtn}
                onPress={() => { resetDismissed(); setFilter('all'); setSearch(''); }}>
                <Text style={styles.resetBtnText}>Show all trucks</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          visible.map(truck => <TruckCard key={truck.id} truck={truck} />)
        )}

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

// ──────────────────────────────────────────────
// Styles
// ──────────────────────────────────────────────

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  scroll:   { flex: 1 },
  content:  { paddingBottom: 16 },

  // Search
  searchWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginTop: 16,
    backgroundColor: Colors.surface,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 8,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Colors.border,
  },
  searchInput: { flex: 1, fontSize: 14, color: Colors.text },

  // Filter row
  filterRow: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginTop: 12,
    gap: 8,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  filterChipActive: {
    borderColor: Colors.primaryDark,
    backgroundColor: Colors.primaryUltraLight,
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  filterChipTextActive: {
    color: Colors.primaryDark,
  },
  filterBadge: {
    backgroundColor: Colors.primaryDark,
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  filterBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.white,
  },

  // Section headers
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 4,
  },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: Colors.text },
  sectionCount: { fontSize: 12, color: Colors.textSecondary },

  // Availability badge
  availabilityRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  availDot: { width: 7, height: 7, borderRadius: 4 },
  availDotOn:  { backgroundColor: '#34C759' },
  availDotOff: { backgroundColor: '#AAAAAA' },
  availText: { fontSize: 12, fontWeight: '600' },
  availTextOn:  { color: '#34C759' },
  availTextOff: { color: Colors.textLight },

  // Main card
  card: {
    backgroundColor: Colors.card,
    borderRadius: 18,
    marginHorizontal: 20,
    marginVertical: 8,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 10,
    elevation: 4,
  },
  cardUnavailable: { opacity: 0.65 },
  dismissBtn: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
    paddingRight: 28,
  },
  verifiedBadge: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  verifiedText: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.primaryDark,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  cardName: { fontSize: 20, fontWeight: '800', color: Colors.text, marginBottom: 6 },
  cardPrice: { fontSize: 14, fontWeight: '500', color: Colors.textSecondary, marginBottom: 16 },
  cardActions: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  favBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderRadius: 30,
    borderWidth: 1.5,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
  },
  favBtnActive: {
    borderColor: Colors.primaryLight,
    backgroundColor: Colors.primaryUltraLight,
  },
  favBtnText: { fontSize: 13, fontWeight: '600', color: Colors.textSecondary },
  favBtnTextActive: { color: Colors.primaryDark },
  callBtn: {
    backgroundColor: Colors.black,
    paddingVertical: 11,
    paddingHorizontal: 28,
    borderRadius: 30,
  },
  callBtnDisabled: { backgroundColor: Colors.textLight },
  callBtnText: { color: Colors.white, fontSize: 14, fontWeight: '700' },

  // Empty state
  emptyState: { alignItems: 'center', paddingTop: 60, paddingHorizontal: 40, gap: 8 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: Colors.text, marginTop: 8 },
  emptySubtitle: { fontSize: 14, color: Colors.textSecondary, textAlign: 'center' },
  resetBtn: {
    marginTop: 12,
    backgroundColor: Colors.primaryDark,
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: 24,
  },
  resetBtnText: { color: Colors.white, fontWeight: '600', fontSize: 14 },
});

import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Tabs, useRouter } from 'expo-router';
import React from 'react';
import {
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors } from '@/constants/theme';

// ──────────────────────────────────────────────
// Minimal SVG-free tab icons using text/emoji
// We use Expo's @expo/vector-icons (Ionicons)
// ──────────────────────────────────────────────
import { Ionicons } from '@expo/vector-icons';

type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

const TAB_CONFIG: Record<string, { active: IoniconName; inactive: IoniconName; label: string }> = {
  index:    { active: 'home',           inactive: 'home-outline',         label: 'Home'     },
  explore:  { active: 'list',           inactive: 'list-outline',         label: 'Trucks'   },
  map:      { active: 'location',       inactive: 'location-outline',     label: 'Track'    },
  settings: { active: 'person-circle', inactive: 'person-circle-outline', label: 'Account'  },
};

// ──────────────────────────────────────────────
// Custom Tab Bar
// Layout: [home] [trucks] ···[FAB]··· [map] [settings]
// ──────────────────────────────────────────────

function CustomTabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const routes = state.routes; // [index, explore, map, settings]
  const leftRoutes  = routes.slice(0, 2); // home, trucks
  const rightRoutes = routes.slice(2, 4); // map, settings

  const renderTab = (route: (typeof routes)[number], routeIndex: number) => {
    const isFocused = state.index === routeIndex;
    const config = TAB_CONFIG[route.name] ?? {
      active: 'ellipse',
      inactive: 'ellipse-outline',
      label: route.name,
    };

    const onPress = () => {
      const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
      if (!isFocused && !event.defaultPrevented) {
        navigation.navigate(route.name);
      }
    };

    return (
      <TouchableOpacity
        key={route.key}
        style={styles.tabButton}
        onPress={onPress}
        activeOpacity={0.7}>
        <Ionicons
          name={isFocused ? config.active : config.inactive}
          size={24}
          color={isFocused ? Colors.primaryDark : Colors.textLight}
        />
        <Text style={[styles.tabLabel, isFocused && styles.tabLabelActive]}>
          {config.label}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom || 12 }]}>
      {/* Floating scan FAB — sits above the tab bar */}
      <View style={styles.fabWrapper} pointerEvents="box-none">
        <TouchableOpacity
          style={styles.fab}
          onPress={() => router.push('/scan')}
          activeOpacity={0.85}>
          <Ionicons name="qr-code-outline" size={26} color={Colors.white} />
        </TouchableOpacity>
      </View>

      {/* Tab bar row */}
      <View style={styles.tabRow}>
        {/* Left two tabs */}
        <View style={styles.tabGroup}>
          {leftRoutes.map((route, i) => renderTab(route, i))}
        </View>

        {/* Centre gap behind FAB */}
        <View style={styles.tabCenterGap} />

        {/* Right two tabs */}
        <View style={styles.tabGroup}>
          {rightRoutes.map((route, i) => renderTab(route, i + 2))}
        </View>
      </View>
    </View>
  );
}

// ──────────────────────────────────────────────
// Layout
// ──────────────────────────────────────────────

export default function TabLayout() {
  return (
    <Tabs tabBar={(props) => <CustomTabBar {...props} />} screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="index"    options={{ title: 'Home'     }} />
      <Tabs.Screen name="explore"  options={{ title: 'Trucks'   }} />
      <Tabs.Screen name="map"      options={{ title: 'Track'    }} />
      <Tabs.Screen name="settings" options={{ title: 'Account' }} />
    </Tabs>
  );
}

// ──────────────────────────────────────────────
// Styles
// ──────────────────────────────────────────────

const TAB_BAR_HEIGHT = 64;
const FAB_SIZE = 58;

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.white,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Colors.border,
    // Shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 8,
  },
  tabRow: {
    flexDirection: 'row',
    height: TAB_BAR_HEIGHT,
    alignItems: 'center',
  },
  tabGroup: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  tabCenterGap: {
    width: FAB_SIZE + 16,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingVertical: 8,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '500',
    color: Colors.textLight,
  },
  tabLabelActive: {
    color: Colors.primaryDark,
    fontWeight: '700',
  },

  // FAB
  fabWrapper: {
    position: 'absolute',
    top: -(FAB_SIZE / 2) - 4,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 10,
  },
  fab: {
    width: FAB_SIZE,
    height: FAB_SIZE,
    borderRadius: FAB_SIZE / 2,
    backgroundColor: Colors.black,
    alignItems: 'center',
    justifyContent: 'center',
    // Shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 12,
  },
});

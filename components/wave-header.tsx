import { Image } from 'expo-image';
import React from 'react';
import { Dimensions, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors } from '@/constants/theme';

const W = Dimensions.get('window').width;
const BLUE = Colors.primary; // #7BC8E0

// ─────────────────────────────────────────────────────────────
// LEFT BLOB
// Traced from design screenshots:
//   • Top edge spans from (0,0) → ~80% of screen width
//   • Bottom edge is a smooth S-curve sweeping down-left
//   • Left edge descends ~78 px
// ─────────────────────────────────────────────────────────────
function LeftBlob() {
  const d = [
    `M 0 0`,
    `L ${W * 0.80} 0`,                                              // top edge →
    `C ${W * 0.73} 8,  ${W * 0.65} 20, ${W * 0.56} 34`,           // curve starts
    `C ${W * 0.47} 48, ${W * 0.37} 57, ${W * 0.26} 65`,           // mid wave
    `C ${W * 0.17} 72, ${W * 0.08} 76, 0 78`,                     // returns to left edge
    `Z`,
  ].join(' ');

  return (
    <Svg
      width={W}
      height={90}
      style={StyleSheet.absoluteFillObject as any}>
      <Path d={d} fill={BLUE} />
    </Svg>
  );
}

// ─────────────────────────────────────────────────────────────
// RIGHT BLOB
// Traced from design screenshots:
//   • Top edge spans from ~62% of screen width → right edge
//   • Left edge of blob curves down-right organically
//   • Right edge descends ~128 px
// ─────────────────────────────────────────────────────────────
function RightBlob() {
  const d = [
    `M ${W} 0`,
    `L ${W * 0.62} 0`,                                              // top edge ←
    `C ${W * 0.65} 22, ${W * 0.72} 50, ${W * 0.82} 78`,           // curve sweeps right
    `C ${W * 0.88} 96, ${W * 0.94} 112, ${W} 128`,                // arrives at right edge
    `Z`,
  ].join(' ');

  return (
    <Svg
      width={W}
      height={140}
      style={StyleSheet.absoluteFillObject as any}>
      <Path d={d} fill={BLUE} />
    </Svg>
  );
}

// ─────────────────────────────────────────────────────────────
// Wave decoration wrapper
// ─────────────────────────────────────────────────────────────

type BlobVariant = 'both' | 'left' | 'right' | 'none';

interface WaveDecorationProps {
  variant?: BlobVariant;
}

export function WaveDecoration({ variant = 'both' }: WaveDecorationProps) {
  const showLeft  = variant === 'both' || variant === 'left';
  const showRight = variant === 'both' || variant === 'right';

  return (
    <View style={styles.waveContainer} pointerEvents="none">
      {showLeft  && <LeftBlob />}
      {showRight && <RightBlob />}
    </View>
  );
}

// ─────────────────────────────────────────────────────────────
// CleanFlow logo
// ─────────────────────────────────────────────────────────────

export function CleanFlowLogo() {
  return (
    <Image
      source={require('@/assets/images/CleanFlowlogo2.png')}
      style={styles.logoImage}
      contentFit="contain"
      contentPosition="left"
    />
  );
}

// ─────────────────────────────────────────────────────────────
// Full screen header (wave + logo)
// ─────────────────────────────────────────────────────────────

interface ScreenHeaderProps {
  blobVariant?: BlobVariant;
  children?: React.ReactNode;
}

export function ScreenHeader({ blobVariant = 'both', children }: ScreenHeaderProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.screenHeaderContainer}>
      <WaveDecoration variant={blobVariant} />
      <View style={[styles.logoWrapper, { paddingTop: insets.top + 14 }]}>
        <CleanFlowLogo />
      </View>
      {children}
    </View>
  );
}

// ─────────────────────────────────────────────────────────────
// Styles
// ─────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  waveContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 140,
  },
  screenHeaderContainer: {
    position: 'relative',
    backgroundColor: '#FFFFFF',
  },
  logoWrapper: {
    paddingLeft: 24,
    paddingBottom: 12,
  },
  logoImage: {
    width: 120,
    height: 78,
  },
});

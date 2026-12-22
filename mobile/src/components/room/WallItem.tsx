import { memo, useEffect } from 'react';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { AddSlot } from './AddSlot';
import { Image, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { fonts } from '@/theme';
import { WALL_PHOTOS } from './wallPhotos';

/**
 * One decorative item on the landing page's sample wall: the React Native
 * version of the web's WallItem.jsx (polaroids, prints, quote cards, notes and
 * stickers), drawn from the same item data (wallItems.js).
 */
export type WallItemData = {
  id: string;
  type: 'polaroid' | 'print' | 'frame' | 'quote' | 'note';
  x: number;
  y: number;
  w: number;
  h?: number;
  src?: string;
  caption?: string;
  tape?: number;
  pin?: string;
  lines?: string[];
  emphasis?: string;
  byline?: string;
  size?: number;
  wash?: boolean;
  bg?: string;
  text?: string[];
  sticker?: { kind?: 'pill' | 'heart'; text?: string; color?: string; corner?: 'br' | 'bl' | 'tr' | 'tl'; tilt?: number };
};

const TAPE_COLORS = ['#e9cf9a', '#e7b1a4', '#bcd3c6', '#cfc4e6', '#f1d77e', '#d8c7b0'];
const INK = '#3a2f28';

function photo(src: string | undefined) {
  const name = src?.match(/([^/]+)\.jpg$/)?.[1];
  return name ? WALL_PHOTOS[name] : undefined;
}

function Tape({ index }: { index?: number }) {
  if (!index) return null;
  return (
    <View
      style={[styles.tape, { backgroundColor: TAPE_COLORS[index % TAPE_COLORS.length], transform: [{ rotate: `${((index * 7) % 9) - 4}deg` }] }]}
    />
  );
}

function Pin({ color }: { color?: string }) {
  if (!color) return null;
  return (
    <View style={[styles.pin, { backgroundColor: color }]}>
      <View style={styles.pinShine} />
    </View>
  );
}

function Photo({ src, height }: { src?: string; height: number }) {
  const source = photo(src);
  return source ? <Image source={source} style={{ width: '100%', height }} resizeMode="cover" /> : <View style={{ height, backgroundColor: '#ddd' }} />;
}

function Extras({ item }: { item: WallItemData }) {
  return (
    <>
      <Tape index={item.tape} />
      <Pin color={item.pin} />
    </>
  );
}

function Polaroid({ item }: { item: WallItemData }) {
  return (
    <View style={[styles.shadow, { width: item.w, backgroundColor: '#fffdf9', paddingHorizontal: 9, paddingTop: 9 }]}>
      <Photo src={item.src} height={item.h ?? item.w - 18} />
      <Text style={styles.caption} numberOfLines={1}>
        {item.caption}
      </Text>
      <Extras item={item} />
    </View>
  );
}

function Print({ item }: { item: WallItemData }) {
  return (
    <View style={[styles.shadow, { width: item.w, backgroundColor: '#fff', padding: 6 }]}>
      <Photo src={item.src} height={(item.h ?? item.w) - 12} />
      <Extras item={item} />
    </View>
  );
}

function Quote({ item }: { item: WallItemData }) {
  return (
    <View style={[styles.shadow, { width: item.w, height: item.h, backgroundColor: item.wash ? '#f5e6da' : '#faf7f1' }, styles.center]}>
      <Text style={{ fontFamily: fonts.serif, fontSize: item.size, lineHeight: (item.size ?? 18) * 1.25, color: '#2b2420', textAlign: 'center' }}>
        {item.lines?.join('\n')}
        {item.emphasis ? <Text style={{ fontFamily: fonts.serifItalic }}>{`\n${item.emphasis}`}</Text> : null}
      </Text>
      {item.byline ? <Text style={styles.byline}>{item.byline.toUpperCase()}</Text> : null}
      <Extras item={item} />
    </View>
  );
}

function Note({ item }: { item: WallItemData }) {
  return (
    <View style={[styles.shadow, styles.center, { width: item.w, height: item.h, backgroundColor: item.bg, padding: 14 }]}>
      <Text style={{ fontFamily: fonts.hand, fontSize: item.size, lineHeight: (item.size ?? 26) * 1.05, color: INK, textAlign: 'center' }}>
        {item.text?.join('\n')}
      </Text>
      <Extras item={item} />
    </View>
  );
}

const HEART = 'M24 42 C10 32 3 24 3 15 C3 8.5 8 4 14 4 C18.5 4 22 6.5 24 10 C26 6.5 29.5 4 34 4 C40 4 45 8.5 45 15 C45 24 38 32 24 42 Z';
const CORNERS: Record<string, ViewStyle> = {
  br: { right: -14, bottom: -12 },
  bl: { left: -14, bottom: -12 },
  tr: { right: -14, top: -12 },
  tl: { left: -14, top: -12 },
};

function Sticker({ sticker }: { sticker: WallItemData['sticker'] }) {
  if (!sticker) return null;
  const { kind = 'pill', text, color = '#e4502a', corner = 'br', tilt = -10 } = sticker;
  const place = CORNERS[corner];
  if (kind === 'heart') {
    return (
      <View style={[styles.sticker, place, { width: 46, height: 44, transform: [{ rotate: `${tilt}deg` }] }]}>
        <Svg width={46} height={44} viewBox="0 0 48 46">
          <Path d={HEART} fill={color} stroke="#fff" strokeWidth={4} strokeLinejoin="round" />
        </Svg>
      </View>
    );
  }
  return (
    <View style={[styles.sticker, styles.pill, place, { backgroundColor: color, transform: [{ rotate: `${tilt}deg` }] }]}>
      <Text style={styles.pillText}>{text}</Text>
    </View>
  );
}

const VIEWS = { polaroid: Polaroid, print: Print, frame: Print, quote: Quote, note: Note } as const;

const RISE = Easing.bezier(0.22, 1, 0.36, 1);

/**
 * One item on the landing wall. `demo` plays the "add a photo" demo on it:
 * 'empty' shows an empty slot being tapped, 'fill' brings the photo up into place.
 */
export const WallItem = memo(function WallItem({ item, itemScale, demo }: { item: WallItemData; itemScale: number; demo?: 'empty' | 'fill' }) {
  const rise = useSharedValue(1);
  useEffect(() => {
    if (demo === 'empty') rise.value = 0;
    else if (demo === 'fill') rise.value = withTiming(1, { duration: 900, easing: RISE });
    else rise.value = 1;
  }, [demo, rise]);
  const riseStyle = useAnimatedStyle(() => ({
    opacity: rise.value,
    transform: [{ translateY: 70 * (1 - rise.value) }, { scale: 1 + 0.05 * (1 - rise.value) }],
  }));
  const View_ = VIEWS[item.type as keyof typeof VIEWS];
  if (!View_) return null;
  return (
    <View style={{ position: 'absolute', left: item.x, top: item.y, transformOrigin: 'left top', transform: [{ scale: itemScale }], zIndex: demo ? 2 : undefined }}>
      <Animated.View style={riseStyle}>
        <View_ item={item} />
        <Sticker sticker={item.sticker} />
      </Animated.View>
      {demo === 'empty' && <AddSlot />}
    </View>
  );
});

const styles = StyleSheet.create({
  shadow: {
    shadowColor: '#28190a',
    shadowOpacity: 0.3,
    shadowRadius: 9,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  center: { alignItems: 'center', justifyContent: 'center', padding: 16 },
  caption: { fontFamily: fonts.hand, height: 38, lineHeight: 38, fontSize: 19, color: INK, textAlign: 'center' },
  byline: { marginTop: 10, fontFamily: fonts.sansMedium, fontSize: 9.5, letterSpacing: 1.7, color: '#8a7a6c' },
  tape: { position: 'absolute', top: -11, left: '50%', marginLeft: -37, width: 74, height: 22, opacity: 0.85 },
  pin: {
    position: 'absolute',
    top: 7,
    left: '50%',
    marginLeft: -6,
    zIndex: 2,
    width: 13,
    height: 13,
    borderRadius: 7,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 2,
    shadowOffset: { width: 1, height: 3 },
    elevation: 3,
  },
  pinShine: { position: 'absolute', left: 3, top: 2.5, width: 4, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.55)' },
  sticker: { position: 'absolute', zIndex: 3 },
  pill: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderWidth: 3,
    borderColor: '#fff',
    shadowColor: '#281a0f',
    shadowOpacity: 0.35,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  pillText: { fontFamily: fonts.handBold, fontSize: 17, lineHeight: 19, color: '#fff' },
});

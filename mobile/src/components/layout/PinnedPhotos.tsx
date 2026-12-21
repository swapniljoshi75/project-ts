import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { WallItem, type WallItemData } from '@/components/room/WallItem';

/**
 * A few photos from the landing page's wall, taped up behind a form, so the
 * sign-in screens feel like the same room. Decorative only.
 */
const PHOTOS: WallItemData[] = [
  { id: 'a', type: 'polaroid', src: '/wall/toddler-joy.jpg', w: 140, h: 120, caption: 'first steps', tape: 2, x: 0, y: 0 },
  { id: 'b', type: 'print', src: '/wall/couple-sunset.jpg', w: 150, h: 120, pin: '#c9584f', x: 0, y: 0, sticker: { kind: 'heart', corner: 'tr', tilt: 10 } },
  { id: 'c', type: 'note', w: 130, h: 120, bg: '#fbe0d7', size: 24, tape: 5, text: ['enjoy the', 'little things ♡'], x: 0, y: 0 },
];

export function PinnedPhotos({ top = 0, opacity = 0.9 }: { top?: number; opacity?: number }) {
  const { width } = useWindowDimensions();
  const k = Math.min(1, width / 400);
  const spots = [
    { x: -30 * k, y: 18, r: -6 },
    { x: width / 2 - 62 * k, y: -8, r: 3 },
    { x: width - 100 * k, y: 26, r: 7 },
  ];
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { top, opacity }]}>
      {PHOTOS.map((item, i) => (
        <View key={item.id} style={{ position: 'absolute', left: spots[i]!.x, top: spots[i]!.y, transform: [{ rotate: `${spots[i]!.r}deg` }] }}>
          <WallItem item={item} itemScale={0.72 * k} />
        </View>
      ))}
    </View>
  );
}

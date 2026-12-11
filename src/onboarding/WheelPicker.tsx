import React, { useEffect, useRef } from 'react';
import { NativeScrollEvent, NativeSyntheticEvent, Pressable, ScrollView, ScrollViewInstance, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';

const ITEM = 52;
const VISIBLE = 5;

/** Барабан прокрутки: выбранное значение — между розовыми линиями. */
export function WheelPicker({
  values,
  value,
  onChange,
  width = 96,
}: {
  values: number[];
  value: number;
  onChange: (v: number) => void;
  width?: number;
}) {
  const ref = useRef<ScrollViewInstance>(null);

  useEffect(() => {
    const i = Math.max(0, values.indexOf(value));
    const t = setTimeout(() => ref.current?.scrollTo({ y: i * ITEM, animated: false }), 0);
    return () => clearTimeout(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const i = Math.min(values.length - 1, Math.max(0, Math.round(e.nativeEvent.contentOffset.y / ITEM)));
    if (values[i] !== value) onChange(values[i]);
  };

  return (
    <View style={{ height: ITEM * VISIBLE, width }}>
      <View pointerEvents="none" style={styles.selection} />
      <ScrollView
        ref={ref}
        snapToInterval={ITEM}
        decelerationRate="fast"
        showsVerticalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingVertical: ITEM * 2 }}
      >
        {values.map((v, i) => {
          const selected = v === value;
          return (
            <Pressable
              key={v}
              style={styles.item}
              onPress={() => ref.current?.scrollTo({ y: i * ITEM, animated: true })}
            >
              <Text style={[styles.text, selected && styles.selectedText]}>{v}</Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  selection: {
    position: 'absolute',
    top: ITEM * 2,
    left: 8,
    right: 8,
    height: ITEM,
    borderTopWidth: 2,
    borderBottomWidth: 2,
    borderColor: colors.primary,
  },
  item: { height: ITEM, alignItems: 'center', justifyContent: 'center' },
  text: { fontSize: 26, fontWeight: '700', color: '#C9B7BF' },
  selectedText: { fontSize: 32, fontWeight: '800', color: colors.text },
});

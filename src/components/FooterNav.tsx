import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { HilolaAvatar } from '../hilola';
import { colors, shadow } from '../theme';

export interface FooterTab {
  key: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap; // без «-outline»: контурная версия берётся для неактивной вкладки
}


/**
 * Нижнее меню из трёх кнопок: вкладка слева, чат с Хилолой по центру, вкладка справа.
 * Центральная вкладка — круглый аватар Хилолы, приподнятый над панелью.
 */
export function FooterNav({
  left,
  right,
  active,
  onTab,
  center,
  bottomInset,
}: {
  left: FooterTab;
  right: FooterTab;
  active: string;
  onTab: (key: string) => void;
  center: { key: string; label: string };
  bottomInset: number;
}) {
  const tab = (tb: FooterTab) => {
    const on = active === tb.key;
    return (
      <Pressable
        key={tb.key}
        style={styles.tab}
        onPress={() => onTab(tb.key)}
        accessibilityRole="tab"
        accessibilityState={{ selected: on }}
      >
        <Ionicons
          name={(on ? tb.icon : `${tb.icon}-outline`) as keyof typeof Ionicons.glyphMap}
          size={26}
          color={on ? colors.primary : colors.text}
        />
        <Text style={[styles.label, on && { color: colors.primary }]}>{tb.label}</Text>
      </Pressable>
    );
  };

  return (
    <View style={[styles.bar, { paddingBottom: Math.max(bottomInset, 10) }]}>
      {tab(left)}
      <Pressable
        onPress={() => onTab(center.key)}
        style={styles.tab}
        accessibilityRole="tab"
        accessibilityLabel={center.label}
        accessibilityState={{ selected: active === center.key }}
      >
        {({ pressed }) => (
          <>
            <View
              style={[
                styles.center,
                active === center.key && styles.centerOn,
                pressed && { transform: [{ scale: 0.95 }] },
              ]}
            >
              <HilolaAvatar mood="welcome" size={52} />
            </View>
            <Text style={[styles.label, active === center.key && { color: colors.primary }]} numberOfLines={1}>
              {center.label}
            </Text>
          </>
        )}
      </Pressable>
      {tab(right)}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: colors.card,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 6,
    paddingHorizontal: 14,
  },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', paddingVertical: 4 },
  label: { fontSize: 12, fontWeight: '600', color: colors.text, marginTop: 4 },
  center: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginTop: -26, // приподнята над панелью
    backgroundColor: colors.card,
    borderWidth: 3,
    borderColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow,
  },
  centerOn: { borderColor: colors.primary },
});

import { Ionicons } from '@expo/vector-icons';
import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { HilolaAvatar } from '../hilola';
import { Key, t } from '../i18n';
import { FRIENDS_NEEDED, premiumActive } from '../referral';
import { useStore } from '../store';
import { colors, radius, shadow } from '../theme';

const native = Platform.OS !== 'web';

export type MenuPage = 'stats' | 'settings' | 'survey' | 'invite';

/** Открыть профиль можно с любого экрана: кнопка в шапке берёт функцию отсюда. */
export const MenuContext = createContext<() => void>(() => {});

/** Кнопка в шапке экрана: «меню» + аватар Хилолы. Открывает профиль. */
export function MenuButton() {
  const open = useContext(MenuContext);
  return (
    <Pressable
      onPress={open}
      hitSlop={8}
      style={({ pressed }) => [styles.menuBtn, pressed && { opacity: 0.7 }]}
      accessibilityRole="button"
      accessibilityLabel={t('menu.open')}
    >
      <Ionicons name="menu" size={26} color={colors.text} />
      <HilolaAvatar mood="welcome" size={38} />
    </Pressable>
  );
}

const ITEMS: { page: MenuPage; icon: keyof typeof Ionicons.glyphMap; label: Key }[] = [
  { page: 'stats', icon: 'stats-chart-outline', label: 'tab.stats' },
  { page: 'settings', icon: 'settings-outline', label: 'tab.settings' },
  { page: 'survey', icon: 'clipboard-outline', label: 'settings.survey' },
];

/**
 * Профиль: панель выезжает слева, остальной экран затемняется.
 * Нажатие на пункт закрывает панель и открывает нужный раздел.
 */
export function ProfileMenu({
  visible,
  onClose,
  onOpen,
}: {
  visible: boolean;
  onClose: () => void;
  onOpen: (page: MenuPage) => void;
}) {
  const { width } = useWindowDimensions();
  const panelWidth = width < 360 ? width - 24 : Math.min(340, Math.max(304, width * 0.82));
  const p = useRef(new Animated.Value(0)).current;
  const [mounted, setMounted] = useState(visible);

  useEffect(() => {
    if (visible) setMounted(true);
  }, [visible]);

  useEffect(() => {
    if (!mounted) return;
    Animated.timing(p, {
      toValue: visible ? 1 : 0,
      duration: 280,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: native,
    }).start(({ finished }) => {
      if (finished && !visible) setMounted(false);
    });
  }, [visible, mounted, p]);

  if (!mounted) return null;

  return (
    <Modal visible transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <SafeAreaProvider>
        <View style={styles.flex}>
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel={t('menu.close')}>
            <Animated.View style={[StyleSheet.absoluteFill, styles.dim, { opacity: p }]} />
          </Pressable>
          <Animated.View
            style={[
              styles.panel,
              {
                width: panelWidth,
                opacity: p,
                transform: [{ translateX: p.interpolate({ inputRange: [0, 1], outputRange: [-panelWidth, 0] }) }],
              },
            ]}
          >
            <Panel onClose={onClose} onOpen={onOpen} />
          </Animated.View>
        </View>
      </SafeAreaProvider>
    </Modal>
  );
}

function Panel({ onClose, onOpen }: { onClose: () => void; onOpen: (page: MenuPage) => void }) {
  const insets = useSafeAreaInsets();
  const { referral, today } = useStore();
  const active = premiumActive(referral, today);

  return (
    <ScrollView contentContainerStyle={[styles.panelBody, { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 24 }]}>
      <Pressable onPress={onClose} hitSlop={10} style={styles.close} accessibilityRole="button" accessibilityLabel={t('menu.close')}>
        <Ionicons name="menu" size={26} color={colors.primary} />
      </Pressable>

      <View style={styles.who}>
        <HilolaAvatar mood="welcome" size={46} />
        <Text style={styles.whoTitle}>{t('menu.profile')}</Text>
      </View>

      {/* Карточка Premium: подарок за приглашённых подруг */}
      <View style={styles.premium}>
        <View style={styles.premiumHead}>
          <Ionicons name="gift" size={20} color={colors.primary} />
          <Text style={styles.premiumTitle}>{active ? t('invite.cardActive') : t('invite.cardTitle')}</Text>
        </View>
        <Text style={styles.premiumSub}>
          {t('invite.cardSub', { n: referral.friends % FRIENDS_NEEDED, total: FRIENDS_NEEDED })}
        </Text>
        <Pressable
          onPress={() => onOpen('invite')}
          style={({ pressed }) => [styles.premiumBtn, pressed && { opacity: 0.85 }]}
          accessibilityRole="button"
        >
          <Text style={styles.premiumBtnText}>{t('settings.inviteBtn')}</Text>
        </Pressable>
      </View>

      <View style={styles.list}>
        {ITEMS.map((it, k) => (
          <Pressable
            key={it.page}
            onPress={() => onOpen(it.page)}
            style={({ pressed }) => [styles.tile, k > 0 && styles.tileDivider, pressed && { backgroundColor: colors.primaryFaint }]}
            accessibilityRole="button"
          >
            <Ionicons name={it.icon} size={22} color={colors.text} />
            <Text style={styles.tileText}>{t(it.label)}</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

/** Раздел из профиля: открывается на весь экран, сверху стрелка «назад» и заголовок. */
export function MenuPageView({ title, onBack, children }: { title: string; onBack: () => void; children: React.ReactNode }) {
  return (
    <Modal visible animationType="slide" onRequestClose={onBack}>
      <SafeAreaProvider>
        <PageBody title={title} onBack={onBack}>
          {children}
        </PageBody>
      </SafeAreaProvider>
    </Modal>
  );
}

function PageBody({ title, onBack, children }: { title: string; onBack: () => void; children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.flex, { backgroundColor: colors.bg }]}>
      <View style={[styles.pageBar, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={onBack} hitSlop={12} accessibilityRole="button" accessibilityLabel={t('common.back')}>
          <Ionicons name="arrow-back" size={26} color={colors.text} />
        </Pressable>
        <Text style={styles.pageTitle}>{title}</Text>
      </View>
      <View style={styles.flex}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  dim: { backgroundColor: 'rgba(42,24,32,0.24)' },
  menuBtn: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  panel: { position: 'absolute', top: 0, bottom: 0, left: 0, backgroundColor: colors.card },
  panelBody: { paddingHorizontal: 22 },
  close: { width: 40, height: 40, justifyContent: 'center' },
  who: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 16, marginBottom: 24 },
  whoTitle: { fontSize: 18, fontWeight: '800', color: colors.text },
  premium: { backgroundColor: colors.primaryFaint, borderRadius: radius.l, padding: 16, borderWidth: 1, borderColor: colors.border },
  premiumHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  premiumTitle: { flex: 1, fontSize: 16, fontWeight: '800', color: colors.text },
  premiumSub: { fontSize: 13, color: colors.textMuted, marginTop: 6 },
  premiumBtn: {
    marginTop: 12,
    height: 44,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow,
  },
  premiumBtnText: { color: colors.white, fontWeight: '800', fontSize: 15 },
  list: { marginTop: 16, borderRadius: 18, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
  tile: { height: 56, flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, backgroundColor: colors.card },
  tileDivider: { borderTopWidth: 1, borderTopColor: colors.border },
  tileText: { flex: 1, fontSize: 15, fontWeight: '600', color: colors.text },
  pageBar: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 20, paddingBottom: 8 },
  pageTitle: { fontSize: 22, fontWeight: '800', color: colors.text },
});

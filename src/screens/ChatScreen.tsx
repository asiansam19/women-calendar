import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChatAction, Intent, SUGGESTIONS, detectIntent, reply } from '../assistant';
import { MenuButton } from '../components/ProfileMenu';
import { HilolaAvatar } from '../hilola';
import { Key, t } from '../i18n';
import { useStore } from '../store';
import { colors, radius, shadow } from '../theme';

export interface ChatMsg {
  id: number;
  from: 'hilola' | 'user';
  text: string;
  actions?: ChatAction[];
  done?: boolean; // кнопки под сообщением уже нажаты
}

const ACTION_LABEL: Record<ChatAction, Key> = {
  start: 'chat.do.start',
  end: 'chat.do.end',
  log: 'chat.do.log',
};

let nextId = 1;
export const greeting = (): ChatMsg => ({ id: nextId++, from: 'hilola', text: t('chat.hello') });

/**
 * Чат с Хилолой. История живёт, пока открыто приложение (хранится в App,
 * чтобы не пропадать при переключении вкладок), и на телефон не сохраняется.
 */
export function ChatScreen({
  messages,
  setMessages,
  onOpenDay,
}: {
  messages: ChatMsg[];
  setMessages: React.Dispatch<React.SetStateAction<ChatMsg[]>>;
  onOpenDay: () => void;
}) {
  const insets = useSafeAreaInsets();
  const { forecast: f, today, islam, profile, startPeriod, endPeriod } = useStore();
  const [text, setText] = useState('');
  const [typing, setTyping] = useState(false);
  const scroll = useRef<ScrollViewInstance>(null);

  useEffect(() => {
    const id = setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 50);
    return () => clearTimeout(id);
  }, [messages.length, typing]);

  const ask = (question: string, intent: Intent) => {
    if (typing) return;
    setMessages((m) => [...m, { id: nextId++, from: 'user', text: question }]);
    setTyping(true);
    // Небольшая пауза, как будто Хилола печатает
    setTimeout(() => {
      const r = reply(intent, { f, today, islam, profile });
      setMessages((m) => [...m, { id: nextId++, from: 'hilola', text: r.text, actions: r.actions }]);
      setTyping(false);
    }, 650);
  };

  const send = () => {
    const q = text.trim();
    if (!q) return;
    setText('');
    ask(q, detectIntent(q));
  };

  const act = (msgId: number, a: ChatAction) => {
    setMessages((m) => m.map((x) => (x.id === msgId ? { ...x, done: true } : x)));
    if (a === 'log') return onOpenDay();
    if (a === 'start') startPeriod(today);
    else endPeriod(today);
    setMessages((m) => [
      ...m,
      { id: nextId++, from: 'hilola', text: t(a === 'start' ? 'chat.a.started' : 'chat.a.ended') },
    ]);
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <MenuButton />
        <View style={styles.flex}>
          <Text style={styles.name}>{t('chat.title')}</Text>
          <Text style={styles.status}>{t('chat.subtitle')}</Text>
        </View>
      </View>

      <ScrollView ref={scroll} style={styles.flex} contentContainerStyle={styles.list}>
        <Text style={styles.disclaimer}>{t('chat.disclaimer')}</Text>
        {messages.map((m) =>
          m.from === 'user' ? (
            <View key={m.id} style={[styles.bubble, styles.mine]}>
              <Text style={styles.mineText}>{m.text}</Text>
            </View>
          ) : (
            <View key={m.id} style={styles.hilolaRow}>
              <HilolaAvatar mood="welcome" size={32} />
              <View style={styles.hilolaCol}>
                <View style={[styles.bubble, styles.theirs]}>
                  <Text style={styles.theirsText}>{m.text}</Text>
                </View>
                {!!m.actions?.length && !m.done && (
                  <View style={styles.actions}>
                    {m.actions.map((a) => (
                      <Pressable
                        key={a}
                        onPress={() => act(m.id, a)}
                        style={({ pressed }) => [styles.action, pressed && { opacity: 0.85 }]}
                        accessibilityRole="button"
                      >
                        <Text style={styles.actionText}>{t(ACTION_LABEL[a])}</Text>
                      </Pressable>
                    ))}
                  </View>
                )}
              </View>
            </View>
          ),
        )}
        {typing && (
          <View style={styles.hilolaRow}>
            <HilolaAvatar mood="thinking" size={32} />
            <View style={[styles.bubble, styles.theirs]}>
              <Text style={styles.typing}>{t('chat.typing')}</Text>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Готовые вопросы */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chipsWrap}
        contentContainerStyle={styles.chips}
        keyboardShouldPersistTaps="handled"
      >
        {SUGGESTIONS.map((i) => (
          <Pressable
            key={i}
            onPress={() => ask(t(`chat.ask.${i}` as Key), i)}
            style={({ pressed }) => [styles.chip, pressed && { backgroundColor: colors.primarySoft }]}
            accessibilityRole="button"
          >
            <Text style={styles.chipText}>{t(`chat.ask.${i}` as Key)}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <View style={styles.inputRow}>
        <TextInput
          value={text}
          onChangeText={setText}
          onSubmitEditing={send}
          placeholder={t('chat.placeholder')}
          placeholderTextColor={colors.textMuted}
          style={styles.input}
          returnKeyType="send"
        />
        <Pressable
          onPress={send}
          disabled={!text.trim()}
          style={[styles.send, !text.trim() && { opacity: 0.4 }]}
          accessibilityRole="button"
          accessibilityLabel={t('chat.send')}
        >
          <Ionicons name="arrow-up" size={22} color={colors.white} />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingBottom: 10,
    backgroundColor: colors.card,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  name: { fontSize: 18, fontWeight: '800', color: colors.text },
  status: { fontSize: 12, color: colors.fertile, fontWeight: '600', marginTop: 1 },
  list: { padding: 16, gap: 10 },
  disclaimer: { fontSize: 11, lineHeight: 15, color: colors.textMuted, textAlign: 'center', marginBottom: 6, paddingHorizontal: 12 },
  bubble: { maxWidth: '82%', borderRadius: 18, paddingHorizontal: 14, paddingVertical: 10 },
  mine: { alignSelf: 'flex-end', backgroundColor: colors.primary, borderBottomRightRadius: 6 },
  mineText: { color: colors.white, fontSize: 15, lineHeight: 21 },
  hilolaRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  hilolaCol: { flex: 1, alignItems: 'flex-start' },
  theirs: { backgroundColor: colors.card, borderBottomLeftRadius: 6, maxWidth: '100%', ...shadow },
  theirsText: { color: colors.text, fontSize: 15, lineHeight: 21 },
  typing: { color: colors.textMuted, fontSize: 14, fontStyle: 'italic' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 },
  action: { backgroundColor: colors.primary, borderRadius: radius.pill, paddingHorizontal: 16, paddingVertical: 9 },
  actionText: { color: colors.white, fontWeight: '700', fontSize: 14 },
  chipsWrap: { flexGrow: 0 },
  chips: { paddingHorizontal: 16, paddingVertical: 8, gap: 8 },
  chip: {
    borderWidth: 1.5,
    borderColor: colors.primary,
    borderRadius: radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: colors.card,
  },
  chipText: { color: colors.primaryDark, fontWeight: '600', fontSize: 14 },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingBottom: 10 },
  input: {
    flex: 1,
    height: 46,
    borderRadius: radius.pill,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 18,
    fontSize: 15,
    color: colors.text,
  },
  send: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

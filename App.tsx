import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import { Modal, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { DaySheet } from './src/components/DaySheet';
import { FooterNav } from './src/components/FooterNav';
import { MenuContext, MenuPage, MenuPageView, ProfileMenu } from './src/components/ProfileMenu';
import { ISO } from './src/dates';
import { t } from './src/i18n';
import { Onboarding } from './src/onboarding/Onboarding';
import { CalendarScreen } from './src/screens/CalendarScreen';
import { ChatMsg, ChatScreen, greeting } from './src/screens/ChatScreen';
import { InviteScreen } from './src/screens/InviteScreen';
import { SettingsScreen } from './src/screens/SettingsScreen';
import { StatsScreen } from './src/screens/StatsScreen';
import { TodayScreen } from './src/screens/TodayScreen';
import { StoreProvider, useStore } from './src/store';
import { colors } from './src/theme';

/**
 * Навигация как в Foodmoney:
 *  • снизу три кнопки — «Сегодня», чат с Хилолой по центру, «Календарь»;
 *  • профиль — кнопка «меню» с аватаром в шапке, панель выезжает слева;
 *    из неё открываются статистика, настройки, анкета и приглашение подруг.
 */
type Tab = 'today' | 'chat' | 'calendar';

function Main() {
  const { onboarded, today } = useStore();
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<Tab>('today');
  // История чата живёт, пока открыто приложение
  const [messages, setMessages] = useState<ChatMsg[]>(() => [greeting()]);
  const [menu, setMenu] = useState(false);
  const [page, setPage] = useState<MenuPage | null>(null);
  const [sheet, setSheet] = useState<ISO | null>(null);

  if (!onboarded) return <Onboarding />;

  const openPage = (p: MenuPage) => {
    setMenu(false);
    setPage(p);
  };
  const closePage = () => setPage(null);

  return (
    <MenuContext.Provider value={() => setMenu(true)}>
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        <View style={{ flex: 1 }}>
          {tab === 'today' && <TodayScreen />}
          {tab === 'chat' && (
            <ChatScreen messages={messages} setMessages={setMessages} onOpenDay={() => setSheet(today)} />
          )}
          {tab === 'calendar' && <CalendarScreen />}
        </View>
        <FooterNav
          left={{ key: 'today', label: t('tab.today'), icon: 'heart' }}
          right={{ key: 'calendar', label: t('tab.calendar'), icon: 'calendar' }}
          active={tab}
          onTab={(k) => setTab(k as Tab)}
          center={{ key: 'chat', label: t('tab.chat') }}
          bottomInset={insets.bottom}
        />

        <ProfileMenu visible={menu} onClose={() => setMenu(false)} onOpen={openPage} />

        {page === 'stats' && (
          <MenuPageView title={t('tab.stats')} onBack={closePage}>
            <StatsScreen inPage />
          </MenuPageView>
        )}
        {page === 'settings' && (
          <MenuPageView title={t('tab.settings')} onBack={closePage}>
            <SettingsScreen inPage />
          </MenuPageView>
        )}
        {page === 'survey' && (
          <Modal visible animationType="slide" onRequestClose={closePage}>
            <SafeAreaProvider>
              <Onboarding mode="survey" onClose={closePage} />
            </SafeAreaProvider>
          </Modal>
        )}
        {page === 'invite' && (
          <Modal visible animationType="slide" onRequestClose={closePage}>
            <SafeAreaProvider>
              <InviteScreen onClose={closePage} />
            </SafeAreaProvider>
          </Modal>
        )}
        <DaySheet iso={sheet} onClose={() => setSheet(null)} />
      </View>
    </MenuContext.Provider>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <StatusBar style="dark" />
        <Main />
      </StoreProvider>
    </SafeAreaProvider>
  );
}

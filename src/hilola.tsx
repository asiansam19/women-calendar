import React from 'react';
import { Image, ImageStyle, StyleProp, View } from 'react-native';
import { t } from './i18n';
import { colors } from './theme';

/** Хилола — персонаж приложения. Все эмоции в одном месте. */
export const HILOLA = {
  welcome: require('../assets/hilola/welcome.png'),
  joy: require('../assets/hilola/joy.png'),
  surprise: require('../assets/hilola/surprise.png'),
  thinking: require('../assets/hilola/thinking.png'),
  support: require('../assets/hilola/support.png'),
  sadness: require('../assets/hilola/sadness.png'),
  reminder: require('../assets/hilola/reminder.png'),
  rest: require('../assets/hilola/rest.png'),
};

export type HilolaMood = keyof typeof HILOLA;

// Все картинки примерно 330×470
const RATIO = 470 / 330;

/** Хилола в полный рост заданной высоты. */
export function Hilola({ mood, height, style }: { mood: HilolaMood; height: number; style?: StyleProp<ImageStyle> }) {
  return (
    <Image
      source={HILOLA[mood]}
      style={[{ height, width: height / RATIO }, style]}
      resizeMode="contain"
      accessibilityLabel={t('hilola.name')}
    />
  );
}

/** Круглый аватар: лицо Хилолы в круге. */
export function HilolaAvatar({ mood, size, bg = colors.primarySoft }: { mood: HilolaMood; size: number; bg?: string }) {
  const w = size * 1.5;
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, overflow: 'hidden', backgroundColor: bg }}>
      <Image
        source={HILOLA[mood]}
        style={{ width: w, height: w * RATIO, marginLeft: -(w - size) / 2, marginTop: size * 0.04 }}
        resizeMode="contain"
      />
    </View>
  );
}

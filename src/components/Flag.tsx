import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

/**
 * Флажки языков. Нарисованы векторно, а не эмодзи: эмодзи-флаги
 * на части устройств (например, в Windows) показываются буквами «UZ», «RU».
 */
function Uzbekistan() {
  // Звёзды: 3 + 4 + 5 справа от полумесяца
  const stars: [number, number][] = [];
  [[3, 11], [4, 20], [5, 29]].forEach(([n, y]) => {
    for (let i = 0; i < n; i++) stars.push([104 - i * 9, y]);
  });
  return (
    <Svg width="100%" height="100%" viewBox="0 0 250 125" preserveAspectRatio="xMinYMid slice">
      <Rect width="250" height="125" fill="#FFFFFF" />
      <Rect width="250" height="40" fill="#0099B5" />
      <Rect y="40" width="250" height="3" fill="#CE1126" />
      <Rect y="82" width="250" height="3" fill="#CE1126" />
      <Rect y="85" width="250" height="40" fill="#1EB53A" />
      <Circle cx="40" cy="20" r="14" fill="#FFFFFF" />
      <Circle cx="46" cy="20" r="12" fill="#0099B5" />
      {stars.map(([x, y], i) => (
        <Circle key={i} cx={x} cy={y} r="2.4" fill="#FFFFFF" />
      ))}
    </Svg>
  );
}

function Russia() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 9 6" preserveAspectRatio="xMidYMid slice">
      <Rect width="9" height="2" fill="#FFFFFF" />
      <Rect y="2" width="9" height="2" fill="#0039A6" />
      <Rect y="4" width="9" height="2" fill="#D52B1E" />
    </Svg>
  );
}

function UnitedKingdom() {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 60 30" preserveAspectRatio="xMidYMid slice">
      <Rect width="60" height="30" fill="#012169" />
      <Path d="M0,0 L60,30 M60,0 L0,30" stroke="#FFFFFF" strokeWidth="6" />
      <Path d="M0,0 L60,30 M60,0 L0,30" stroke="#C8102E" strokeWidth="2" />
      <Path d="M30,0 V30 M0,15 H60" stroke="#FFFFFF" strokeWidth="10" />
      <Path d="M30,0 V30 M0,15 H60" stroke="#C8102E" strokeWidth="6" />
    </Svg>
  );
}

const FLAGS: Record<string, () => React.JSX.Element> = { uz: Uzbekistan, ru: Russia, en: UnitedKingdom };

/** Флажок языка высотой size (ширина — в 1,5 раза больше). */
export function Flag({ code, size = 20 }: { code: string; size?: number }) {
  const Draw = FLAGS[code];
  if (!Draw) return null;
  return (
    <View
      style={{
        width: size * 1.5,
        height: size,
        borderRadius: size * 0.2,
        overflow: 'hidden',
        borderWidth: 0.5,
        borderColor: 'rgba(0,0,0,0.12)',
      }}
    >
      <Draw />
    </View>
  );
}

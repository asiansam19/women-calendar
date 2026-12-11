import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { colors } from '../theme';

const polar = (c: number, r: number, deg: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return { x: c + r * Math.cos(a), y: c + r * Math.sin(a) };
};

const arc = (c: number, r: number, from: number, to: number) => {
  const s = polar(c, r, from);
  const e = polar(c, r, to);
  const large = to - from > 180 ? 1 : 0;
  return `M ${s.x} ${s.y} A ${r} ${r} 0 ${large} 1 ${e.x} ${e.y}`;
};

/**
 * Кольцо цикла: розовым — месячные, бирюзовым — фертильное окно,
 * точкой — овуляция, белым маркером — сегодняшний день.
 */
export function CycleRing({
  size,
  cycleLength,
  periodLength,
  cycleDay,
  children,
}: {
  size: number;
  cycleLength: number;
  periodLength: number;
  cycleDay: number | null;
  children?: React.ReactNode;
}) {
  const stroke = 18;
  const c = size / 2;
  const r = c - stroke / 2 - 6;
  const per = 360 / cycleLength;
  const gap = Math.min(1.5, per * 0.2);
  const dayArc = (fromDay: number, toDay: number) =>
    arc(c, r, (fromDay - 1) * per + gap, toDay * per - gap);

  const ovDay = cycleLength - 13; // день цикла овуляции
  const fertFrom = Math.max(periodLength + 1, ovDay - 5);
  const fertTo = Math.min(cycleLength, ovDay + 1);
  const ov = polar(c, r, (ovDay - 0.5) * per);

  const marker =
    cycleDay != null ? polar(c, r, (Math.min(cycleDay, cycleLength) - 0.5) * per) : null;

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        <Circle cx={c} cy={c} r={r} stroke={colors.primarySoft} strokeWidth={stroke} fill="none" />
        <Path d={dayArc(1, periodLength)} stroke={colors.primary} strokeWidth={stroke} fill="none" strokeLinecap="round" />
        {fertTo > fertFrom && (
          <Path d={dayArc(fertFrom, fertTo)} stroke={colors.fertile} strokeOpacity={0.55} strokeWidth={stroke} fill="none" strokeLinecap="round" />
        )}
        <Circle cx={ov.x} cy={ov.y} r={stroke / 2 - 1} fill={colors.fertile} />
        {marker && (
          <Circle cx={marker.x} cy={marker.y} r={stroke / 2 + 5} fill={colors.white} stroke={colors.text} strokeWidth={3} />
        )}
      </Svg>
      {children}
    </View>
  );
}

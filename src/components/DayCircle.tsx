import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { DayKind } from '../cycle';
import { colors } from '../theme';

/** Кружок дня с раскраской по фазе — один вид и в календаре, и в полосе недели. */
export function DayCircle({
  day,
  kind,
  isToday,
  hasLog,
  size = 40,
  editing,
}: {
  day: number;
  kind: DayKind;
  isToday?: boolean;
  hasLog?: boolean;
  size?: number;
  editing?: boolean;
}) {
  const box: any[] = [styles.circle, { width: size, height: size, borderRadius: size / 2 }];
  let textColor = colors.text;

  if (editing) {
    box.push(kind === 'period' ? styles.period : styles.editEmpty);
    if (kind === 'period') textColor = colors.white;
  } else if (kind === 'period') {
    box.push(styles.period);
    textColor = colors.white;
  } else if (kind === 'predicted') {
    box.push(styles.predicted);
    textColor = colors.primaryDark;
  } else if (kind === 'ovulation') {
    box.push(styles.ovulation);
    textColor = colors.fertile;
  } else if (kind === 'fertile') {
    box.push(styles.fertile);
    textColor = colors.fertile;
  }
  if (isToday && kind !== 'period') box.push(styles.today);

  return (
    <View style={{ alignItems: 'center' }}>
      <View style={box}>
        <Text style={[styles.text, { color: textColor }, isToday && { fontWeight: '800' }]}>{day}</Text>
      </View>
      <View style={[styles.dot, { backgroundColor: hasLog ? colors.primary : 'transparent' }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  circle: { alignItems: 'center', justifyContent: 'center' },
  text: { fontSize: 15, fontWeight: '600' },
  period: { backgroundColor: colors.primary },
  predicted: { borderWidth: 1.5, borderStyle: 'dashed', borderColor: colors.primary, backgroundColor: colors.primaryFaint },
  fertile: { backgroundColor: colors.fertileSoft },
  ovulation: { backgroundColor: colors.fertileSoft, borderWidth: 2, borderColor: colors.fertile },
  today: { borderWidth: 2, borderColor: colors.text, borderStyle: 'solid' },
  editEmpty: { borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.card },
  dot: { width: 5, height: 5, borderRadius: 3, marginTop: 3 },
});

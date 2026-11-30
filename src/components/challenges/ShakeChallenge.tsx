// Путь: src/components/challenges/ShakeChallenge.tsx
import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { accelerometer, setUpdateIntervalForType, SensorTypes } from 'react-native-sensors';
import { useTheme } from '../../theme/ThemeContext';

interface Props {
  variant: string;
  onComplete: () => void;
}

export const ShakeChallenge: React.FC<Props> = ({ variant, onComplete }) => {
  const { colors } = useTheme();
  const targetCount = variant.includes('25') ? 25 : variant.includes('10') ? 10 : 15;
  const threshold = variant.includes('hard') ? 2.4 : 1.7;

  const [count, setCount] = useState(0);
  const lastShakeRef = useRef(0);
  const completedRef = useRef(false);

  useEffect(() => {
    setUpdateIntervalForType(SensorTypes.accelerometer, 80);

    const subscription = accelerometer.subscribe(({ x, y, z }) => {
      if (completedRef.current) return;

      // Модуль вектора ускорения в единицах g
      const gForce = Math.sqrt(x * x + y * y + z * z) / 9.81;
      const now = Date.now();

      if (gForce > threshold && now - lastShakeRef.current > 220) {
        lastShakeRef.current = now;
        setCount((prev) => {
          const next = prev + 1;
          if (next >= targetCount && !completedRef.current) {
            completedRef.current = true;
            setTimeout(onComplete, 200);
          }
          return next;
        });
      }
    });

    return () => subscription.unsubscribe();
  }, [targetCount, threshold, onComplete]);

  const progress = Math.min(100, Math.round((count / targetCount) * 100));

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Text style={[styles.title, { color: colors.text }]}>Энергично потряси телефон!</Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        {variant.includes('hard')
          ? 'Нужны сильные встряхивания'
          : 'Тряси смартфон до заполнения шкалы'}
      </Text>

      <Text style={[styles.counter, { color: colors.primary }]}>
        {count} / {targetCount}
      </Text>

      <View style={[styles.progressBg, { backgroundColor: colors.background }]}>
        <View
          style={[
            styles.progressFill,
            { backgroundColor: colors.primary, width: `${progress}%` },
          ]}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: { padding: 24, borderRadius: 24, borderWidth: 1, alignItems: 'center' },
  title: { fontSize: 20, fontWeight: '800', marginBottom: 6, textAlign: 'center' },
  subtitle: { fontSize: 13, textAlign: 'center', marginBottom: 22 },
  counter: { fontSize: 48, fontWeight: '900', marginBottom: 20 },
  progressBg: { width: '100%', height: 18, borderRadius: 9, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 9 },
});

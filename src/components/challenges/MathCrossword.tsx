// Путь: src/components/challenges/MathCrossword.tsx
import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';

interface Props {
  variant: string;
  onComplete: () => void;
}

interface PuzzleData {
  a: number;
  b: number;
  c: number;
  d: number;
  row1Sum: number;
  row2Sum: number;
  col1Sum: number;
  col2Sum: number;
}

export const MathCrossword: React.FC<Props> = ({ variant, onComplete }) => {
  const { colors } = useTheme();
  const [puzzle, setPuzzle] = useState<PuzzleData | null>(null);
  const [inA, setInA] = useState('');
  const [inD, setInD] = useState('');
  const [error, setError] = useState(false);

  useEffect(() => {
    const max = variant.includes('hard') ? 25 : variant.includes('medium') ? 15 : 9;
    const a = Math.floor(Math.random() * max) + 2;
    const b = Math.floor(Math.random() * max) + 2;
    const c = Math.floor(Math.random() * max) + 2;
    const d = Math.floor(Math.random() * max) + 2;

    setPuzzle({
      a,
      b,
      c,
      d,
      row1Sum: a + b,
      row2Sum: c + d,
      col1Sum: a + c,
      col2Sum: b + d,
    });
    setInA('');
    setInD('');
    setError(false);
  }, [variant]);

  if (!puzzle) return null;

  const handleCheck = () => {
    if (parseInt(inA, 10) === puzzle.a && parseInt(inD, 10) === puzzle.d) {
      onComplete();
    } else {
      setError(true);
    }
  };

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Text style={[styles.title, { color: colors.text }]}>Числовой кроссворд</Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        Впиши пропущенные числа, чтобы сошлись суммы по горизонтали и вертикали
      </Text>

      {/* Строка 1: [A] + [B] = [row1Sum] */}
      <View style={styles.row}>
        <TextInput
          style={[
            styles.inputCell,
            {
              backgroundColor: colors.background,
              color: colors.primary,
              borderColor: error ? '#EF4444' : colors.primary,
            },
          ]}
          value={inA}
          onChangeText={(t) => {
            setError(false);
            setInA(t.replace(/[^0-9]/g, ''));
          }}
          keyboardType="number-pad"
          placeholder="?"
          placeholderTextColor={colors.textSecondary}
        />
        <Text style={[styles.op, { color: colors.text }]}>+</Text>
        <View style={[styles.fixedCell, { backgroundColor: colors.background }]}>
          <Text style={[styles.cellText, { color: colors.text }]}>{puzzle.b}</Text>
        </View>
        <Text style={[styles.op, { color: colors.text }]}>=</Text>
        <View style={[styles.resultCell, { backgroundColor: colors.primary + '22' }]}>
          <Text style={[styles.cellText, { color: colors.primary }]}>{puzzle.row1Sum}</Text>
        </View>
      </View>

      {/* Строка знаков по вертикали */}
      <View style={styles.row}>
        <View style={styles.vOpBox}><Text style={[styles.op, { color: colors.text }]}>+</Text></View>
        <View style={styles.spacer} />
        <View style={styles.vOpBox}><Text style={[styles.op, { color: colors.text }]}>+</Text></View>
        <View style={styles.spacer} />
        <View style={styles.vOpBox} />
      </View>

      {/* Строка 2: [C] + [D] = [row2Sum] */}
      <View style={styles.row}>
        <View style={[styles.fixedCell, { backgroundColor: colors.background }]}>
          <Text style={[styles.cellText, { color: colors.text }]}>{puzzle.c}</Text>
        </View>
        <Text style={[styles.op, { color: colors.text }]}>+</Text>
        <TextInput
          style={[
            styles.inputCell,
            {
              backgroundColor: colors.background,
              color: colors.primary,
              borderColor: error ? '#EF4444' : colors.primary,
            },
          ]}
          value={inD}
          onChangeText={(t) => {
            setError(false);
            setInD(t.replace(/[^0-9]/g, ''));
          }}
          keyboardType="number-pad"
          placeholder="?"
          placeholderTextColor={colors.textSecondary}
        />
        <Text style={[styles.op, { color: colors.text }]}>=</Text>
        <View style={[styles.resultCell, { backgroundColor: colors.primary + '22' }]}>
          <Text style={[styles.cellText, { color: colors.primary }]}>{puzzle.row2Sum}</Text>
        </View>
      </View>

      {/* Строка знаков "=" по вертикали */}
      <View style={styles.row}>
        <View style={styles.vOpBox}><Text style={[styles.op, { color: colors.text }]}>=</Text></View>
        <View style={styles.spacer} />
        <View style={styles.vOpBox}><Text style={[styles.op, { color: colors.text }]}>=</Text></View>
        <View style={styles.spacer} />
        <View style={styles.vOpBox} />
      </View>

      {/* Строка итогов по столбцам */}
      <View style={styles.row}>
        <View style={[styles.resultCell, { backgroundColor: colors.primary + '22' }]}>
          <Text style={[styles.cellText, { color: colors.primary }]}>{puzzle.col1Sum}</Text>
        </View>
        <View style={styles.spacer} />
        <View style={[styles.resultCell, { backgroundColor: colors.primary + '22' }]}>
          <Text style={[styles.cellText, { color: colors.primary }]}>{puzzle.col2Sum}</Text>
        </View>
        <View style={styles.spacer} />
        <View style={styles.vOpBox} />
      </View>

      {error && (
        <Text style={styles.errorText}>Неверно, пересчитай суммы!</Text>
      )}

      <TouchableOpacity
        onPress={handleCheck}
        style={[styles.btn, { backgroundColor: colors.primary }]}
      >
        <Text style={styles.btnText}>Проверить</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  card: { padding: 20, borderRadius: 24, borderWidth: 1, alignItems: 'center' },
  title: { fontSize: 20, fontWeight: '800', marginBottom: 6 },
  subtitle: { fontSize: 13, textAlign: 'center', marginBottom: 18 },
  row: { flexDirection: 'row', alignItems: 'center', marginVertical: 3 },
  inputCell: {
    width: 54,
    height: 54,
    borderRadius: 14,
    borderWidth: 2,
    textAlign: 'center',
    fontSize: 20,
    fontWeight: '800',
  },
  fixedCell: {
    width: 54,
    height: 54,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  resultCell: {
    width: 54,
    height: 54,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cellText: { fontSize: 20, fontWeight: '800' },
  op: { fontSize: 20, fontWeight: '800', width: 26, textAlign: 'center' },
  vOpBox: { width: 54, alignItems: 'center' },
  spacer: { width: 26 },
  errorText: { color: '#EF4444', fontWeight: '700', marginTop: 12 },
  btn: {
    marginTop: 18,
    paddingVertical: 14,
    paddingHorizontal: 36,
    borderRadius: 16,
  },
  btnText: { color: '#FFF', fontWeight: '800', fontSize: 16 },
});

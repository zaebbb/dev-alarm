// Путь: src/components/challenges/MiniGamesPack.tsx
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { ChallengeType } from '../../types/alarm';

interface Props {
  type: ChallengeType;
  variant: string;
  onComplete: () => void;
}

export const MiniGamesPack: React.FC<Props> = ({ type, variant, onComplete }) => {
  const { colors } = useTheme();

  if (type === 'MATH_SIMPLE') return <MathSimpleGame variant={variant} onComplete={onComplete} colors={colors} />;
  if (type === 'CAPTCHA_TEXT') return <CaptchaGame variant={variant} onComplete={onComplete} colors={colors} />;
  if (type === 'MEMORY_GRID') return <MemoryGridGame variant={variant} onComplete={onComplete} colors={colors} />;
  if (type === 'STROOP_COLOR') return <StroopColorGame variant={variant} onComplete={onComplete} colors={colors} />;
  if (type === 'NUMBER_ORDER') return <NumberOrderGame variant={variant} onComplete={onComplete} colors={colors} />;
  return <OddOneOutGame variant={variant} onComplete={onComplete} colors={colors} />;
};

// 1. Математический пример
const MathSimpleGame = ({ variant, onComplete, colors }: any) => {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState(0);
  const [input, setInput] = useState('');
  const [err, setErr] = useState(false);

  useEffect(() => {
    const a = Math.floor(Math.random() * 25) + 12;
    const b = Math.floor(Math.random() * 19) + 6;
    const c = Math.floor(Math.random() * 9) + 2;

    if (variant === 'mul_div') {
      setQuestion(`${b} × ${c} = ?`);
      setAnswer(b * c);
    } else if (variant === 'mixed_2step') {
      setQuestion(`(${a} + ${b}) × ${c} = ?`);
      setAnswer((a + b) * c);
    } else {
      setQuestion(`${a} + ${b} = ?`);
      setAnswer(a + b);
    }
  }, [variant]);

  const check = () => {
    if (parseInt(input, 10) === answer) onComplete();
    else setErr(true);
  };

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Text style={[styles.title, { color: colors.text }]}>Реши пример</Text>
      <Text style={[styles.bigCode, { color: colors.primary }]}>{question}</Text>
      <TextInput
        style={[styles.input, { backgroundColor: colors.background, color: colors.text, borderColor: err ? '#EF4444' : colors.border }]}
        value={input}
        onChangeText={(t) => { setErr(false); setInput(t.replace(/[^0-9-]/g, '')); }}
        keyboardType="number-pad"
        placeholder="Ответ"
        placeholderTextColor={colors.textSecondary}
      />
      <TouchableOpacity onPress={check} style={[styles.btn, { backgroundColor: colors.primary }]}>
        <Text style={styles.btnText}>Ответить</Text>
      </TouchableOpacity>
    </View>
  );
};

// 2. Капча
const CaptchaGame = ({ variant, onComplete, colors }: any) => {
  const [code, setCode] = useState('');
  const [expected, setExpected] = useState('');
  const [input, setInput] = useState('');
  const [err, setErr] = useState(false);

  useEffect(() => {
    const chars = variant === 'digits_only_6' ? '0123456789' : 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const len = variant === 'digits_only_6' ? 6 : variant === 'reverse_4' ? 4 : 5;
    let res = '';
    for (let i = 0; i < len; i++) {
      res += chars[Math.floor(Math.random() * chars.length)];
    }
    setCode(res);
    setExpected(variant === 'reverse_4' ? res.split('').reverse().join('') : res);
  }, [variant]);

  const check = () => {
    if (input.trim().toUpperCase() === expected) onComplete();
    else setErr(true);
  };

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Text style={[styles.title, { color: colors.text }]}>
        {variant === 'reverse_4' ? 'Введи код ЗАДОМ НАПЕРЁД' : 'Введи проверочный код'}
      </Text>
      <Text style={[styles.bigCode, { color: colors.primary, letterSpacing: 6 }]}>{code}</Text>
      <TextInput
        style={[styles.input, { backgroundColor: colors.background, color: colors.text, borderColor: err ? '#EF4444' : colors.border }]}
        value={input}
        onChangeText={(t) => { setErr(false); setInput(t); }}
        autoCapitalize="characters"
        placeholder="Ввод..."
        placeholderTextColor={colors.textSecondary}
      />
      <TouchableOpacity onPress={check} style={[styles.btn, { backgroundColor: colors.primary }]}>
        <Text style={styles.btnText}>Подтвердить</Text>
      </TouchableOpacity>
    </View>
  );
};

// 3. Память матрицы
const MemoryGridGame = ({ variant, onComplete, colors }: any) => {
  const gridSize = variant.includes('3x3') ? 3 : 4;
  const targetTiles = variant.includes('6tiles') ? 6 : variant.includes('5tiles') ? 5 : 4;
  const totalCells = gridSize * gridSize;

  const [targets, setTargets] = useState<number[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [showing, setShowing] = useState(true);

  const startRound = useCallback(() => {
    const indices = Array.from({ length: totalCells }, (_, i) => i)
      .sort(() => Math.random() - 0.5)
      .slice(0, targetTiles);
    setTargets(indices);
    setSelected([]);
    setShowing(true);
    setTimeout(() => setShowing(false), 1800);
  }, [targetTiles, totalCells]);

  useEffect(() => {
    startRound();
  }, [startRound, variant]);

  const handleTap = (idx: number) => {
    if (showing || selected.includes(idx)) return;
    if (!targets.includes(idx)) {
      startRound();
      return;
    }
    const next = [...selected, idx];
    setSelected(next);
    if (next.length === targets.length) {
      setTimeout(onComplete, 250);
    }
  };

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Text style={[styles.title, { color: colors.text }]}>
        {showing ? 'Запомни фиолетовые плитки!' : 'Открой запомненные плитки'}
      </Text>
      <View style={{ width: 220, flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginTop: 12 }}>
        {Array.from({ length: totalCells }).map((_, idx) => {
          const isLit = (showing && targets.includes(idx)) || selected.includes(idx);
          const cellDim = gridSize === 3 ? 64 : 48;
          return (
            <TouchableOpacity
              key={idx}
              onPress={() => handleTap(idx)}
              style={{
                width: cellDim,
                height: cellDim,
                borderRadius: 12,
                backgroundColor: isLit ? colors.primary : colors.background,
                borderWidth: 1,
                borderColor: colors.border,
              }}
            />
          );
        })}
      </View>
    </View>
  );
};

// 4. Тест Струпа
const StroopColorGame = ({ variant, onComplete, colors }: any) => {
  const totalRounds = variant.includes('5') ? 5 : 3;
  const palette = [
    { name: 'КРАСНЫЙ', hex: '#EF4444' },
    { name: 'СИНИЙ', hex: '#3B82F6' },
    { name: 'ЗЕЛЁНЫЙ', hex: '#10B981' },
    { name: 'ФИОЛЕТОВЫЙ', hex: '#8B5CF6' },
  ];

  const [round, setRound] = useState(1);
  const [wordIdx, setWordIdx] = useState(0);
  const [colorIdx, setColorIdx] = useState(1);

  const nextQuestion = useCallback(() => {
    const w = Math.floor(Math.random() * palette.length);
    let c = Math.floor(Math.random() * palette.length);
    if (c === w) c = (w + 1) % palette.length;
    setWordIdx(w);
    setColorIdx(c);
  }, [palette.length]);

  useEffect(() => {
    nextQuestion();
  }, [nextQuestion]);

  const handleChoice = (idx: number) => {
    if (idx === colorIdx) {
      if (round >= totalRounds) onComplete();
      else {
        setRound((r) => r + 1);
        nextQuestion();
      }
    } else {
      setRound(1);
      nextQuestion();
    }
  };

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Text style={[styles.title, { color: colors.text }]}>
        Выбери ЦВЕТ текста ({round}/{totalRounds})
      </Text>
      <Text style={[styles.bigCode, { color: palette[colorIdx].hex, marginVertical: 16 }]}>
        {palette[wordIdx].name}
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
        {palette.map((p, idx) => (
          <TouchableOpacity
            key={p.name}
            onPress={() => handleChoice(idx)}
            style={[styles.choiceBtn, { backgroundColor: colors.background, borderColor: colors.border }]}
          >
            <Text style={{ color: colors.text, fontWeight: '700' }}>{p.name}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

// 5. Порядок чисел
const NumberOrderGame = ({ variant, onComplete, colors }: any) => {
  const isDesc = variant === 'desc_9_to_1';
  const baseNums = useMemo(
  () =>
    variant === 'even_2_to_18'
      ? Array.from({ length: 9 }, (_, i) => (i + 1) * 2)
      : Array.from({ length: 9 }, (_, i) => i + 1),
  [variant]
);


  const ordered = isDesc ? [...baseNums].reverse() : baseNums;

  const [shuffled, setShuffled] = useState<number[]>([]);
  const [step, setStep] = useState(0);

  useEffect(() => {
    setShuffled([...baseNums].sort(() => Math.random() - 0.5));
    setStep(0);
  }, [baseNums, variant]);

  const handlePress = (num: number) => {
    if (num === ordered[step]) {
      const nextStep = step + 1;
      setStep(nextStep);
      if (nextStep === ordered.length) onComplete();
    }
  };

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Text style={[styles.title, { color: colors.text }]}>
        {isDesc ? 'Нажми от 9 до 1' : variant === 'even_2_to_18' ? 'Чётные по возрастанию' : 'Нажми от 1 до 9'}
      </Text>
      <View style={{ width: 220, flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginTop: 14 }}>
        {shuffled.map((num) => {
          const done = ordered.slice(0, step).includes(num);
          return (
            <TouchableOpacity
              key={num}
              disabled={done}
              onPress={() => handlePress(num)}
              style={{
                width: 64,
                height: 64,
                borderRadius: 14,
                justifyContent: 'center',
                alignItems: 'center',
                backgroundColor: done ? colors.primary : colors.background,
                borderWidth: 1,
                borderColor: colors.border,
              }}
            >
              <Text style={{ fontSize: 20, fontWeight: '800', color: done ? '#FFF' : colors.text }}>
                {num}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

// 6. Найди лишний символ 5x5
const OddOneOutGame = ({ variant, onComplete, colors }: any) => {
  const pairs: Record<string, [string, string]> = {
    symbols_5x5: ['O', '0'],
    numbers_5x5: ['6', '9'],
    arrows_5x5: ['↑', '↓'],
  };
  const [normal, odd] = pairs[variant] || ['O', '0'];
  const [oddIdx, setOddIdx] = useState(0);

  useEffect(() => {
    setOddIdx(Math.floor(Math.random() * 25));
  }, [variant]);

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Text style={[styles.title, { color: colors.text }]}>Найди лишний символ ({odd})</Text>
      <View style={{ width: 240, flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'center', marginTop: 14 }}>
        {Array.from({ length: 25 }).map((_, idx) => (
          <TouchableOpacity
            key={idx}
            onPress={() => idx === oddIdx && onComplete()}
            style={{
              width: 42,
              height: 42,
              borderRadius: 10,
              justifyContent: 'center',
              alignItems: 'center',
              backgroundColor: colors.background,
              borderWidth: 1,
              borderColor: colors.border,
            }}
          >
            <Text style={{ fontSize: 18, fontWeight: '800', color: colors.text }}>
              {idx === oddIdx ? odd : normal}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: { padding: 20, borderRadius: 24, borderWidth: 1, alignItems: 'center' },
  title: { fontSize: 19, fontWeight: '800', textAlign: 'center', marginBottom: 8 },
  bigCode: { fontSize: 32, fontWeight: '900', marginVertical: 12 },
  input: {
    width: 180,
    height: 52,
    borderRadius: 14,
    borderWidth: 2,
    textAlign: 'center',
    fontSize: 22,
    fontWeight: '800',
  },
  btn: { marginTop: 16, paddingVertical: 13, paddingHorizontal: 32, borderRadius: 14 },
  btnText: { color: '#FFF', fontWeight: '800', fontSize: 16 },
  choiceBtn: { paddingVertical: 12, paddingHorizontal: 16, borderRadius: 12, borderWidth: 1, minWidth: 120, alignItems: 'center' },
});

export const CaptchaChallenge = (props: any) => (
  <MiniGamesPack type="CAPTCHA_TEXT" variant={props.variant || props.task?.variant} onComplete={props.onComplete} />
);
export const MemoryMatrixChallenge = (props: any) => (
  <MiniGamesPack type="MEMORY_GRID" variant={props.variant || props.task?.variant} onComplete={props.onComplete} />
);
export const StroopChallenge = (props: any) => (
  <MiniGamesPack type="STROOP_COLOR" variant={props.variant || props.task?.variant} onComplete={props.onComplete} />
);
export const OrderNumbersChallenge = (props: any) => (
  <MiniGamesPack type="NUMBER_ORDER" variant={props.variant || props.task?.variant} onComplete={props.onComplete} />
);
export const OddOneOutChallenge = (props: any) => (
  <MiniGamesPack type="ODD_ONE_OUT" variant={props.variant || props.task?.variant} onComplete={props.onComplete} />
);

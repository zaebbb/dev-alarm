// Путь: src/components/challenges/ExtraChallenges.tsx
import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { ChallengeConfig } from '../../types/alarm';

interface Props {
  config: ChallengeConfig;
  onComplete: () => void;
}

export const ExtraChallenges: React.FC<Props> = ({ config, onComplete }) => {
  const { colors } = useTheme();
  const [error, setError] = useState(false);

  const triggerError = () => {
    setError(true);
    setTimeout(() => setError(false), 700);
  };

  // ==========================================
  // 1. ЧИСЛОВОЙ РЯД (SEQUENCE)
  // ==========================================
  const [seqData, setSeqData] = useState({ items: [] as (number | string)[], answer: 0 });
  const [seqInput, setSeqInput] = useState('');

  useEffect(() => {
    if (config.type  !== 'NUMBER_SEQUENCE') return;
    setSeqInput('');

    if (config.variant === 'seq_arith') {
      const start = Math.floor(Math.random() * 15) + 2;
      const step = Math.floor(Math.random() * 8) + 3;
      const arr = [start, start + step, start + step * 2, start + step * 3, start + step * 4];
      setSeqData({ items: [arr[0], arr[1], arr[2], arr[3], '?'], answer: arr[4] });
    } else if (config.variant === 'seq_geom') {
      const start = Math.floor(Math.random() * 3) + 2;
      const mult = Math.random() > 0.5 ? 2 : 3;
      const arr = [start, start * mult, start * mult ** 2, start * mult ** 3];
      setSeqData({ items: [arr[0], arr[1], arr[2], '?'], answer: arr[3] });
    } else {
      const a = Math.floor(Math.random() * 4) + 1;
      const b = Math.floor(Math.random() * 4) + 2;
      const c = a + b;
      const d = b + c;
      const e = c + d;
      setSeqData({ items: [a, b, c, d, '?'], answer: e });
    }
  }, [config]);

  const checkSequence = () => {
    if (parseInt(seqInput, 10) === seqData.answer) onComplete();
    else {
      triggerError();
      setSeqInput('');
    }
  };

  // ==========================================
  // 2. ПРОПУЩЕННЫЙ ЗНАК (MISSING_OPERATOR)
  // ==========================================
  const [opData, setOpData] = useState({ a: 0, b: 0, res: 0, sign: '+' });

  useEffect(() => {
    if (config.type !== 'MISSING_OPERATOR') return;
    const ops = config.variant === 'op_basic' ? ['+', '-'] : ['*', '/'];
    const sign = ops[Math.floor(Math.random() * ops.length)];

    if (sign === '+') {
      const a = Math.floor(Math.random() * 45) + 10;
      const b = Math.floor(Math.random() * 45) + 10;
      setOpData({ a, b, res: a + b, sign: '+' });
    } else if (sign === '-') {
      const b = Math.floor(Math.random() * 30) + 10;
      const res = Math.floor(Math.random() * 40) + 12;
      setOpData({ a: b + res, b, res, sign: '-' });
    } else if (sign === '*') {
      const a = Math.floor(Math.random() * 9) + 3;
      const b = Math.floor(Math.random() * 9) + 3;
      setOpData({ a, b, res: a * b, sign: '*' });
    } else {
      const b = Math.floor(Math.random() * 8) + 3;
      const res = Math.floor(Math.random() * 9) + 3;
      setOpData({ a: b * res, b, res, sign: '/' });
    }
  }, [config]);

  const handleOperatorSelect = (chosen: string) => {
    if (chosen === opData.sign) onComplete();
    else triggerError();
  };

  // ==========================================
  // 3. ПОВТОРИ РИТМ / SIMON SAYS (SIMON_SAYS)
  // ==========================================
  const [simonSeq, setSimonSeq] = useState<number[]>([]);
  const [activePad, setActivePad] = useState<number | null>(null);
  const [isPlayingDemo, setIsPlayingDemo] = useState(false);
  const [userStep, setUserStep] = useState(0);

  const playSimonDemo = (sequence: number[]) => {
    setIsPlayingDemo(true);
    setUserStep(0);
    sequence.forEach((padIdx, idx) => {
      setTimeout(() => {
        setActivePad(padIdx);
        setTimeout(() => setActivePad(null), 400);
      }, (idx + 1) * 700);
    });
    setTimeout(() => {
      setIsPlayingDemo(false);
    }, (sequence.length + 1) * 700);
  };

  useEffect(() => {
    if (config.type !== 'SIMON_SAYS') return;
    const len = config.variant === 'simon_4' ? 4 : 5;
    const generated = Array.from({ length: len }, () => Math.floor(Math.random() * 4));
    setSimonSeq(generated);
    playSimonDemo(generated);
  }, [config]);

  const handleSimonPress = (padIdx: number) => {
    if (isPlayingDemo) return;
    setActivePad(padIdx);
    setTimeout(() => setActivePad(null), 200);

    if (padIdx === simonSeq[userStep]) {
      const nextStep = userStep + 1;
      if (nextStep === simonSeq.length) {
        onComplete();
      } else {
        setUserStep(nextStep);
      }
    } else {
      triggerError();
      setTimeout(() => playSimonDemo(simonSeq), 600);
    }
  };

  // ==========================================
  // РЕНДЕРИНГ
  // ==========================================
  if (config.type === 'NUMBER_SEQUENCE') {
    return (
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: error ? colors.danger : colors.border }]}>
        <Text style={[styles.title, { color: colors.text }]}>{config.title}</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{config.subtitle || ''}</Text>

        <View style={styles.seqRow}>
          {seqData.items.map((item, idx) => (
            <View
              key={idx}
              style={[
                styles.seqBox,
                {
                  backgroundColor: item === '?' ? colors.primary + '25' : colors.background,
                  borderColor: item === '?' ? colors.primary : colors.border,
                },
              ]}
            >
              <Text style={[styles.seqText, { color: item === '?' ? colors.primary : colors.text }]}>
                {item}
              </Text>
            </View>
          ))}
        </View>

        <TextInput
          style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.background }]}
          keyboardType="numeric"
          value={seqInput}
          onChangeText={setSeqInput}
          placeholder="Введи число вместо ?"
          placeholderTextColor={colors.textSecondary}
        />

        <TouchableOpacity style={[styles.btn, { backgroundColor: colors.primary }]} onPress={checkSequence}>
          <Text style={styles.btnText}>Подтвердить</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (config.type === 'MISSING_OPERATOR') {
    const signs = [
      { key: '+', label: '+' },
      { key: '-', label: '−' },
      { key: '*', label: '×' },
      { key: '/', label: '÷' },
    ];
    return (
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: error ? colors.danger : colors.border }]}>
        <Text style={[styles.title, { color: colors.text }]}>{config.title}</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{config.subtitle || ''}</Text>

        <View style={styles.opEquationRow}>
          <Text style={[styles.opNum, { color: colors.text }]}>{opData.a}</Text>
          <View style={[styles.opSlot, { borderColor: colors.primary, backgroundColor: colors.primary + '20' }]}>
            <Text style={[styles.opSlotText, { color: colors.primary }]}>?</Text>
          </View>
          <Text style={[styles.opNum, { color: colors.text }]}>{opData.b}</Text>
          <Text style={[styles.opNum, { color: colors.text }]}>=</Text>
          <Text style={[styles.opNum, { color: colors.primary }]}>{opData.res}</Text>
        </View>

        <View style={styles.opButtonsRow}>
          {signs.map((s) => (
            <TouchableOpacity
              key={s.key}
              style={[styles.opBtn, { backgroundColor: colors.background, borderColor: colors.border }]}
              onPress={() => handleOperatorSelect(s.key)}
            >
              <Text style={[styles.opBtnText, { color: colors.text }]}>{s.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );
  }

  // SIMON SAYS
  const padColors = ['#8B5CF6', '#EC4899', '#10B981', '#F59E0B'];
  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: error ? colors.danger : colors.border }]}>
      <Text style={[styles.title, { color: colors.text }]}>{config.title}</Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        {isPlayingDemo ? 'Смотри внимательно...' : `Повтори последовательность (${userStep}/${simonSeq.length})`}
      </Text>

      <View style={styles.simonGrid}>
        {padColors.map((hex, idx) => {
          const isLit = activePad === idx;
          return (
            <TouchableOpacity
              key={idx}
              disabled={isPlayingDemo}
              onPress={() => handleSimonPress(idx)}
              style={[
                styles.simonPad,
                {
                  backgroundColor: isLit ? hex : hex + '35',
                  borderColor: hex,
                  transform: [{ scale: isLit ? 1.05 : 1 }],
                },
              ]}
            />
          );
        })}
      </View>

      {!isPlayingDemo && (
        <TouchableOpacity onPress={() => playSimonDemo(simonSeq)} style={styles.replayBtn}>
          <Text
              style={{
                color: colors.primary,
                fontWeight: '600',
              }}
            >
              Показать ещё раз
            </Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: { padding: 20, borderRadius: 20, borderWidth: 2, alignItems: 'center', width: '100%' },
  title: { fontSize: 20, fontWeight: '800', marginBottom: 4 },
  subtitle: { fontSize: 14, marginBottom: 18, textAlign: 'center' },
  seqRow: { flexDirection: 'row', gap: 8, marginBottom: 20, flexWrap: 'wrap', justifyContent: 'center' },
  seqBox: { width: 52, height: 52, borderRadius: 12, borderWidth: 1.5, justifyContent: 'center', alignItems: 'center' },
  seqText: { fontSize: 20, fontWeight: '800' },
  input: { width: '100%', borderWidth: 1.5, borderRadius: 12, padding: 14, fontSize: 18, textAlign: 'center', marginBottom: 14 },
  btn: { width: '100%', paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
  btnText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  opEquationRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 24 },
  opNum: { fontSize: 28, fontWeight: '800' },
  opSlot: { width: 46, height: 46, borderRadius: 12, borderWidth: 2, justifyContent: 'center', alignItems: 'center' },
  opSlotText: { fontSize: 24, fontWeight: '900' },
  opButtonsRow: { flexDirection: 'row', gap: 12, width: '100%', justifyContent: 'center' },
  opBtn: { width: 64, height: 64, borderRadius: 16, borderWidth: 1.5, justifyContent: 'center', alignItems: 'center' },
  opBtnText: { fontSize: 28, fontWeight: '800' },
  simonGrid: { width: 230, flexDirection: 'row', flexWrap: 'wrap', gap: 14, justifyContent: 'center', marginBottom: 14 },
  simonPad: { width: 104, height: 104, borderRadius: 20, borderWidth: 2 },
  replayBtn: { paddingVertical: 8, paddingHorizontal: 16 },
});

export const SequenceChallenge = (props: any) => (
  <ExtraChallenges config={{ ...props.task, type: 'NUMBER_SEQUENCE' }} onComplete={props.onComplete} />
);
export const MissingOperatorChallenge = (props: any) => (
  <ExtraChallenges config={{ ...props.task, type: 'MISSING_OPERATOR' }} onComplete={props.onComplete} />
);
export const SimonSaysChallenge = (props: any) => (
  <ExtraChallenges config={{ ...props.task, type: 'SIMON_SAYS' }} onComplete={props.onComplete} />
);

// Путь: src/screens/AlarmRingingScreen.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  BackHandler,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { AlarmItem } from '../types/alarm';
import { ChallengeTask, ChallengeManager } from '../services/ChallengeManager';
import { SoundService } from '../services/SoundService';
import { AlarmService } from '../services/AlarmService';

// Компоненты заданий (файлы 03, 04, 06)
import { MathCrossword } from '../components/challenges/MathCrossword';
import { ShakeChallenge } from '../components/challenges/ShakeChallenge';
import {
  CaptchaChallenge,
  MemoryMatrixChallenge,
  StroopChallenge,
  OrderNumbersChallenge,
  OddOneOutChallenge,
  MiniGamesPack,
} from '../components/challenges/MiniGamesPack';
import {
  SequenceChallenge,
  MissingOperatorChallenge,
  SimonSaysChallenge,
} from '../components/challenges/ExtraChallenges';

interface Props {
  alarm: AlarmItem;
  onAllCompleted: () => void;
  onSnoozeTriggered: () => void;
}

export const AlarmRingingScreen: React.FC<Props> = ({
  alarm,
  onAllCompleted,
  onSnoozeTriggered,
}) => {
  const { colors } = useTheme();
  const [tasks, setTasks] = useState<ChallengeTask[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [snoozedCount, setSnoozedCount] = useState(0);

  // Расчёт итогового числа заданий с учётом штрафа за перенос
  const totalRequiredTasks = alarm.challengeCount + snoozedCount;
  const remainingSnoozes = Math.max(0, alarm.maxSnoozes - snoozedCount);

  useEffect(() => {
    // Блокируем аппаратную кнопку "Назад"
    const backSub = BackHandler.addEventListener('hardwareBackPress', () => true);

    // Генерируем случайный набор неповторяющихся заданий
    ChallengeManager.generateSessionTasks(totalRequiredTasks).then(setTasks);

    // Запускаем звук будильника
    SoundService.playAlarm(alarm.soundUri);

    return () => {
      backSub.remove();
    };
  }, [alarm, totalRequiredTasks]);

  const handleTaskComplete = async () => {
    if (currentIndex + 1 < tasks.length) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      await SoundService.stopAlarm();
      onAllCompleted();
    }
  };

  const handleSnooze = async () => {
    if (remainingSnoozes <= 0) {
      Alert.alert(
        'Лимит исчерпан',
        'Вы использовали все попытки отложить будильник. Пройдите задания, чтобы выключить звук!'
      );
      return;
    }

    await SoundService.stopAlarm();
    await AlarmService.snoozeAlarm(alarm, alarm.snoozeMinutes || 5);
    setSnoozedCount((prev) => prev + 1);
    onSnoozeTriggered();
  };

  const renderCurrentChallenge = () => {
    const task = tasks[currentIndex];
    if (!task) return null;

    const commonProps = {
      difficulty: task.difficulty,
      variant: task.variant,
      onComplete: handleTaskComplete,
    };

    switch (task.type) {
      case 'MATH_CROSSWORD':
        return <MathCrossword key={task.id} {...commonProps} />;
      case 'SHAKE_PHONE':
        return <ShakeChallenge key={task.id} {...commonProps} />;
      case 'CAPTCHA_TEXT':
        return <CaptchaChallenge key={task.id} {...commonProps} />;
      case 'MEMORY_GRID':
        return <MemoryMatrixChallenge key={task.id} {...commonProps} />;
      case 'STROOP_COLOR':
        return <StroopChallenge key={task.id} {...commonProps} />;
      case 'NUMBER_ORDER':
        return <OrderNumbersChallenge key={task.id} {...commonProps} />;
      case 'ODD_ONE_OUT':
        return <OddOneOutChallenge key={task.id} {...commonProps} />;
      case 'NUMBER_SEQUENCE':
        return <SequenceChallenge key={task.id} {...commonProps} />;
      case 'MISSING_OPERATOR':
        return <MissingOperatorChallenge key={task.id} {...commonProps} />;
      case 'SIMON_SAYS':
        return <SimonSaysChallenge key={task.id} {...commonProps} />;
      case 'MATH_SIMPLE':
        return <MiniGamesPack type="MATH_SIMPLE" variant={task.variant} onComplete={handleTaskComplete} />;
      default:
        return (
          <MiniGamesPack
            key={task.id}
            type="MATH_SIMPLE"
            variant="add_sub"
            onComplete={handleTaskComplete}
          />
        );
    }
  };

  const timeStr = `${String(alarm.hour).padStart(2, '0')}:${String(alarm.minute).padStart(2, '0')}`;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.topBar, { borderBottomColor: colors.border }]}>
        <View>
          <Text style={[styles.timeText, { color: colors.primary }]}>{timeStr}</Text>
          <Text style={[styles.alarmLabel, { color: colors.text }]}>
            {alarm.label || 'Подъём!'}
          </Text>
        </View>

        <View style={[styles.progressBadge, { backgroundColor: colors.primary }]}>
          <Text style={styles.progressText}>
            Задание {currentIndex + 1} из {tasks.length || totalRequiredTasks}
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.challengeArea}>
        {renderCurrentChallenge()}
      </ScrollView>

      {alarm.maxSnoozes > 0 && (
        <View style={[styles.footer, { borderTopColor: colors.border }]}>
          <TouchableOpacity
            onPress={handleSnooze}
            disabled={remainingSnoozes <= 0}
            style={[
              styles.snoozeBtn,
              {
                backgroundColor:
                  remainingSnoozes > 0 ? colors.surface : colors.background,
                borderColor: remainingSnoozes > 0 ? colors.primary : colors.border,
              },
            ]}
          >
            <Text
              style={[
                styles.snoozeText,
                {
                  color:
                    remainingSnoozes > 0 ? colors.primary : colors.textSecondary,
                },
              ]}
            >
              {remainingSnoozes > 0
                ? `💤 Отложить на ${alarm.snoozeMinutes || 5} мин (осталось: ${remainingSnoozes}, штраф: +1 задание)`
                : '🚫 Попытки отложить закончились'}
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  timeText: { fontSize: 32, fontWeight: '900' },
  alarmLabel: { fontSize: 15, fontWeight: '600', marginTop: 2 },
  progressBadge: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 14,
  },
  progressText: { color: '#FFFFFF', fontWeight: '800', fontSize: 14 },
  challengeArea: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 16,
  },
  footer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
  },
  snoozeBtn: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  snoozeText: {
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'center',
  },
});

// Путь: src/components/AlarmEditorModal.tsx
import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { pick, types, isErrorWithCode, errorCodes } from '@react-native-documents/picker';
import { useTheme } from '../theme/ThemeContext';
import { AlarmItem } from '../types/alarm';
import { SoundService } from '../services/SoundService';

interface Props {
  visible: boolean;
  editingAlarm: AlarmItem | null;
  onClose: () => void;
  onSave: (alarm: AlarmItem) => void;
  onDelete?: (id: string) => void;
}

const DAYS = [
  { id: 1, label: 'Пн' },
  { id: 2, label: 'Вт' },
  { id: 3, label: 'Ср' },
  { id: 4, label: 'Чт' },
  { id: 5, label: 'Пт' },
  { id: 6, label: 'Сб' },
  { id: 0, label: 'Вс' },
];

export const AlarmEditorModal: React.FC<Props> = ({
  visible,
  editingAlarm,
  onClose,
  onSave,
  onDelete,
}) => {
  const { colors } = useTheme();

  const [hour, setHour] = useState('07');
  const [minute, setMinute] = useState('30');
  const [label, setLabel] = useState('');
  const [repeatDays, setRepeatDays] = useState<number[]>([1, 2, 3, 4, 5]);
  const [challengeCount, setChallengeCount] = useState<number>(3);
  const [soundUri, setSoundUri] = useState<string | null>(null);
  const [soundName, setSoundName] = useState<string>('Стандартный сигнал (Встроенный)');
  const [snoozeMinutes, setSnoozeMinutes] = useState<number>(5);
  const [maxSnoozes, setMaxSnoozes] = useState<number>(2);

  useEffect(() => {
    if (editingAlarm) {
      setHour(editingAlarm.hour.toString().padStart(2, '0'));
      setMinute(editingAlarm.minute.toString().padStart(2, '0'));
      setLabel(editingAlarm.label);
      setRepeatDays(editingAlarm.repeatDays);
      setChallengeCount(editingAlarm.challengeCount);
      setSoundUri(editingAlarm.soundUri);
      setSoundName(editingAlarm.soundName);
      setSnoozeMinutes(editingAlarm.snoozeMinutes ?? 5);
      setMaxSnoozes(editingAlarm.maxSnoozes ?? 2);
    } else {
      setHour('07');
      setMinute('30');
      setLabel('Подъём');
      setRepeatDays([1, 2, 3, 4, 5]);
      setChallengeCount(3);
      setSoundUri(null);
      setSoundName('Стандартный сигнал (Встроенный)');
      setSnoozeMinutes(5);
      setMaxSnoozes(2);
    }
  }, [editingAlarm, visible]);

  const toggleDay = (dayId: number) => {
    setRepeatDays((prev) =>
      prev.includes(dayId) ? prev.filter((d) => d !== dayId) : [...prev, dayId]
    );
  };

  const handlePickAudio = async () => {
    try {
      const [res] = await pick({
        type: [types.audio],
      });

      if (res && res.uri) {
        const trackName = res.name || 'Выбранная мелодия';
        setSoundUri(res.uri);
        setSoundName(trackName);
      }
    } catch (err) {
      if (isErrorWithCode(err) && err.code === errorCodes.OPERATION_CANCELED) {
        // Пользователь просто закрыл окно выбора
      } else {
        Alert.alert('Ошибка', 'Не удалось выбрать аудиофайл');
      }
    }
  };

  const handlePreviewSound = () => {
    SoundService.playAlarmSound(soundUri);
    setTimeout(() => SoundService.stopAlarmSound(), 4000);
  };

  const handleSave = () => {
    const h = Math.min(23, Math.max(0, parseInt(hour, 10) || 0));
    const m = Math.min(59, Math.max(0, parseInt(minute, 10) || 0));

    const alarmData: AlarmItem = {
      id: editingAlarm ? editingAlarm.id : `alarm_${Date.now()}`,
      hour: h,
      minute: m,
      label: label.trim() || 'Будильник',
      enabled: true,
      repeatDays,
      challengeCount,
      soundUri,
      soundName,
      snoozeMinutes,
      maxSnoozes,
      snoozeCountUsed: 0,
    };

    SoundService.stopAlarmSound();
    onSave(alarmData);
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={[styles.overlay, { backgroundColor: 'rgba(0,0,0,0.65)' }]}>
        <View style={[styles.sheet, { backgroundColor: colors.surface }]}>
          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              {editingAlarm ? 'Редактировать будильник' : 'Новый будильник'}
            </Text>

            {/* Выбор времени */}
            <View style={styles.timeRow}>
              <TextInput
                style={[
                  styles.timeInput,
                  {
                    backgroundColor: colors.background,
                    color: colors.primary,
                    borderColor: colors.border,
                  },
                ]}
                value={hour}
                onChangeText={(t) => setHour(t.replace(/[^0-9]/g, '').slice(0, 2))}
                keyboardType="number-pad"
                maxLength={2}
                placeholder="07"
                placeholderTextColor={colors.textSecondary}
              />
              <Text style={[styles.timeColon, { color: colors.text }]}>:</Text>
              <TextInput
                style={[
                  styles.timeInput,
                  {
                    backgroundColor: colors.background,
                    color: colors.primary,
                    borderColor: colors.border,
                  },
                ]}
                value={minute}
                onChangeText={(t) => setMinute(t.replace(/[^0-9]/g, '').slice(0, 2))}
                keyboardType="number-pad"
                maxLength={2}
                placeholder="30"
                placeholderTextColor={colors.textSecondary}
              />
            </View>

            {/* Название */}
            <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Название</Text>
            <TextInput
              style={[
                styles.textInput,
                {
                  backgroundColor: colors.background,
                  color: colors.text,
                  borderColor: colors.border,
                },
              ]}
              value={label}
              onChangeText={setLabel}
              placeholder="Например: Работа, Учёба..."
              placeholderTextColor={colors.textSecondary}
            />

            {/* Дни недели */}
            <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>
              Повтор по дням (пусто = один раз)
            </Text>
            <View style={styles.daysRow}>
              {DAYS.map((d) => {
                const active = repeatDays.includes(d.id);
                return (
                  <TouchableOpacity
                    key={d.id}
                    onPress={() => toggleDay(d.id)}
                    style={[
                      styles.dayBtn,
                      {
                        backgroundColor: active ? colors.primary : colors.background,
                        borderColor: active ? colors.primary : colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: active ? '#FFF' : colors.text,
                        fontWeight: '700',
                      }}
                    >
                      {d.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Количество случайных заданий */}
            <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>
              Количество случайных заданий: {challengeCount}
            </Text>
            <View style={styles.daysRow}>
              {[1, 2, 3, 4, 5].map((num) => {
                const active = challengeCount === num;
                return (
                  <TouchableOpacity
                    key={num}
                    onPress={() => setChallengeCount(num)}
                    style={[
                      styles.countBtn,
                      {
                        backgroundColor: active ? colors.primary : colors.background,
                        borderColor: active ? colors.primary : colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: active ? '#FFF' : colors.text,
                        fontWeight: '800',
                        fontSize: 16,
                      }}
                    >
                      {num}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Настройки Отложить (Snooze) */}
            <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>
              Отложить (Snooze): макс. переносов (+1 задание за каждый)
            </Text>
            <View style={styles.daysRow}>
              {[0, 1, 2, 3].map((limit) => {
                const active = maxSnoozes === limit;
                return (
                  <TouchableOpacity
                    key={limit}
                    onPress={() => setMaxSnoozes(limit)}
                    style={[
                      styles.snoozeBtn,
                      {
                        backgroundColor: active ? colors.primary : colors.background,
                        borderColor: active ? colors.primary : colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: active ? '#FFF' : colors.text,
                        fontWeight: '700',
                      }}
                    >
                      {limit === 0 ? 'Запретить' : `${limit}x (${snoozeMinutes}м)`}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Мелодия будильника */}
            <Text style={[styles.sectionLabel, { color: colors.textSecondary }]}>Мелодия</Text>
            <View
              style={[
                styles.soundBox,
                { backgroundColor: colors.background, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.soundName, { color: colors.text }]} numberOfLines={1}>
                🎵 {soundName}
              </Text>
              <View style={styles.soundActions}>
                <TouchableOpacity
                  onPress={handlePickAudio}
                  style={[styles.smallBtn, { backgroundColor: colors.primary }]}
                >
                  <Text style={styles.smallBtnText}>Выбрать файл</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handlePreviewSound}
                  style={[styles.smallBtn, { backgroundColor: colors.border }]}
                >
                  <Text style={[styles.smallBtnText, { color: colors.text }]}>Тест 4с</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Кнопки Сохранить / Отмена / Удалить */}
            <View style={styles.footerBtns}>
              <TouchableOpacity
                onPress={() => {
                  SoundService.stopAlarmSound();
                  onClose();
                }}
                style={[styles.footerBtn, { backgroundColor: colors.background }]}
              >
                <Text style={{ color: colors.text, fontWeight: '700' }}>Отмена</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleSave}
                style={[styles.footerBtn, { backgroundColor: colors.primary }]}
              >
                <Text style={{ color: '#FFF', fontWeight: '800' }}>Сохранить</Text>
              </TouchableOpacity>
            </View>

            {editingAlarm && onDelete && (
              <TouchableOpacity
                onPress={() => {
                  SoundService.stopAlarmSound();
                  onDelete(editingAlarm.id);
                }}
                style={styles.deleteBtn}
              >
                <Text style={{ color: '#EF4444', fontWeight: '700' }}>Удалить будильник</Text>
              </TouchableOpacity>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, justifyContent: 'flex-end' },
  sheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    maxHeight: '92%',
  },
  modalTitle: { fontSize: 22, fontWeight: '800', marginBottom: 18, textAlign: 'center' },
  timeRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginBottom: 18 },
  timeInput: {
    width: 96,
    height: 82,
    borderRadius: 20,
    borderWidth: 2,
    fontSize: 44,
    fontWeight: '800',
    textAlign: 'center',
  },
  timeColon: { fontSize: 40, fontWeight: '800', marginHorizontal: 10 },
  sectionLabel: { fontSize: 13, fontWeight: '700', marginBottom: 8, marginTop: 10 },
  textInput: {
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
  },
  daysRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 6 },
  dayBtn: {
    flex: 1,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  countBtn: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  snoozeBtn: {
    flex: 1,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  soundBox: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
  },
  soundName: { fontSize: 14, fontWeight: '600', marginBottom: 10 },
  soundActions: { flexDirection: 'row', gap: 10 },
  smallBtn: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  smallBtnText: { color: '#FFF', fontWeight: '700', fontSize: 13 },
  footerBtns: { flexDirection: 'row', gap: 12, marginTop: 24 },
  footerBtn: {
    flex: 1,
    paddingVertical: 15,
    borderRadius: 16,
    alignItems: 'center',
  },
  deleteBtn: {
    marginTop: 16,
    paddingVertical: 10,
    alignItems: 'center',
  },
});

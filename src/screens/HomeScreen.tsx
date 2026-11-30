// Путь: src/screens/HomeScreen.tsx
import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Switch,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { AlarmItem } from '../types/alarm';
import { AlarmStorage } from '../services/AlarmStorage';
import { AlarmService } from '../services/AlarmService';
import { AlarmEditorModal } from '../components/AlarmEditorModal';

const WEEK_DAYS = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];

interface Props {
  onTestAlarm: (alarm: AlarmItem) => void;
}

export const HomeScreen: React.FC<Props> = ({ onTestAlarm }) => {
  const { colors, isDark, toggleTheme } = useTheme();
  const [alarms, setAlarms] = useState<AlarmItem[]>([]);
  const [editorVisible, setEditorVisible] = useState(false);
  const [editingAlarm, setEditingAlarm] = useState<AlarmItem | null>(null);

  const loadAlarms = useCallback(async () => {
    const list = await AlarmStorage.getAlarms();
    setAlarms(list);
  }, []);

  useEffect(() => {
    loadAlarms();
  }, [loadAlarms]);

  const handleToggleAlarm = async (alarm: AlarmItem) => {
    const updated: AlarmItem = { ...alarm, enabled: !alarm.enabled };
    await AlarmStorage.saveAlarm(updated);

    if (updated.enabled) {
      await AlarmService.scheduleAlarm(updated);
    } else {
      await AlarmService.cancelAlarm(updated.id);
    }
    loadAlarms();
  };

  const handleSaveAlarm = async (alarm: AlarmItem) => {
    await AlarmStorage.saveAlarm(alarm);
    if (alarm.enabled) {
      await AlarmService.scheduleAlarm(alarm);
    } else {
      await AlarmService.cancelAlarm(alarm.id);
    }
    setEditorVisible(false);
    setEditingAlarm(null);
    loadAlarms();
  };

  const handleDeleteAlarm = async (id: string) => {
    await AlarmService.cancelAlarm(id);
    await AlarmStorage.deleteAlarm(id);
    setEditorVisible(false);
    setEditingAlarm(null);
    loadAlarms();
  };

  const openCreateModal = () => {
    setEditingAlarm(null);
    setEditorVisible(true);
  };

  const openEditModal = (alarm: AlarmItem) => {
    setEditingAlarm(alarm);
    setEditorVisible(true);
  };

  const formatDays = (days: number[]) => {
    if (days.length === 0) return 'Однократно';
    if (days.length === 7) return 'Каждый день';
    if (days.length === 5 && !days.includes(0) && !days.includes(6)) return 'Будни';
    if (days.length === 2 && days.includes(0) && days.includes(6)) return 'Выходные';
    return days.map((d) => WEEK_DAYS[d]).join(', ');
  };

  const renderAlarmCard = ({ item }: { item: AlarmItem }) => {
    const timeStr = `${String(item.hour).padStart(2, '0')}:${String(item.minute).padStart(2, '0')}`;

    return (
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={() => openEditModal(item)}
        style={[
          styles.card,
          {
            backgroundColor: colors.surface,
            borderColor: item.enabled ? colors.primary : colors.border,
          },
        ]}
      >
        <View style={styles.cardLeft}>
          <Text
            style={[
              styles.timeText,
              { color: item.enabled ? colors.text : colors.textSecondary },
            ]}
          >
            {timeStr}
          </Text>
          <Text style={[styles.labelText, { color: colors.textSecondary }]}>
            {item.label || 'Будильник'} • {formatDays(item.daysOfWeek)}
          </Text>
          <View style={styles.badgesRow}>
            <View style={[styles.badge, { backgroundColor: colors.primaryLight + '33' }]}>
              <Text style={[styles.badgeText, { color: colors.primary }]}>
                🧩 Заданий: {item.challengeCount}
              </Text>
            </View>
            <View style={[styles.badge, { backgroundColor: colors.primaryLight + '33' }]}>
              <Text style={[styles.badgeText, { color: colors.primary }]}>
                💤 Отложить: {item.maxSnoozes}x
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.cardRight}>
          <Switch
            value={item.enabled}
            onValueChange={() => handleToggleAlarm(item)}
            trackColor={{ false: colors.border, true: colors.primaryLight }}
            thumbColor={item.enabled ? colors.primary : '#f4f3f4'}
          />
          <TouchableOpacity
            onPress={() => onTestAlarm(item)}
            style={[styles.testBtn, { borderColor: colors.border }]}
          >
            <Text style={[styles.testBtnText, { color: colors.textSecondary }]}>Тест</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={colors.background}
      />

      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: colors.text }]}>PurpleAlarm</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Умный будильник без повторов
          </Text>
        </View>
        <TouchableOpacity
          onPress={toggleTheme}
          style={[
            styles.themeBtn,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={{ fontSize: 18 }}>{isDark ? '☀️' : '🌙'}</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={alarms}
        keyExtractor={(item) => item.id}
        renderItem={renderAlarmCard}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              Нет активных будильников.{'\n'}Нажмите «+», чтобы создать первый!
            </Text>
          </View>
        }
      />

      <TouchableOpacity
        onPress={openCreateModal}
        style={[styles.fab, { backgroundColor: colors.primary }]}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      <AlarmEditorModal
        visible={editorVisible}
        alarm={editingAlarm}
        onSave={handleSaveAlarm}
        onDelete={handleDeleteAlarm}
        onClose={() => {
          setEditorVisible(false);
          setEditingAlarm(null);
        }}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  title: { fontSize: 28, fontWeight: '800' },
  subtitle: { fontSize: 13, marginTop: 2 },
  themeBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: { paddingHorizontal: 16, paddingBottom: 100 },
  card: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 18,
    borderRadius: 20,
    borderWidth: 1.5,
    marginBottom: 14,
  },
  cardLeft: { flex: 1, paddingRight: 10 },
  timeText: { fontSize: 38, fontWeight: '800', letterSpacing: -1 },
  labelText: { fontSize: 14, marginTop: 4 },
  badgesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  badgeText: { fontSize: 12, fontWeight: '700' },
  cardRight: { alignItems: 'flex-end', justifyContent: 'space-between', gap: 12 },
  testBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  testBtnText: { fontSize: 12, fontWeight: '600' },
  emptyBox: { marginTop: 80, alignItems: 'center' },
  emptyText: { textAlign: 'center', fontSize: 16, lineHeight: 24 },
  fab: {
    position: 'absolute',
    right: 24,
    bottom: 28,
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
  },
  fabText: { color: '#FFFFFF', fontSize: 34, fontWeight: '400', marginTop: -2 },
});

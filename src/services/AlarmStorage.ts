// src/services/AlarmStorage.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AlarmItem } from '../types/alarm';

const ALARMS_KEY = '@purple_alarm_list_v1';

class AlarmStorageClass {
  public async getAlarms(): Promise<AlarmItem[]> {
    try {
      const raw = await AsyncStorage.getItem(ALARMS_KEY);
      if (!raw) {
        const defaultAlarm: AlarmItem = {
          id: 'default-1',
          hour: 7,
          minute: 30,
          label: 'Подъём',
          enabled: false,
          daysOfWeek: [1, 2, 3, 4, 5],
          challengeCount: 3,
          soundUri: null,
          soundName: 'Стандартный сигнал',
          maxSnoozes: 2,
          snoozeMinutes: 5,
          currentSnoozeCount: 0,
          repeatDays: [],
          snoozeCountUsed: 0
        };
        await this.saveAlarms([defaultAlarm]);
        return [defaultAlarm];
      }
      return JSON.parse(raw);
    } catch (e) {
      console.error('Ошибка чтения будильников:', e);
      return [];
    }
  }

  public async saveAlarms(alarms: AlarmItem[]): Promise<void> {
    try {
      const sorted = [...alarms].sort((a, b) => a.hour * 60 + a.minute - (b.hour * 60 + b.minute));
      await AsyncStorage.setItem(ALARMS_KEY, JSON.stringify(sorted));
    } catch (e) {
      console.error('Ошибка сохранения будильников:', e);
    }
  }

  public async upsertAlarm(alarm: AlarmItem): Promise<AlarmItem[]> {
    const alarms = await this.getAlarms();
    const index = alarms.findIndex((item) => item.id === alarm.id);
    if (index >= 0) {
      alarms[index] = alarm;
    } else {
      alarms.push(alarm);
    }
    await this.saveAlarms(alarms);
    return this.getAlarms();
  }

  public async deleteAlarm(id: string): Promise<AlarmItem[]> {
    const alarms = await this.getAlarms();
    const filtered = alarms.filter((item) => item.id !== id);
    await this.saveAlarms(filtered);
    return filtered;
  }

  public async getAlarmById(id: string): Promise<AlarmItem | undefined> {
    const alarms = await this.getAlarms();
    return alarms.find((item) => item.id === id);
  }

  public async saveAlarm(alarm: AlarmItem): Promise<void> {
    await this.upsertAlarm(alarm);
  }

}

const alarmStorageInstance = new AlarmStorageClass();
export const AlarmStorage = alarmStorageInstance;
export default alarmStorageInstance;


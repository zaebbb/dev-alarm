// src/services/AlarmService.ts
import notifee, {
  AndroidImportance,
  AndroidCategory,
  TriggerType,
  TimestampTrigger,
  AlarmType,
} from '@notifee/react-native';
import { AlarmItem } from '../types/alarm';
import AlarmStorage from './AlarmStorage';

export const ALARM_CHANNEL_ID = 'good_morning_alarm_v3';

class AlarmServiceClass {
  private async initChannel(): Promise<void> {
    await notifee.createChannel({
      id: ALARM_CHANNEL_ID,
      name: 'Будильник Good Morning',
      importance: AndroidImportance.HIGH,
      sound: 'default_alarm',
      vibration: true,
      vibrationPattern: Array.from({ length: 4 }, (_, i) => (i % 2 === 0 ? 500 : 1000)),
      bypassDnd: true,
    });
  }




  public calculateNextTriggerTimestamp(alarm: AlarmItem): number {
    const now = new Date();
    const target = new Date();
    target.setHours(alarm.hour, alarm.minute, 0, 0);

    const days = alarm.daysOfWeek || alarm.repeatDays || [];

    if (!days || days.length === 0) {
      if (target.getTime() <= now.getTime()) {
        target.setDate(target.getDate() + 1);
      }
      return target.getTime();
    }

    for (let offset = 0; offset < 8; offset++) {
      const candidate = new Date(now);
      candidate.setDate(now.getDate() + offset);
      candidate.setHours(alarm.hour, alarm.minute, 0, 0);

      if (
        days.includes(candidate.getDay()) &&
        candidate.getTime() > now.getTime()
      ) {
        return candidate.getTime();
      }
    }

    target.setDate(target.getDate() + 1);
    return target.getTime();
  }

  public async scheduleAlarm(alarm: AlarmItem): Promise<void> {
    await this.cancelAlarm(alarm.id);
    if (!alarm.enabled) return;

    await this.initChannel();
    const triggerTime = this.calculateNextTriggerTimestamp(alarm);

    const trigger: TimestampTrigger = {
      type: TriggerType.TIMESTAMP,
      timestamp: triggerTime,
      alarmManager: {
        type: AlarmType.SET_ALARM_CLOCK,
      },
    };

    const timeStr = `${String(alarm.hour).padStart(2, '0')}:${String(alarm.minute).padStart(2, '0')}`;

    await notifee.createTriggerNotification(
      {
        id: alarm.id,
        title: alarm.label || 'Будильник',
        body: `Время ${timeStr} • Пройдите ${alarm.challengeCount} задания для отключения`,
        data: {
          alarmId: alarm.id,
        },
        android: {
          channelId: ALARM_CHANNEL_ID,
          category: AndroidCategory.ALARM,
          importance: AndroidImportance.HIGH,
          sound: 'default_alarm',
          loopSound: true, // <-- зацикливает системный звук уведомления!
          asForegroundService: true, // <-- запускает как Foreground Service!
          fullScreenAction: {
            id: 'default',
            launchActivity: 'default',
          },
          pressAction: {
            id: 'default',
            launchActivity: 'default',
          },
          ongoing: true,
          autoCancel: false,
        },
      },
      trigger
    );
  }

  public async cancelAlarm(alarmId: string): Promise<void> {
    await notifee.cancelNotification(alarmId);
    await notifee.cancelTriggerNotification(alarmId);
  }

  public async snoozeAlarm(alarm: AlarmItem, customMinutes?: number): Promise<AlarmItem> {
    await this.cancelAlarm(alarm.id);
    await this.initChannel();

    const nextSnoozeCount = (alarm.currentSnoozeCount ?? alarm.snoozeCountUsed ?? 0) + 1;
    const mins = customMinutes ?? alarm.snoozeMinutes ?? 5;
    const snoozeDurationMs = mins * 60 * 1000;
    const triggerTime = Date.now() + snoozeDurationMs;

    const updatedAlarm: AlarmItem = {
      ...alarm,
      snoozeCountUsed: nextSnoozeCount,
      currentSnoozeCount: nextSnoozeCount,
    };
    await AlarmStorage.upsertAlarm(updatedAlarm);

    const effectiveChallengeCount = alarm.challengeCount + nextSnoozeCount;

    const trigger: TimestampTrigger = {
      type: TriggerType.TIMESTAMP,
      timestamp: triggerTime,
      alarmManager: {
        type: AlarmType.SET_ALARM_CLOCK
      },
    };

    await notifee.createTriggerNotification(
      {
        id: alarm.id,
        title: `${alarm.label || 'Будильник'} (Отложено)`,
        body: `Повтор #${nextSnoozeCount} • Заданий: ${effectiveChallengeCount}`,
        data: {
          alarmId: alarm.id,
          isSnoozed: 'true',
        },
        android: {
          channelId: ALARM_CHANNEL_ID,
          category: AndroidCategory.ALARM,
          importance: AndroidImportance.HIGH,
          sound: 'default_alarm',
          loopSound: true, // <-- зацикливает системный звук уведомления!
          asForegroundService: true, // <-- запускает как Foreground Service!
          fullScreenAction: {
            id: 'default',
            launchActivity: 'default',
          },
          pressAction: {
            id: 'default',
            launchActivity: 'default',
          },
          ongoing: true,
          autoCancel: false,
        },
      },
      trigger
    );

    return updatedAlarm;
  }

  public async syncAllAlarms(alarms: AlarmItem[]): Promise<void> {
    for (const alarm of alarms) {
      if (alarm.enabled) {
        await this.scheduleAlarm(alarm);
      } else {
        await this.cancelAlarm(alarm.id);
      }
    }
  }

  public async requestPermissions(): Promise<void> {
    try {
      await notifee.requestPermission();
    } catch (e) {
      console.warn('Ошибка запроса разрешений:', e);
    }
  }

  public async stopAlarmForegroundService(alarmId: string): Promise<void> {
    await notifee.stopForegroundService();
    // Или более точечно, если сервис привязан к уведомлению:
    // await notifee.cancelNotification(alarmId);
  }
}

const alarmServiceInstance = new AlarmServiceClass(); // (или new AlarmServiceClass(), смотря как называется класс выше в файле)

export const AlarmService = alarmServiceInstance;
export default alarmServiceInstance;

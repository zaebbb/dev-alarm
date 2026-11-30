// src/services/AlarmService.ts
import notifee, {
  AndroidImportance,
  AndroidCategory,
  TriggerType,
  TimestampTrigger,
} from '@notifee/react-native';
import { AlarmItem } from '../types/alarm';
import AlarmStorage from './AlarmStorage';

export const ALARM_CHANNEL_ID = 'purple_alarm_urgent_channel';

class AlarmService {
  public async initChannel(): Promise<void> {
    await notifee.createChannel({
      id: ALARM_CHANNEL_ID,
      name: 'Будильник PurpleAlarm',
      importance: AndroidImportance.HIGH,
      sound: 'default_alarm',
      vibration: true,
      bypassDnd: true,
    });
  }

  public calculateNextTriggerTimestamp(alarm: AlarmItem): number {
    const now = new Date();
    const target = new Date();
    target.setHours(alarm.hour, alarm.minute, 0, 0);

    if (!alarm.daysOfWeek || alarm.daysOfWeek.length === 0) {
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
        alarm.daysOfWeek.includes(candidate.getDay()) &&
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
        allowWhileIdle: true,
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
          fullScreenAction: {
            id: 'default',
          },
          pressAction: {
            id: 'default',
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

  public async snoozeAlarm(alarm: AlarmItem): Promise<AlarmItem> {
    await this.cancelAlarm(alarm.id);
    await this.initChannel();

    const nextSnoozeCount = (alarm.currentSnoozeCount || 0) + 1;
    const snoozeDurationMs = (alarm.snoozeMinutes || 5) * 60 * 1000;
    const triggerTime = Date.now() + snoozeDurationMs;

    const updatedAlarm: AlarmItem = {
      ...alarm,
      currentSnoozeCount: nextSnoozeCount,
    };
    await AlarmStorage.upsertAlarm(updatedAlarm);

    const effectiveChallengeCount = alarm.challengeCount + nextSnoozeCount;

    const trigger: TimestampTrigger = {
      type: TriggerType.TIMESTAMP,
      timestamp: triggerTime,
      alarmManager: {
        allowWhileIdle: true,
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
          fullScreenAction: {
            id: 'default',
          },
          pressAction: {
            id: 'default',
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
}

export default new AlarmService();

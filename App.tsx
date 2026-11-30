// Путь: App.tsx (корневой файл проекта)
import React, { useState, useEffect } from 'react';
import notifee, { EventType, AndroidNotificationSetting } from '@notifee/react-native';
import { ThemeProvider } from './src/theme/ThemeContext';
import { HomeScreen } from './src/screens/HomeScreen';
import { AlarmRingingScreen } from './src/screens/AlarmRingingScreen';
import { AlarmItem } from './src/types/alarm';
import { AlarmStorage } from './src/services/AlarmStorage';
import { AlarmService } from './src/services/AlarmService';
import { Platform, Linking } from 'react-native';

export default function App() {
  const [activeAlarm, setActiveAlarm] = useState<AlarmItem | null>(null);

  useEffect(() => {
    const initPermissions = async () => {
      if (Platform.OS === 'android') {
      const settings = await notifee.getNotificationSettings();

      if (settings.android.alarm === AndroidNotificationSetting.DISABLED) {
        await notifee.openAlarmPermissionSettings();
      }

      // На Android 14+ (API 34+) открываем экран выдачи права на полноэкранные уведомления
      if (Platform.Version >= 34) {
        try {
          await Linking.sendIntent('android.settings.MANAGE_APP_USE_FULL_SCREEN_INTENT', [
            { key: 'android.provider.extra.APP_PACKAGE', value: 'com.devalarm' },
          ]);
        } catch {
          // Если прошивка не поддерживает прямой переход — открываем общие настройки приложения
          await Linking.openSettings();
        }
      }
    }
    };

    initPermissions();

    // 1. Запрашиваем разрешения на уведомления и точные будильники при старте
    AlarmService.requestPermissions();

    // 2. Проверяем, не было ли приложение запущено по нажатию на уведомление будильника
    notifee.getInitialNotification().then((initialNotification) => {
      if (initialNotification?.notification?.data?.alarmJson) {
        const parsed: AlarmItem = JSON.parse(
          String(initialNotification.notification.data.alarmJson)
        );
        setActiveAlarm(parsed);
      }
    });

    // 3. Слушаем события уведомлений, когда приложение открыто (Foreground)
    const unsubscribe = notifee.onForegroundEvent(({ type, detail }) => {
      if (
        (type === EventType.DELIVERED || type === EventType.PRESS) &&
        detail.notification?.data?.alarmJson
      ) {
        const parsed: AlarmItem = JSON.parse(
          String(detail.notification.data.alarmJson)
        );
        setActiveAlarm(parsed);
      }
    });

    return () => unsubscribe();
  }, []);

  const handleAlarmCompleted = async () => {
    if (!activeAlarm) return;

    const activeDays = activeAlarm.daysOfWeek || activeAlarm.repeatDays || [];

    // Если будильник повторяющийся (выбраны дни недели) — планируем на следующий день
    if (activeDays.length > 0) {
      await AlarmService.scheduleAlarm(activeAlarm);
    } else {
      // Если одноразовый — выключаем тумблер в списке
      const disabledAlarm: AlarmItem = { ...activeAlarm, enabled: false };
      await AlarmStorage.saveAlarm(disabledAlarm);
    }

    setActiveAlarm(null);
  };

  return (
    <ThemeProvider>
      {activeAlarm ? (
        <AlarmRingingScreen
          alarm={activeAlarm}
          onAllCompleted={handleAlarmCompleted}
          onSnoozeTriggered={() => setActiveAlarm(null)}
        />
      ) : (
        <HomeScreen onTestAlarm={(alarm: AlarmItem) => setActiveAlarm(alarm)} />
      )}
    </ThemeProvider>
  );
}

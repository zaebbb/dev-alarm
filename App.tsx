// Путь: App.tsx (корневой файл проекта)
import React, { useState, useEffect } from 'react';
import notifee, { EventType } from '@notifee/react-native';
import { ThemeProvider } from './src/theme/ThemeContext';
import { HomeScreen } from './src/screens/HomeScreen';
import { AlarmRingingScreen } from './src/screens/AlarmRingingScreen';
import { AlarmItem } from './src/types/alarm';
import { AlarmStorage } from './src/services/AlarmStorage';
import { AlarmService } from './src/services/AlarmService';

export default function App() {
  const [activeAlarm, setActiveAlarm] = useState<AlarmItem | null>(null);

  useEffect(() => {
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
        <HomeScreen onTestAlarm={(alarm) => setActiveAlarm(alarm)} />
      )}
    </ThemeProvider>
  );
}

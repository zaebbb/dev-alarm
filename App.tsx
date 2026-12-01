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
    if (Platform.OS !== 'android') return;

    // 1. Базовое разрешение на уведомления (Android 13+).
    //    Ждём ответа пользователя, иначе getNotificationSettings() вернёт стейл.
    await notifee.requestPermission();

    // 2. Точные будильники (Android 12+).
    //    Если не выдано — открываем экран настроек и выходим,
    //    чтобы не открывать второй экран следом (см. шаг 3).
    const settings = await notifee.getNotificationSettings();
    if (settings.android.alarm === AndroidNotificationSetting.DISABLED) {
      try {
        await notifee.openAlarmPermissionSettings();
      } catch (e) {
        console.warn('Не удалось открыть настройки точных будильников:', e);
        await Linking.openSettings();
      }
      // Не идём дальше в этом запуске: пользователь сейчас в системных
      // настройках. Full-screen intent спросим при следующем старте.
      return;
    }

    // 3. Full Screen Intent (Android 14+).
    //    Для alarm-приложений это разрешение должно выдаваться автоматически,
    //    но на Samsung/Xiaomi и др. часто отключено — отправляем пользователя
    //    на конкретный экран. Программно проверить состояние нельзя
    //    (Notifee не отдаёт canUseFullScreenIntent в типах).
    if (Platform.Version >= 34) {
      try {
        await Linking.sendIntent(
          'android.settings.MANAGE_APP_USE_FULL_SCREEN_INTENT',
          [
            {
              key: 'android.provider.extra.APP_PACKAGE',
              // ⚠️ Замените на ваш applicationId из android/app/build.gradle,
              // если он отличается от com.devalarm
              value: 'com.devalarm',
            },
          ]
        );
      } catch (e) {
        // Некоторые прошивки не поддерживают этот intent — fallback
        console.warn('Не удалось открыть экран Full Screen Intent:', e);
        try {
          await Linking.openSettings();
        } catch {}
      }
    }
  };

  initPermissions();

  // УДАЛИТЕ отдельный вызов:
  // AlarmService.requestPermissions();
  // — он теперь встроен в initPermissions (шаг 1) и ждётся.

  // ... остальной код (getInitialNotification, onForegroundEvent) без изменений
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

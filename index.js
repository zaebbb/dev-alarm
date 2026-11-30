// Путь: index.js (корневой файл проекта рядом с App.tsx)
import { AppRegistry } from 'react-native';
import notifee, { EventType } from '@notifee/react-native';
import App from './App';
import { name as appName } from './app.json';
import { SoundService } from './src/services/SoundService';
import { AlarmStorage } from './src/services/AlarmStorage';

// Фоновый обработчик событий уведомлений (срабатывает даже когда приложение закрыто)
notifee.onBackgroundEvent(async ({ type, detail }) => {
  const { notification } = detail;

  // Будильник сработал в фоне -> запускаем звук на полную громкость
  if (type === EventType.DELIVERED && notification?.data?.alarmId) {
    const alarmId = String(notification.data.alarmId);
    const alarms = await AlarmStorage.getAll();
    const targetAlarm = alarms.find((a) => a.id === alarmId);

    if (targetAlarm && targetAlarm.enabled) {
      SoundService.playAlarm(targetAlarm.soundUri);
    }
  }

  // Защита от смахивания: если пользователь смахнул шторку, не пройдя задания,
  // восстанавливаем уведомление немедленно
  if (type === EventType.DISMISSED && notification?.data?.alarmId) {
    await notifee.displayNotification(notification);
  }
});

AppRegistry.registerComponent(appName, () => App);

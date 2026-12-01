// Путь: index.js
import { AppRegistry } from 'react-native';
import notifee, { EventType } from '@notifee/react-native';
import App from './App';
import { name as appName } from './app.json';

// Обязательно для работы asForegroundService: true
notifee.registerForegroundService((notification) => {
  return new Promise(() => {
    // Промис остаётся активным, пока будильник не остановят через notifee.stopForegroundService()
  });
});

notifee.onBackgroundEvent(async ({ type, detail }) => {
  const { notification } = detail;
  if (type === EventType.DISMISSED && notification?.id) {
    // Если пользователь смахнул уведомление, не даём ему закрыться
  }
});

AppRegistry.registerComponent(appName, () => App);

// src/services/SoundService.ts
import Sound from 'react-native-sound';
import {
  pick,
  keepLocalCopy,
  types,
  isErrorWithCode,
  errorCodes,
} from '@react-native-documents/picker';

Sound.setCategory('Alarm', true);

class SoundServiceClass {
  private currentSound: Sound | null = null;

  public startAlarmSound(customUri?: string | null): void {
    this.stopAlarmSound();

    const source = customUri ? customUri : 'default_alarm';
    const basePath = customUri ? '' : Sound.MAIN_BUNDLE;

    const sound = new Sound(source, basePath, (error) => {
      if (error) {
        console.warn('Ошибка загрузки трека, запускаем стандартный:', error);
        if (customUri) {
          this.startAlarmSound(null);
        }
        return;
      }
      sound.setNumberOfLoops(-1);
      sound.setVolume(1.0);
      sound.play((success) => {
        if (!success) {
          console.warn('Ошибка воспроизведения звука будильника');
        }
      });
    });

    this.currentSound = sound;
  }

  public stopAlarmSound(): void {
    if (this.currentSound) {
      this.currentSound.stop(() => {
        this.currentSound?.release();
        this.currentSound = null;
      });
    }
  }

  public async pickAudioFromDevice(): Promise<{ uri: string; name: string } | null> {
    try {
      const [res] = await pick({
        type: [types.audio],
      });

      if (!res) {
        return null;
      }

      const fileName = res.name || `alarm_sound_${Date.now()}.mp3`;

      // Копируем выбранный файл в постоянное хранилище приложения,
      // чтобы временные права доступа Android не истекли к утру
      const [localCopy] = await keepLocalCopy({
        files: [{ uri: res.uri, fileName }],
        destination: 'documentDirectory',
      });

      const finalUri =
        localCopy.status === 'success' ? localCopy.localUri : res.uri;

      return {
        uri: finalUri,
        name: res.name || 'Выбранная мелодия',
      };
    } catch (err) {
      if (isErrorWithCode(err) && err.code === errorCodes.OPERATION_CANCELED) {
        return null;
      }
      console.error('Ошибка выбора аудиофайла:', err);
      return null;
    }
  }

    public playAlarmSound(customUri?: string | null): void {
    this.startAlarmSound(customUri);
  }

  public playAlarm(customUri?: string | null): void { this.startAlarmSound(customUri); }
  public async stopAlarm(): Promise<void> { this.stopAlarmSound(); }

}

const instance = new SoundServiceClass();
export const SoundService = instance;
export default instance;


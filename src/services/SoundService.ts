// src/services/SoundService.ts
import Sound from 'react-native-sound';
import DocumentPicker from 'react-native-document-picker';

Sound.setCategory('Alarm', true);

class SoundService {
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
      const res = await DocumentPicker.pickSingle({
        type: [DocumentPicker.types.audio],
        copyTo: 'documentDirectory',
      });
      return {
        uri: res.fileCopyUri || res.uri,
        name: res.name || 'Выбранная мелодия',
      };
    } catch (err) {
      if (DocumentPicker.isCancel(err)) {
        return null;
      }
      console.error('Ошибка выбора аудиофайла:', err);
      return null;
    }
  }
}

export default new SoundService();

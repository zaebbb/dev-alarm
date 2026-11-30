// Путь: src/services/ChallengeManager.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ChallengeType, ChallengeTask, ChallengeHistoryItem } from '../types/alarm';

export type { ChallengeTask };

const HISTORY_KEY = '@purple_alarm_challenge_history_v2';
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export const CHALLENGE_POOL: { type: ChallengeType; variants: string[] }[] = [
  { type: 'MATH_SIMPLE', variants: ['add_sub', 'mul_div', 'mixed_2step'] },
  { type: 'MATH_CROSSWORD', variants: ['grid_3x3_easy', 'grid_3x3_medium', 'grid_3x3_hard'] },
  { type: 'SHAKE_PHONE', variants: ['shake_15_normal', 'shake_25_fast', 'shake_10_hard'] },
  { type: 'CAPTCHA_TEXT', variants: ['alphanumeric_5', 'reverse_4', 'digits_only_6'] },
  { type: 'MEMORY_GRID', variants: ['grid_3x3_4tiles', 'grid_4x4_5tiles', 'grid_4x4_6tiles'] },
  { type: 'STROOP_COLOR', variants: ['stroop_3_rounds', 'stroop_5_rounds'] },
  { type: 'NUMBER_ORDER', variants: ['asc_1_to_9', 'desc_9_to_1', 'even_2_to_18'] },
  { type: 'ODD_ONE_OUT', variants: ['symbols_5x5', 'numbers_5x5', 'arrows_5x5'] },
  { type: 'NUMBER_SEQUENCE', variants: ['seq_arithmetic', 'seq_geometric', 'seq_fibonacci'] },
  { type: 'MISSING_OPERATOR', variants: ['op_basic', 'op_advanced'] },
  { type: 'SIMON_SAYS', variants: ['simon_4_steps', 'simon_5_steps'] },
];

export class ChallengeManager {
  static async generateDailyMix(count: number = 3): Promise<ChallengeTask[]> {
    const rawHistory = await AsyncStorage.getItem(HISTORY_KEY);
    let history: ChallengeHistoryItem[] = rawHistory ? JSON.parse(rawHistory) : [];

    const now = Date.now();
    // Очищаем историю старше 7 дней
    history = history.filter((item) => now - item.timestamp < SEVEN_DAYS_MS);

    const usedVariants = new Set(history.map((h) => `${h.type}:${h.variant}`));
    const availablePool = [...CHALLENGE_POOL];

    // Перемешиваем категории (алгоритм Фишера-Йейтса)
    for (let i = availablePool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [availablePool[i], availablePool[j]] = [availablePool[j], availablePool[i]];
    }

    const selectedTasks: ChallengeTask[] = [];
    const usedTypesInSession = new Set<ChallengeType>();

    for (const category of availablePool) {
      if (selectedTasks.length >= count) break;
      if (usedTypesInSession.has(category.type)) continue;

      // Ищем вариацию, которая не использовалась последние 7 дней
      let unusedVariants = category.variants.filter(
        (v) => !usedVariants.has(`${category.type}:${v}`)
      );

      // Если все вариации этой категории уже были за неделю, разрешаем повтор
      if (unusedVariants.length === 0) {
        unusedVariants = category.variants;
      }

      const chosenVariant =
        unusedVariants[Math.floor(Math.random() * unusedVariants.length)];

      selectedTasks.push({
        id: `${category.type}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        type: category.type,
        variant: chosenVariant,
        difficulty: chosenVariant.includes('hard') || chosenVariant.includes('5') || chosenVariant.includes('6') ? 3 : 2,
      });

      usedTypesInSession.add(category.type);
      history.push({
        type: category.type,
        variant: chosenVariant,
        timestamp: now,
      });
    }

    // Если запрошено больше заданий, чем категорий в пуле, добираем случайными
    while (selectedTasks.length < count) {
      const randomCat = CHALLENGE_POOL[Math.floor(Math.random() * CHALLENGE_POOL.length)];
      const randomVar = randomCat.variants[Math.floor(Math.random() * randomCat.variants.length)];
      selectedTasks.push({
        id: `${randomCat.type}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        type: randomCat.type,
        variant: randomVar,
        difficulty: 2,
      });
    }

    await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    return selectedTasks;
  }

  static async clearHistory(): Promise<void> {
    await AsyncStorage.removeItem(HISTORY_KEY);
  }

  static async generateSessionTasks(count: number = 3): Promise<ChallengeTask[]> {
    return this.generateDailyMix(count);
  }

}

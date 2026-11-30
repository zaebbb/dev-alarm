// src/types/alarm.ts

export type ChallengeCategory =
  | 'math_crossword'
  | 'shake'
  | 'captcha'
  | 'memory_grid'
  | 'stroop_color'
  | 'number_order'
  | 'odd_symbol'
  | 'number_sequence'
  | 'missing_operator'
  | 'rhythm_simon';

export interface ChallengeVariant {
  id: string;
  category: ChallengeCategory;
  variantKey: string;
  title: string;
  subtitle: string;
  difficulty: 1 | 2 | 3;
  params: Record<string, any>;
}

export interface AlarmItem {
  id: string;
  hour: number;
  minute: number;
  label: string;
  enabled: boolean;
  daysOfWeek: number[]; // 0 = Вс, 1 = Пн, ..., 6 = Сб (пустой массив = одноразовый)
  challengeCount: number; // Количество случайных заданий (по умолчанию 3)
  soundUri: string | null; // null = встроенный default_alarm.mp3
  soundName: string;
  maxSnoozes: number; // 0 = запрещено откладывать, 1..3 = лимит переносов
  snoozeMinutes: number; // Длительность переноса (например, 5 или 10 мин)
  currentSnoozeCount?: number; // Счетчик текущих переносов (сбрасывается при выключении)
}

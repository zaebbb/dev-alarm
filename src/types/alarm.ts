// Путь: src/types/alarm.ts

export type ChallengeType =
  | 'MATH_SIMPLE'
  | 'MATH_CROSSWORD'
  | 'SHAKE_PHONE'
  | 'CAPTCHA_TEXT'
  | 'MEMORY_GRID'
  | 'STROOP_COLOR'
  | 'NUMBER_ORDER'
  | 'ODD_ONE_OUT'
  | 'NUMBER_SEQUENCE'
  | 'MISSING_OPERATOR'
  | 'SIMON_SAYS';

export interface ChallengeTask {
  id: string;
  type: ChallengeType;
  variant: string;
  title?: string;
  subtitle?: string;
  difficulty?: number;
  payload?: any;
}


export type ChallengeConfig = ChallengeTask;

export interface ChallengeHistoryItem {
  type: ChallengeType;
  variant: string;
  timestamp: number;
}

export interface AlarmItem {
  id: string;
  hour: number;
  minute: number;
  label: string;
  enabled: boolean;
  repeatDays: number[]; // 0 = Вс, 1 = Пн ... 6 = Сб
  daysOfWeek?: number[];
  challengeCount: number;
  soundUri: string | null;
  soundName: string;
  snoozeMinutes: number;
  maxSnoozes: number;
  snoozeCountUsed: number;
  currentSnoozeCount?: number;
}

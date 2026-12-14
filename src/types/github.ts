export type ContributionLevel = 0 | 1 | 2 | 3 | 4;

export interface ContributionDay {
  date: string;
  count: number;
  level: ContributionLevel;
}

export interface ContributionStats {
  total: number;
  activeDays: number;
  currentStreak: number;
  peakDayCount: number;
  peakDayDate: string | null;
}

export interface ContributionWeek {
  weekIndex: number;
  days: (ContributionDay | null)[];
}

export interface MonthMarker {
  label: string;
  weekIndex: number;
}

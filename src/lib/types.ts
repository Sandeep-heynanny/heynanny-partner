export type LangCode = 'en' | 'hi' | 'kn' | 'ta' | 'te' | 'bn';

/** GET /api/partner/me */
export type Me = {
  nanny: { id: string; name: string; photoUrl: string | null; languages: string[]; language: LangCode; status: string | null };
  job: Job | null;
  /** Today's attendance (null before her first action of the day). */
  today: Today | null;
};

export type DayStatus = 'on_the_way' | 'checked_in' | 'checked_out' | 'absent' | 'off';

export type Today = {
  /** YYYY-MM-DD (India) */
  date: string;
  status: DayStatus | null;
  /** Milliseconds since 1970. */
  startedAt: number | null;
  checkedInAt: number | null;
  checkedOutAt: number | null;
  /** Check-in within 100 m of the home (null when the home has no map pin). */
  inFence: boolean | null;
  distanceM: number | null;
  minutesWorked: number | null;
};

/** The family she's placed with. */
export type Job = {
  caseId: string;
  customerName: string;
  customerPhone: string | null;
  careType: string | null;
  /** YYYY-MM-DD */
  startDate: string | null;
  address: string | null;
  area: string | null;
  geo: { lat: number; lng: number } | null;
  workingHours: string | null;
  startTime: string | null;
  babyAge: string | null;
  twins: boolean;
  /** visit: Day Nanny (start journey, check in, check out). stay: Live-in / Japa (one selfie each morning). */
  mode: 'visit' | 'stay';
};

/** GET /api/partner/attendance ("My attendance"). */
export type AttendanceCode = 'ok' | 'late' | 'miss' | 'family' | 'leave' | 'off' | 'today';
export type AttendanceDay = {
  code: AttendanceCode;
  startedAt: number | null;
  checkedInAt: number | null;
  checkedOutAt: number | null;
  minutesWorked: number | null;
  /** Minutes late (0 when on time). */
  lateBy: number;
};
export type MonthAttendance = {
  month: string;
  today: string;
  startDate: string | null;
  days: Record<string, AttendanceDay>;
  summary: { present: number; workDays: number; onTime: number; minutes: number; streak: number } | null;
};

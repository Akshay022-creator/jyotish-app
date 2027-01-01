// Daily guidance, deterministic: from the personal day number and the
// weekday. Short, general, no medical / financial / death claims.

export const PERSONAL_DAY_TEXT: Record<number, { title: string; text: string }> = {
  1: { title: 'Start something', text: 'A day for first steps and taking the initiative. Put one new thing in motion and finish your own work first.' },
  2: { title: 'Coordinate', text: 'A day for listening, partnering and small adjustments. Avoid forcing a decision; let the other side speak first.' },
  3: { title: 'Express', text: 'Good for talks, writing, teaching and meeting people. Share an idea you have been sitting on.' },
  4: { title: 'Build', text: 'A day for routine, lists and repairs. Unfinished practical work goes best; avoid starting new schemes.' },
  5: { title: 'Change', text: 'Movement and variety help. Travel, calls, errands and quick decisions go smoothly; keep a plan B.' },
  6: { title: 'Home and people', text: 'Family, friends and comfort come first. Settle something at home; do not carry another person\u2019s load today.' },
  7: { title: 'Study and reflect', text: 'A quiet day: reading, research, checking details. Postpone arguments and big announcements.' },
  8: { title: 'Handle the money and the paperwork', text: 'Good for accounts, deadlines and negotiations. Stay patient \u2014 what is earned today is meant to last.' },
  9: { title: 'Close and clear', text: 'Finish what is pending, forgive what is old, and clear the desk. Avoid beginning anything new.' },
};

export const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function weekdayLord(date: Date): { day: string; lord: string } {
  const day = DAYS[date.getDay()];
  const lordMap: Record<string, string> = {
    Sunday: 'Sun', Monday: 'Moon', Tuesday: 'Mars', Wednesday: 'Mercury',
    Thursday: 'Jupiter', Friday: 'Venus', Saturday: 'Saturn',
  };
  return { day, lord: lordMap[day] };
}

export function dailyLine(personalDay: number, date: Date): string {
  const t = PERSONAL_DAY_TEXT[personalDay] ?? PERSONAL_DAY_TEXT[1];
  const w = weekdayLord(date);
  return `${w.day}, ruled by ${w.lord}. Personal day ${personalDay} \u2014 ${t.title.toLowerCase()}: ${t.text}`;
}

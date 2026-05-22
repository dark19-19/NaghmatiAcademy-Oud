export const arabicDays:
  Record<string, string> = {
    Sunday: 'الأحد',

    Monday: 'الاثنين',

    Tuesday: 'الثلاثاء',

    Wednesday: 'الأربعاء',

    Thursday: 'الخميس',

    Friday: 'الجمعة',

    Saturday: 'السبت',

    All: 'الكل',
  };

export function translateDay(
  day: string
) {
  return (
    arabicDays[day] || day
  );
}
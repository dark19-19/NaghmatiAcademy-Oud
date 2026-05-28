export const arabicDays:
  Record<string, string> = {
    sunday: 'الأحد',

    monday: 'الاثنين',

    tuesday: 'الثلاثاء',

    wednesday: 'الأربعاء',

    thursday: 'الخميس',

    friday: 'الجمعة',

    saturday: 'السبت',

    All: 'الكل',
  };

export function translateDay(
  day: string
) {
  return (
    arabicDays[day] || day
  );
}
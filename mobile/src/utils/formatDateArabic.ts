const arabicDays:
  Record<number, string> = {
    0: 'الأحد',

    1: 'الاثنين',

    2: 'الثلاثاء',

    3: 'الأربعاء',

    4: 'الخميس',

    5: 'الجمعة',

    6: 'السبت',
  };

export function formatDateArabic(
  value: string
) {
  const date =
    new Date(value);

  /*
  DAY
  */

  const dayName =
    arabicDays[
      date.getDay()
    ];

  /*
  DATE
  */

  const day =
    String(
      date.getDate()
    ).padStart(2, '0');

  const month =
    String(
      date.getMonth() + 1
    ).padStart(2, '0');

  const year =
    date.getFullYear();

  /*
  TIME
  */

  let hours =
    date.getHours();

  const minutes =
    String(
      date.getMinutes()
    ).padStart(2, '0');

  const period =
    hours >= 12
      ? 'PM'
      : 'AM';

  hours =
    hours % 12 || 12;

  return (
    `${dayName}، ` +
    `${day}-${month}-${year}، ` +
    `${hours}:${minutes} ${period}`
  );
}
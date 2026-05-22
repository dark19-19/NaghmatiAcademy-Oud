const days = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

export function getCurrentDay() {
  const today =
    new Date().getDay();

  return days[today];
}
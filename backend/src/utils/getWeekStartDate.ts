export function getWeekStartDate() {
  const now = new Date();

  const day = now.getDay();

  /*
  convert Sunday=0
  to week logic
  */

  const diff =
    now.getDate() - day + (
      day === 0 ? -6 : 1
    );

  const monday =
    new Date(now);

  monday.setDate(diff);

  monday.setHours(
    0,
    0,
    0,
    0
  );

  return monday
    .toISOString()
    .split('T')[0];
}
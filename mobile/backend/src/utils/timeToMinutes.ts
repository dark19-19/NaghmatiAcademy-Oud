export function timeToMinutes(
  time: string
) {
  const [rawHour, minutePart] =
    time.split(':');

  const minute =
    Number(
      minutePart
        .slice(0, 2)
    );

  const suffix =
    minutePart
      .slice(3)
      .trim();

  let hour =
    Number(rawHour);

  if (
    suffix === 'PM' &&
    hour !== 12
  ) {
    hour += 12;
  }

  if (
    suffix === 'AM' &&
    hour === 12
  ) {
    hour = 0;
  }

  return (
    hour * 60 + minute
  );
}
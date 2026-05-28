const days = [
      "sunday",
      "monday",
      "tuesday",
      "wednesday",
      "thursday",
      "friday",
      "saturday",
];

export function getCurrentDay() {
  const today =
    new Date().getDay();

  return days[today];
}